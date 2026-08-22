"use client";

import Image from "next/image";
import { formatDateLabel, formatTimeLabel } from "@/lib/date";
import type { AdminTicket } from "@/lib/adminBookings";

function seatLabel(seats: AdminTicket["seats"]) {
  return seats.map((s) => `${s.row}${s.number}`).join(", ");
}

export function TicketCard({ ticket }: { ticket: AdminTicket }) {
  return (
    <article className="ticket-print mx-auto w-full max-w-[420px] overflow-hidden rounded-3xl border border-border bg-bg-elevated">
      <div className="flex items-center justify-between gap-4 border-b border-border px-6 py-5">
        <Image
          src="/logo-light-trim.png"
          alt="EventLab"
          width={1825}
          height={654}
          className="h-7 w-auto"
        />
        <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-accent">Билет</p>
      </div>

      <div className="px-6 py-6">
        <p className="text-xs text-fg-faint">
          {formatDateLabel(ticket.event_date)}, {formatTimeLabel(ticket.event_time)}
        </p>
        <h2 className="mt-1 font-display text-xl font-bold leading-tight text-fg">{ticket.event_title}</h2>
        <p className="mt-1 text-sm text-fg-muted">{ticket.venue}</p>

        <dl className="mt-6 grid grid-cols-2 gap-4 text-sm">
          <div>
            <dt className="text-xs uppercase tracking-wide text-fg-faint">Места</dt>
            <dd className="mt-1 font-medium text-fg">{seatLabel(ticket.seats) || "—"}</dd>
          </div>
          <div>
            <dt className="text-xs uppercase tracking-wide text-fg-faint">Сумма</dt>
            <dd className="mt-1 font-medium text-fg">
              {ticket.total_price_krw.toLocaleString("ru-RU")} ₩
            </dd>
          </div>
          <div className="col-span-2">
            <dt className="text-xs uppercase tracking-wide text-fg-faint">Гость</dt>
            <dd className="mt-1 font-medium text-fg">{ticket.customer_name || "уточняется"}</dd>
          </div>
        </dl>
      </div>

      <div className="flex flex-col items-center gap-3 bg-white px-6 py-6">
        {/* eslint-disable-next-line @next/next/no-img-element -- QR is a generated data URL */}
        <img src={ticket.qrDataUrl} alt="QR-код билета" className="h-52 w-52" />
        <p className="font-mono text-[11px] tracking-wide text-neutral-500">{ticket.ticket_code}</p>
      </div>
    </article>
  );
}
