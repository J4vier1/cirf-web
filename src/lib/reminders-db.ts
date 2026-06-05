import { createClient, type Client } from "@libsql/client";
import path from "path";
import fs from "fs";

// Singleton para evitar múltiples conexiones en hot-reload de Next.js
const globalForDb = globalThis as unknown as { remindersDb: Client };

function createDb(): Client {
  const dataDir = path.join(process.cwd(), "data");
  if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });

  return createClient({
    url: `file:${path.join(dataDir, "reminders.db")}`,
  });
}

const db: Client = globalForDb.remindersDb ?? createDb();

if (process.env.NODE_ENV !== "production") {
  globalForDb.remindersDb = db;
}

// Inicializa tabla (async, se llama una sola vez al arrancar)
export async function initDb() {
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

export default db;
