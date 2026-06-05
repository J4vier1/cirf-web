/**
 * CIRF — Worker de recordatorios por WhatsApp
 *
 * Uso: node scripts/reminder-worker.js
 *
 * La primera vez muestra un QR — escanéalo con WhatsApp (igual que WhatsApp Web).
 * La sesión se guarda en data/wwebjs_auth para no repetir el QR.
 */

"use strict";

const { Client, LocalAuth } = require("whatsapp-web.js");
const qrcode = require("qrcode-terminal");
const cron = require("node-cron");
const { createClient } = require("@libsql/client");
const path = require("path");
const fs = require("fs");

// ── Base de datos ──────────────────────────────────────────────────────────
const dataDir = path.join(__dirname, "../data");
if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });

const db = createClient({
  url: `file:${path.join(dataDir, "reminders.db")}`,
});
const lockFile = path.join(dataDir, "reminder-worker.lock");

const CHECK_EVERY_MINUTES = Number(process.env.REMINDER_CHECK_EVERY_MINUTES || 1);
const LOOKBACK_MINUTES = Number(process.env.REMINDER_LOOKBACK_MINUTES || 30);
const LOOKAHEAD_MINUTES = Number(process.env.REMINDER_LOOKAHEAD_MINUTES || 15);
const PAIRING_PHONE = (process.env.WHATSAPP_PAIRING_PHONE || "").replace(/\D/g, "");
let pairingCodeRequested = false;
let isProcessing = false;

function isProcessAlive(pid) {
  if (!pid || Number.isNaN(pid)) return false;
  try {
    process.kill(pid, 0);
    return true;
  } catch {
    return false;
  }
}

function acquireWorkerLock() {
  if (fs.existsSync(lockFile)) {
    const existingPid = Number(fs.readFileSync(lockFile, "utf8").trim());
    if (existingPid !== process.pid && isProcessAlive(existingPid)) {
      console.error(`❌ Ya existe otro worker corriendo (PID ${existingPid}).`);
      console.error("Detén el proceso anterior antes de iniciar uno nuevo.");
      process.exit(1);
    }

    // Lock huérfano, se limpia automáticamente.
    try {
      fs.unlinkSync(lockFile);
    } catch {
      // ignore
    }
  }

  fs.writeFileSync(lockFile, String(process.pid));
}

function releaseWorkerLock() {
  try {
    if (!fs.existsSync(lockFile)) return;
    const ownerPid = Number(fs.readFileSync(lockFile, "utf8").trim());
    if (ownerPid === process.pid) {
      fs.unlinkSync(lockFile);
    }
  } catch {
    // ignore cleanup errors
  }
}

function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function sendMessageWithRetry(client, chatId, message) {
  try {
    return await client.sendMessage(chatId, message);
  } catch (err) {
    const text = String(err && err.message ? err.message : err);
    const transient =
      text.includes("detached Frame") ||
      text.includes("Execution context was destroyed") ||
      text.includes("Target closed");

    if (!transient) throw err;

    console.warn("  ⚠️ Error transitorio de WhatsApp Web. Reintentando en 2s...");
    await wait(2000);
    return client.sendMessage(chatId, message);
  }
}

async function initDb() {
  await db.execute(`
    CREATE TABLE IF NOT EXISTS reminders (
      booking_id       TEXT    PRIMARY KEY,
      patient_name     TEXT    NOT NULL,
      phone            TEXT    NOT NULL,
      appointment_time INTEGER NOT NULL,
      reminder_time    INTEGER NOT NULL,
      sent             INTEGER NOT NULL DEFAULT 0,
      created_at       INTEGER NOT NULL DEFAULT (unixepoch())
    )
  `);
}

// ── Utilidades ─────────────────────────────────────────────────────────────
function normalizePhone(raw) {
  return raw.replace(/\D/g, "");
}

async function resolveChatId(client, rawPhone) {
  const digits = normalizePhone(rawPhone);
  const candidates = [digits];

  // En México WhatsApp puede resolver como 52XXXXXXXXXX o 521XXXXXXXXXX.
  if (digits.startsWith("52") && digits.length === 12) {
    candidates.push(`521${digits.slice(2)}`);
  } else if (digits.startsWith("521") && digits.length === 13) {
    candidates.push(`52${digits.slice(3)}`);
  }

  const uniqueCandidates = [...new Set(candidates)];

  for (const candidate of uniqueCandidates) {
    try {
      const numberId = await client.getNumberId(candidate);
      if (numberId && numberId._serialized) {
        return numberId._serialized;
      }
    } catch {
      // Intentar con siguiente formato
    }
  }

  return null;
}

