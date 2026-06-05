/**
 * CIRF — Script de prueba del sistema de recordatorios
 *
 * Uso: node scripts/test-reminder.js +521234567890 "Tu Nombre"
 *
 * Inserta un recordatorio de prueba que el worker enviará en ~2 minutos.
 * Requiere que el worker ya esté corriendo en otra terminal (npm run worker).
 */

"use strict";

const { createClient } = require("@libsql/client");
const path = require("path");
const fs = require("fs");

const phone  = process.argv[2];
const name   = process.argv[3] || "Paciente de prueba";

if (!phone) {
  console.error("❌  Uso: node scripts/test-reminder.js +521234567890 \"Tu Nombre\"");
  console.error("    Ejemplo: node scripts/test-reminder.js +5255000000 \"Javier Nava\"");
  process.exit(1);
}

const dataDir = path.join(__dirname, "../data");
if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });

const db = createClient({ url: `file:${path.join(dataDir, "reminders.db")}` });

async function main() {
  // Crear tabla si no existe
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

  const now            = Date.now();
  const reminderTime   = now + 2 * 60 * 1000;       // 2 minutos desde ahora
  const appointmentTime = now + 26 * 60 * 60 * 1000; // "cita" en 26h (para que diga "mañana")
  const bookingId      = `test-${Date.now()}`;

  await db.execute({
    sql: `INSERT OR REPLACE INTO reminders
            (booking_id, patient_name, phone, appointment_time, reminder_time, sent, created_at)
          VALUES (?, ?, ?, ?, ?, 0, ?)`,
    args: [bookingId, name, phone, appointmentTime, reminderTime, now],
  });

  const remind = new Date(reminderTime).toLocaleTimeString("es-MX", { hour: "2-digit", minute: "2-digit" });
  const appt   = new Date(appointmentTime).toLocaleString("es-MX", {
    weekday: "long", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit",
    timeZone: "America/Mexico_City",
  });

  console.log("✅  Recordatorio de prueba insertado:");
  console.log(`    ID:       ${bookingId}`);
  console.log(`    Paciente: ${name}`);
  console.log(`    Teléfono: ${phone}`);
  console.log(`    Cita:     ${appt}`);
  console.log(`    Enviará:  ~${remind} (en 2 minutos)`);
  console.log("");
  console.log("⚡  Asegúrate de tener el worker corriendo:");
  console.log("    npm run worker");

  await db.close();
}

main().catch((err) => {
  console.error("❌  Error:", err.message);
  process.exit(1);
});
