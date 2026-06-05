"use client";

import { useMemo, useState } from "react";
import BookingCalendar from "@/components/BookingCalendar";
import { FadeIn } from "@/components/animations";

type AppointmentType = "initial" | "followup";

interface AgendaSectionProps {
  initialCalLink?: string;
  followUpCalLink?: string;
}

interface AppointmentOption {
  id: AppointmentType;
  badge: string;
  title: string;
  duration: string;
  notes: string[];
  calLink?: string;
}

export default function AgendaSection({
  initialCalLink,
  followUpCalLink,
}: AgendaSectionProps) {
  const options = useMemo<AppointmentOption[]>(
    () => [
      {
        id: "initial",
        badge: "Primera cita",
        title: "Evaluacion inicial",
        duration: "60 minutos de consulta",
        notes: [
          "Historia clinica y exploracion funcional",
          "Plan de tratamiento personalizado",
          "Confirmacion inmediata por correo",
          "Recordatorio 24h antes",
        ],
        calLink: initialCalLink,
      },
      {
        id: "followup",
        badge: "Seguimiento",
        title: "Sesion de seguimiento",
        duration: "30 minutos de consulta",
        notes: [
          "Revision de progreso y ajuste terapeutico",
          "Seguimiento del plan de rehabilitacion",
          "Confirmacion inmediata por correo",
          "Recordatorio 24h antes",
        ],
        calLink: followUpCalLink,
      },
    ],
    [initialCalLink, followUpCalLink]
  );

  const [selectedType, setSelectedType] = useState<AppointmentType>("initial");

  const selectedOption = useMemo(() => {
    const preferred = options.find((option) => option.id === selectedType && option.calLink);
    if (preferred) return preferred;

    const firstAvailable = options.find((option) => option.calLink);
    return firstAvailable ?? options[0];
  }, [options, selectedType]);

  const availableCount = options.filter((option) => option.calLink).length;

  return (
    <section id="agenda" className="bg-neutral-50">
      <div className="mx-auto max-w-6xl px-6 py-24 sm:px-8">
        <FadeIn>
          <div className="mb-12 flex flex-col items-center text-center">
            <span className="mb-4 text-xs font-medium uppercase tracking-widest text-neutral-400">
              Reserva en linea
            </span>
            <h2 className="font-serif text-3xl font-medium tracking-tight sm:text-4xl">
              Agenda tu cita
            </h2>
            <div className="mx-auto mt-5 h-px w-12 bg-neutral-300" />
          </div>
        </FadeIn>

        <FadeIn delay={0.06}>
          <div className="mb-6 flex flex-wrap items-center justify-center gap-3">
            {options.map((option) => {
              const isActive = selectedOption.id === option.id;
              const isEnabled = Boolean(option.calLink);

              return (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => setSelectedType(option.id)}
                  disabled={!isEnabled}
                  className={[
                    "rounded-full border px-5 py-2.5 text-xs font-semibold uppercase tracking-widest transition-all",
                    isActive
                      ? "border-neutral-900 bg-neutral-900 text-white"
                      : "border-neutral-300 bg-white text-neutral-700 hover:border-neutral-500 hover:text-neutral-900",
                    !isEnabled ? "cursor-not-allowed opacity-40" : "",
                  ].join(" ")}
                >
                  {option.badge}
                </button>
              );
            })}
          </div>
        </FadeIn>

        <FadeIn delay={0.1}>
          <div className="grid grid-cols-1 gap-0 overflow-hidden rounded-3xl border border-neutral-200 bg-white shadow-sm lg:grid-cols-[300px_1fr]">
            <div className="flex flex-col justify-between gap-8 border-b border-neutral-100 bg-neutral-50 p-8 lg:border-b-0 lg:border-r">
              <div>
                <p className="text-xs font-medium uppercase tracking-widest text-neutral-400">
                  {selectedOption.badge}
                </p>
                <p className="mt-2 font-serif text-2xl font-medium text-neutral-900">
                  {selectedOption.title}
                </p>

                <ul className="mt-6 space-y-4">
                  <li className="flex items-start gap-3 text-sm text-neutral-600">
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-neutral-900 text-[10px] text-white">
                      1
                    </span>
                    {selectedOption.duration}
                  </li>
                  <li className="flex items-start gap-3 text-sm text-neutral-600">
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-neutral-900 text-[10px] text-white">
                      2
                    </span>
                    Ixtapan de la Sal, Estado de Mexico
                  </li>

                  {selectedOption.notes.map((note, index) => (
                    <li key={note} className="flex items-start gap-3 text-sm text-neutral-600">
                      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-neutral-900 text-[10px] text-white">
                        {index + 3}
                      </span>
                      {note}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="space-y-2 border-t border-neutral-200 pt-6">
                <p className="text-xs font-medium uppercase tracking-widest text-neutral-400">
                  Preguntas
                </p>
                <a
                  href="mailto:contacto@cirf.clinic"
                  className="block text-sm text-neutral-700 underline underline-offset-4 transition-colors hover:text-neutral-900"
                >
                  contacto@cirf.clinic
                </a>
                <p className="text-xs text-neutral-400">Lun - Vie, 8am - 7pm</p>
              </div>
            </div>

            <div className="h-[760px] lg:h-[660px]">
              <BookingCalendar
                key={`${selectedOption.id}-${selectedOption.calLink ?? "empty"}`}
                calLink={selectedOption.calLink}
                namespace={`booking-${selectedOption.id}`}
                desktopLayout="week_view"
              />
            </div>
          </div>

          {availableCount < 2 ? (
            <p className="mt-4 text-center text-xs text-neutral-500">
              Configura ambos enlaces en variables de entorno para separar primera cita y seguimiento.
            </p>
          ) : null}
        </FadeIn>
      </div>
    </section>
  );
}