function formatDateTime(timestampMs) {
  return new Date(timestampMs).toLocaleString("es-MX", {
    timeZone: "America/Mexico_City",
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function buildMessage(name, appointmentTime) {
  const fecha = formatDateTime(appointmentTime);
  return [
    `Hola ${name} 👋`,
    "",
    "Te recordamos que tienes una cita de fisioterapia *mañana*:",
    "",
    `📅 *${fecha}*`,
    "📍 CIRF – Centro Integral de Rehabilitación Física",
    "",
    "¿Necesitas reprogramar o cancelar? Responde este mensaje o llámanos.",
    "",
    "¡Hasta mañana! 🌿",
  ].join("\n");
}

// ── Scheduler ──────────────────────────────────────────────────────────────
async function processPendingReminders(client, reason = "cron") {
  if (isProcessing) {
    return;
  }

  isProcessing = true;

  try {
  const now = Date.now();
  const windowStart = now - LOOKBACK_MINUTES * 60 * 1000;
  const windowEnd = now + LOOKAHEAD_MINUTES * 60 * 1000;

  const result = await db.execute({
    sql: "SELECT * FROM reminders WHERE sent = 0 AND reminder_time >= ? AND reminder_time < ? AND appointment_time > ? ORDER BY reminder_time ASC",
    args: [windowStart, windowEnd, now],
  });

  const pending = result.rows;
  if (pending.length === 0) return;

  console.log(
    `[${new Date().toISOString()}] (${reason}) Procesando ${pending.length} recordatorio(s)...`
  );

  for (const reminder of pending) {
    try {
      const chatId = await resolveChatId(client, String(reminder.phone));
      if (!chatId) {
        throw new Error(
          `Número no registrado en WhatsApp o formato inválido: ${reminder.phone}`
        );
      }

      const message = buildMessage(
        String(reminder.patient_name),
        Number(reminder.appointment_time)
      );

      await sendMessageWithRetry(client, chatId, message);

      await db.execute({
        sql: "UPDATE reminders SET sent = 1 WHERE booking_id = ?",
        args: [reminder.booking_id],
      });

      console.log(`  ✅ Enviado a ${reminder.patient_name} (${reminder.phone})`);
    } catch (err) {
      console.error(`  ❌ Error con ${reminder.patient_name}: ${err.message}`);
    }
  }
  } finally {
    isProcessing = false;
  }
}

function startScheduler(client) {
  const cronExpr = CHECK_EVERY_MINUTES <= 1 ? "* * * * *" : `*/${CHECK_EVERY_MINUTES} * * * *`;

  processPendingReminders(client, "startup").catch((err) => {
    console.error("❌ Error procesando recordatorios al inicio:", err.message);
  });

  cron.schedule(cronExpr, () => {
    processPendingReminders(client, "cron").catch((err) => {
      console.error("❌ Error procesando recordatorios:", err.message);
    });
  });

  console.log(
    `⏰ Scheduler activo — cada ${CHECK_EVERY_MINUTES} min, lookback ${LOOKBACK_MINUTES} min, lookahead ${LOOKAHEAD_MINUTES} min\n`
  );
}

// ── Cliente WhatsApp ───────────────────────────────────────────────────────
const client = new Client({
  authStrategy: new LocalAuth({
    dataPath: path.join(dataDir, "wwebjs_auth"),
  }),
  puppeteer: {
    args: ["--no-sandbox", "--disable-setuid-sandbox"],
  },
});

client.on("qr", async (qr) => {
  console.log("\n📱 Escanea este QR con tu WhatsApp para conectar:\n");
  qrcode.generate(qr, { small: true });

  // Alternativa estable al QR: código de vinculación por número telefónico.
  if (PAIRING_PHONE && !pairingCodeRequested) {
    try {
      pairingCodeRequested = true;
      const code = await client.requestPairingCode(PAIRING_PHONE);
      console.log("\n🔐 Código de vinculación (sin QR):", code);
      console.log("En WhatsApp: Dispositivos vinculados > Vincular con número de teléfono");
    } catch (err) {
      pairingCodeRequested = false;
      console.error("⚠️ No se pudo solicitar código de vinculación:", err.message);
    }
  }

  console.log("\nEsperando escaneo...\n");
});

client.on("authenticated", () => {
  console.log("🔐 Sesión autenticada — guardando credenciales...");
});

client.on("ready", async () => {
  await initDb();
  pairingCodeRequested = false;
  console.log("✅ WhatsApp conectado y listo.\n");
  startScheduler(client);
});

client.on("auth_failure", (msg) => {
  pairingCodeRequested = false;
  console.error("\n❌ Falló la autenticación de WhatsApp:", msg);
  console.error("Sugerencia: elimina dispositivos vinculados antiguos y vuelve a intentar.");
});

client.on("disconnected", (reason) => {
  console.error(`\n❌ WhatsApp desconectado: ${reason}`);
  console.error("Reinicia el worker: npm run worker");
  releaseWorkerLock();
  process.exit(1);
});

process.on("SIGINT", () => {
  releaseWorkerLock();
  process.exit(0);
});

process.on("SIGTERM", () => {
  releaseWorkerLock();
  process.exit(0);
});

process.on("exit", () => {
  releaseWorkerLock();
});

// Inicializar DB y luego conectar WhatsApp
acquireWorkerLock();

initDb()
  .then(() => client.initialize())
  .catch((err) => {
    releaseWorkerLock();
    console.error("Error iniciando:", err);
    process.exit(1);
  });
