"use client";

import { useEffect } from "react";
import Cal, { getCalApi } from "@calcom/embed-react";

interface BookingCalendarProps {
  /** Enlace de Cal.com, por ejemplo "cirf/evaluacion-inicial". */
  calLink?: string;
  /** Identificador del namespace del embed. */
  namespace?: string;
  /** Layout para escritorio (móvil siempre usa column_view). */
  desktopLayout?: "month_view" | "week_view" | "column_view";
}

export default function BookingCalendar({
  calLink,
  namespace = "booking",
  desktopLayout = "month_view",
}: BookingCalendarProps) {
  useEffect(() => {
    if (!calLink) return;
    // En móvil (< 640px) usamos column_view para que fecha y horarios
    // queden en una sola columna sin cortar contenido
    const isMobile = typeof window !== "undefined" && window.innerWidth < 640;
    const layout = isMobile ? "column_view" : desktopLayout;

    (async () => {
      const cal = await getCalApi({ namespace });
      cal("ui", {
        theme: "light",
        cssVarsPerTheme: {
          light: { "cal-brand": "#000000" },
          dark:  { "cal-brand": "#000000" },
        },
        hideEventTypeDetails: true,
        layout,
      });
    })();
  }, [calLink, namespace, desktopLayout]);

  if (!calLink) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-3 px-6 text-center">
        <p className="font-serif text-lg font-medium text-neutral-900">
          Reservas en línea próximamente
        </p>
        <p className="max-w-sm text-sm text-neutral-500">
          Configura tus enlaces de Cal.com en
          <code className="mx-1 rounded bg-neutral-100 px-1.5 py-0.5 text-xs">
            NEXT_PUBLIC_CAL_LINK_INITIAL
          </code>
          y
          <code className="mx-1 rounded bg-neutral-100 px-1.5 py-0.5 text-xs">
            NEXT_PUBLIC_CAL_LINK_FOLLOWUP
          </code>
          para habilitar la agenda completa. Mientras tanto, escríbenos a
          contacto@cirf.clinic.
        </p>
      </div>
    );
  }

  return (
    <Cal
      namespace={namespace}
      calLink={calLink}
      style={{ width: "100%", height: "100%", overflow: "scroll" }}
      config={{
        theme: "light",
        layout: desktopLayout,
        // Nombre vacío para que el paciente lo llene (no pre-llena con el dueño)
        name: "",
        // Pre-selecciona México (+52) en el campo de teléfono
        smsReminderNumber: "+52",
      }}
    />
  );
}
