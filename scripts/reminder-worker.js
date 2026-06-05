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
  const digits = raw.replace(/\D/g, "");
  return `${digits}@c.us`;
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
function startScheduler(client) {
  cron.schedule("*/15 * * * *", async () => {
    const now = Date.now();
    const windowEnd = now + 15 * 60 * 1000;

    const result = await db.execute({
      sql: "SELECT * FROM reminders WHERE sent = 0 AND reminder_time >= ? AND reminder_time < ?",
      args: [now, windowEnd],
    });

    const pending = result.rows;
    if (pending.length === 0) return;

    console.log(`[${new Date().toISOString()}] Procesando ${pending.length} recordatorio(s)...`);

    for (const reminder of pending) {
      try {
        const chatId = normalizePhone(String(reminder.phone));
        const message = buildMessage(
          String(reminder.patient_name),
          Number(reminder.appointment_time)
        );

        await client.sendMessage(chatId, message);

        await db.execute({
          sql: "UPDATE reminders SET sent = 1 WHERE booking_id = ?",
          args: [reminder.booking_id],
        });

        console.log(`  ✅ Enviado a ${reminder.patient_name} (${reminder.phone})`);
      } catch (err) {
        console.error(`  ❌ Error con ${reminder.patient_name}: ${err.message}`);
      }
    }
  });

  console.log("⏰ Scheduler activo — revisando cada 15 minutos\n");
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

client.on("qr", (qr) => {
  console.log("\n📱 Escanea este QR con tu WhatsApp para conectar:\n");
  qrcode.generate(qr, { small: true });
  console.log("\nEsperando escaneo...\n");
});

client.on("authenticated", () => {
  console.log("🔐 Sesión autenticada — guardando credenciales...");
});

client.on("ready", async () => {
  await initDb();
  console.log("✅ WhatsApp conectado y listo.\n");
  startScheduler(client);
});

client.on("disconnected", (reason) => {
  console.error(`\n❌ WhatsApp desconectado: ${reason}`);
  console.error("Reinicia el worker: npm run worker");
  process.exit(1);
});

// Inicializar DB y luego conectar WhatsApp
initDb()
  .then(() => client.initialize())
  .catch((err) => {
    console.error("Error iniciando:", err);
    process.exit(1);
  });
