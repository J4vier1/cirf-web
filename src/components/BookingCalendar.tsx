"use client";

import { useEffect } from "react";
import Cal, { getCalApi } from "@calcom/embed-react";

interface BookingCalendarProps {
  /** Enlace de Cal.com, por ejemplo "cirf/evaluacion-inicial". */
  calLink?: string;
  /** Identificador del namespace del embed. */
  namespace?: string;
}

export default function BookingCalendar({
  calLink,
  namespace = "booking",
}: BookingCalendarProps) {
  useEffect(() => {
    if (!calLink) return;
    (async () => {
      const cal = await getCalApi({ namespace });
      cal("ui", {
        theme: "light",
        cssVarsPerTheme: {
          light: {
            "cal-brand": "#000000",
          },
          dark: {
            "cal-brand": "#000000",
          },
        },
        hideEventTypeDetails: false,
        layout: "month_view",
      });
    })();
  }, [calLink, namespace]);

  if (!calLink) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-3 px-6 text-center">
        <p className="font-serif text-lg font-medium text-neutral-900">
          Reservas en línea próximamente
        </p>
        <p className="max-w-sm text-sm text-neutral-500">
          Configura tu enlace de Cal.com en la variable
          <code className="mx-1 rounded bg-neutral-100 px-1.5 py-0.5 text-xs">
            NEXT_PUBLIC_CAL_LINK
          </code>
          para habilitar la agenda. Mientras tanto, escríbenos a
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
      config={{ layout: "month_view", theme: "light" }}
    />
  );
}
