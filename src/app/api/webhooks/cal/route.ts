import { createHmac, timingSafeEqual } from "crypto";
import { NextRequest, NextResponse } from "next/server";
import db, { initDb } from "@/lib/reminders-db";

let dbReady = false;

async function ensureDb() {
  if (!dbReady) {
    await initDb();
    dbReady = true;
  }
}

function verifySignature(body: string, signature: string): boolean {
  const secret = process.env.CAL_WEBHOOK_SECRET;
  if (!secret) return true;
  const expected = `sha256=${createHmac("sha256", secret).update(body).digest("hex")}`;
  try {
    return timingSafeEqual(Buffer.from(expected), Buffer.from(signature));
  } catch {
    return false;
  }
}

function extractPhone(payload: Record<string, unknown>): string | null {
  const attendees = payload.attendees as Array<Record<string, string>> | undefined;
  const responses = payload.responses as Record<string, { value: string }> | undefined;
  return (
    attendees?.[0]?.phoneNumber ??
    responses?.phone?.value ??
    responses?.smsReminderNumber?.value ??
    null
  );
}

export async function POST(req: NextRequest) {
  await ensureDb();

  const body = await req.text();
  const signature = req.headers.get("x-cal-signature-256") ?? "";

  if (!verifySignature(body, signature)) {
    return NextResponse.json({ error: "Firma inválida" }, { status: 401 });
  }

  let event: { triggerEvent: string; payload: Record<string, unknown> };
  try {
    event = JSON.parse(body);
  } catch {
    return NextResponse.json({ error: "JSON inválido" }, { status: 400 });
  }

  const { triggerEvent, payload } = event;

  if (triggerEvent === "BOOKING_CREATED" || triggerEvent === "BOOKING_RESCHEDULED") {
    const bookingId = String(payload.bookingId ?? payload.uid ?? "");
    const startTime = payload.startTime as string | undefined;
    const attendees = payload.attendees as Array<{ name: string }> | undefined;

    if (!bookingId || !startTime) {
      return NextResponse.json({ message: "Datos incompletos" }, { status: 200 });
    }

    const phone = extractPhone(payload);
    if (!phone) {
      console.warn(`[CIRF] Reserva ${bookingId} sin teléfono — recordatorio omitido`);
      return NextResponse.json({ message: "Sin teléfono, recordatorio omitido" }, { status: 200 });
    }

    const patientName = attendees?.[0]?.name ?? "Paciente";
    const appointmentTime = new Date(startTime).getTime();
    const reminderTime = appointmentTime - 24 * 60 * 60 * 1000;

    await db.execute({
      sql: `INSERT INTO reminders (booking_id, patient_name, phone, appointment_time, reminder_time, sent)
            VALUES (?, ?, ?, ?, ?, 0)
            ON CONFLICT(booking_id) DO UPDATE SET
              patient_name     = excluded.patient_name,
              phone            = excluded.phone,
              appointment_time = excluded.appointment_time,
              reminder_time    = excluded.reminder_time,
              sent             = 0`,
      args: [bookingId, patientName, phone, appointmentTime, reminderTime],
    });

    console.log(`[CIRF] Recordatorio programado: ${patientName} — ${new Date(appointmentTime).toISOString()}`);
  }

  if (triggerEvent === "BOOKING_CANCELLED") {
    const bookingId = String(payload.bookingId ?? payload.uid ?? "");
    await db.execute({
      sql: "DELETE FROM reminders WHERE booking_id = ?",
      args: [bookingId],
    });
    console.log(`[CIRF] Recordatorio cancelado: booking ${bookingId}`);
  }

  return NextResponse.json({ ok: true });
}
