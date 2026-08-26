"use client";

import { useEffect, useRef, useState } from "react";
import { Magnetic } from "@/components/Magnetic";
import { Reveal } from "@/components/Reveal";
import { SeatMap } from "@/components/SeatMap";
import type { ApiSeat, ApiZone } from "@/lib/api";

type EventSeatPickerProps = {
  children: React.ReactNode;
  minPrice: number | null;
  eventId: string;
  slug: string;
  zones: ApiZone[];
  initialSeats: ApiSeat[];
};

export function EventSeatPicker({
  children,
  minPrice,
  eventId,
  slug,
  zones,
  initialSeats,
}: EventSeatPickerProps) {
  const [open, setOpen] = useState(false);
  const seatsRef = useRef<HTMLDivElement>(null);

  const showSeats = () => {
    if (open) {
      seatsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }
    setOpen(true);
  };

  useEffect(() => {
    // Reads a client-only browser API post-mount so the first client render
    // still matches the server-rendered HTML (avoids a hydration mismatch).
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (window.location.hash === "#seats") setOpen(true);
  }, []);

  useEffect(() => {
    if (!open) return;
    const frame = requestAnimationFrame(() => {
      seatsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
    return () => cancelAnimationFrame(frame);
  }, [open]);

  return (
    <>
      <Reveal className="grid gap-12 lg:grid-cols-[1fr_320px]">
        {children}

        <aside className="h-fit rounded-2xl border border-border bg-bg-elevated p-6">
          <p className="text-xs uppercase tracking-wide text-fg-faint">Билеты от</p>
          <p className="mt-2 font-display text-3xl font-bold text-fg">
            {minPrice !== null ? `${minPrice.toLocaleString("ru-RU")} ₩` : "—"}
          </p>
          <Magnetic className="mt-6 block w-full">
            <button
              type="button"
              onClick={showSeats}
              className="w-full rounded-full bg-accent px-6 py-3 text-center text-sm font-semibold text-accent-fg hover:bg-accent-hover"
            >
              Выбрать место
            </button>
          </Magnetic>
          <p className="mt-4 text-xs leading-relaxed text-fg-faint">
            После выбора мест бронирование подтверждается через Telegram.
          </p>
        </aside>
      </Reveal>

      {open ? (
        <div
          ref={seatsRef}
          id="seats"
          className="mt-16 scroll-mt-24 border-t border-border pt-14"
        >
          <h2 className="text-center font-display text-xl font-bold text-fg sm:text-2xl">
            Схема зала
          </h2>
          <p className="mx-auto mt-2 max-w-sm text-center text-sm text-fg-muted">
            Места обновляются в реальном времени — выбранное кем-то место сразу
            становится недоступно для остальных.
          </p>
          <div className="mt-10">
            <SeatMap
              eventId={eventId}
              slug={slug}
              zones={zones}
              initialSeats={initialSeats}
            />
          </div>
        </div>
      ) : null}
    </>
  );
}
