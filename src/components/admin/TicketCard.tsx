"use client";

import Image from "next/image";
import { formatDateLabel, formatTimeLabel } from "@/lib/date";
import { formatSeatFloors, type AdminTicket } from "@/lib/adminBookings";

function seatLabel(seats: AdminTicket["seats"]) {
  return seats.map((s) => `${s.row}${s.number}`).join(", ");
}

function zoneLabel(seats: AdminTicket["seats"]) {
  return [...new Set(seats.map((s) => s.zone).filter(Boolean))].join(", ");
}

function TicketFacts({
  ticket,
  tone,
  showEventMeta = true,
}: {
  ticket: AdminTicket;
  tone: "on-white" | "on-dark";
  showEventMeta?: boolean;
}) {
  const dateLabel = formatDateLabel(ticket.event_date);
  const timeLabel = formatTimeLabel(ticket.event_time);
  const floors = ticket.has_floors ? formatSeatFloors(ticket.seats) : "";
  const muted = tone === "on-white" ? "text-neutral-600" : "text-fg-muted";
  const faint = tone === "on-white" ? "text-neutral-400" : "text-fg-faint";
  const strong = tone === "on-white" ? "text-neutral-900" : "text-fg";

  return (
    <>
      <p className={`text-[10px] font-semibold uppercase tracking-[0.16em] ${faint}`}>Билет</p>
      <h2 className={`mt-1 font-display text-[15px] font-bold leading-tight ${strong}`}>
        {ticket.event_title}
      </h2>
      {showEventMeta && (
        <>
          <p className={`mt-1.5 text-[11px] leading-snug ${muted}`}>
            {dateLabel} · {timeLabel}
          </p>
          <p className={`mt-0.5 text-[11px] leading-snug ${muted}`}>{ticket.venue}</p>
          {ticket.address && (
            <p className={`mt-0.5 text-[10px] leading-snug ${faint}`}>{ticket.address}</p>
          )}
        </>
      )}
      <dl className="mx-auto mt-3 grid w-max grid-cols-[auto_1fr] gap-x-2 gap-y-1 text-left text-[11px]">
        <dt className={faint}>Места</dt>
        <dd className={`font-medium ${strong}`}>{seatLabel(ticket.seats) || "—"}</dd>
        {floors && (
          <>
            <dt className={faint}>Этаж</dt>
            <dd className={`font-medium ${strong}`}>{floors}</dd>
          </>
        )}
        <dt className={faint}>Сектор</dt>
        <dd className={`font-medium ${strong}`}>{zoneLabel(ticket.seats) || "—"}</dd>
        <dt className={faint}>Гость</dt>
        <dd className={`font-medium ${strong}`}>{ticket.customer_name || "уточняется"}</dd>
      </dl>
    </>
  );
}

export const TICKET_CARD_ID = "ticket-card";

function TemplateTicket({ ticket }: { ticket: AdminTicket }) {
  return (
    <article
      id={TICKET_CARD_ID}
      className="ticket-print relative mx-auto w-full max-w-[1100px] overflow-hidden bg-white text-neutral-900 shadow-sm"
    >
      <div className="relative aspect-[8/3] w-full">
        {/* Regular img so «Скачать билет» can snapshot the artwork reliably */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={ticket.ticket_template_url!}
          alt=""
          className="absolute inset-0 h-full w-full object-cover"
        />
        {/* White stub starts at ~72% of the 1600×600 artwork */}
        <div className="absolute inset-y-0 right-0 flex w-[28%] flex-col items-center px-[1.8%] pb-[3%] pt-[8%]">
          <div className="flex w-[52%] flex-col items-center">
            {/* eslint-disable-next-line @next/next/no-img-element -- QR is a generated data URL */}
            <img
              src={ticket.qrDataUrl}
              alt="QR-код билета"
              className="aspect-square w-full"
            />
            <p className="mt-0.5 max-w-full truncate font-mono text-[7px] tracking-wide text-neutral-400">
              {ticket.ticket_code}
            </p>
          </div>
          <div className="mt-1.5 w-full min-w-0 break-words text-center">
            <TicketFacts ticket={ticket} tone="on-white" showEventMeta={false} />
          </div>
        </div>
      </div>
    </article>
  );
}

function PlainTicket({ ticket }: { ticket: AdminTicket }) {
  return (
    <article
      id={TICKET_CARD_ID}
      className="ticket-print mx-auto w-full max-w-[420px] overflow-hidden rounded-3xl border border-border bg-bg-elevated"
    >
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
        <TicketFacts ticket={ticket} tone="on-dark" />
      </div>

      <div className="flex flex-col items-center gap-3 bg-white px-6 py-6">
        {/* eslint-disable-next-line @next/next/no-img-element -- QR is a generated data URL */}
        <img src={ticket.qrDataUrl} alt="QR-код билета" className="h-52 w-52" />
        <p className="font-mono text-[11px] tracking-wide text-neutral-500">{ticket.ticket_code}</p>
      </div>
    </article>
  );
}

export function TicketCard({ ticket }: { ticket: AdminTicket }) {
  if (ticket.ticket_template_url) {
    return <TemplateTicket ticket={ticket} />;
  }
  return <PlainTicket ticket={ticket} />;
}
