"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { toPng } from "html-to-image";
import { TicketCard, ticketCardId } from "@/components/admin/TicketCard";
import { composeTemplateTicketPng, saveBlob } from "@/lib/downloadTicket";
import { fetchAdminTickets, type SeatTicket } from "@/lib/adminBookings";

function ticketFilename(ticket: SeatTicket) {
  return `bilet-${ticket.eventSlug}-ryad-${ticket.seat.row}-mesto-${ticket.seat.number}.png`;
}

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export default function AdminTicketPage() {
  const { id } = useParams<{ id: string }>();
  const [tickets, setTickets] = useState<SeatTicket[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [downloadError, setDownloadError] = useState<string | null>(null);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const [downloadingAll, setDownloadingAll] = useState(false);

  useEffect(() => {
    fetchAdminTickets(id)
      .then(setTickets)
      .catch((err) =>
        setError(err instanceof Error ? err.message : "Не удалось загрузить билеты")
      );
  }, [id]);

  async function downloadOne(ticket: SeatTicket) {
    const node = document.getElementById(ticketCardId(ticket));
    if (!node) return;
    if (ticket.ticketTemplateUrl) {
      const blob = await composeTemplateTicketPng(ticket);
      saveBlob(blob, ticketFilename(ticket));
      return;
    }
    const dataUrl = await toPng(node, {
      pixelRatio: 2,
      cacheBust: true,
      backgroundColor: "#ffffff",
      width: node.offsetWidth,
      height: node.offsetHeight,
      style: { margin: "0", left: "0", transform: "none" },
    });
    const link = document.createElement("a");
    link.href = dataUrl;
    link.download = ticketFilename(ticket);
    link.click();
  }

  async function downloadSingle(ticket: SeatTicket) {
    setDownloadingId(ticket.ticketCode ?? ticketCardId(ticket));
    setDownloadError(null);
    try {
      await downloadOne(ticket);
    } catch {
      setDownloadError("Не удалось скачать билет. Попробуйте ещё раз.");
    } finally {
      setDownloadingId(null);
    }
  }

  async function downloadAll() {
    if (!tickets) return;
    setDownloadingAll(true);
    setDownloadError(null);
    try {
      for (const ticket of tickets) {
        await downloadOne(ticket);
        await sleep(400);
      }
    } catch {
      setDownloadError("Не удалось скачать один из билетов. Попробуйте ещё раз.");
    } finally {
      setDownloadingAll(false);
    }
  }

  return (
    <div>
      <div className="print:hidden flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Link href="/admin/bookings" className="text-sm text-fg-muted hover:text-fg">
            ← К броням
          </Link>
          <h1 className="mt-2 font-display text-2xl font-bold text-fg">
            {tickets && tickets.length > 1 ? `Билеты (${tickets.length})` : "Билет"}
          </h1>
        </div>
        {tickets && tickets.length > 1 && (
          <button
            type="button"
            onClick={downloadAll}
            disabled={downloadingAll || downloadingId !== null}
            className="w-full rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-accent-fg hover:bg-accent-hover disabled:opacity-60 sm:w-auto"
          >
            {downloadingAll ? "Сохраняем…" : "Скачать все"}
          </button>
        )}
      </div>

      {(error || downloadError) && (
        <p className="mt-4 rounded-xl border border-red-900 bg-red-950/40 px-4 py-3 text-sm text-red-300">
          {downloadError
            ? downloadError
            : error === "Tickets are only available for paid bookings"
              ? "Билеты доступны только после подтверждения оплаты."
              : error}
        </p>
      )}

      {!tickets && !error ? (
        <p className="mt-8 text-sm text-fg-muted">Загрузка…</p>
      ) : tickets ? (
        <div className="mt-6 flex flex-col gap-8">
          {tickets.map((ticket) => (
            <div
              key={ticket.ticketCode ?? ticketCardId(ticket)}
              className="-mx-4 overflow-x-auto px-4 print:mx-0 print:overflow-visible print:px-0 sm:mx-0 sm:overflow-visible sm:px-0"
            >
              <div className="min-w-[640px] sm:min-w-0">
                <TicketCard ticket={ticket} />
              </div>
              <div className="mt-3 flex justify-center print:hidden sm:justify-start">
                <button
                  type="button"
                  onClick={() => downloadSingle(ticket)}
                  disabled={downloadingAll || downloadingId !== null}
                  className="rounded-full border border-border-strong px-5 py-2 text-sm font-medium text-fg-muted hover:text-fg disabled:opacity-60"
                >
                  {downloadingId === (ticket.ticketCode ?? ticketCardId(ticket))
                    ? "Сохраняем…"
                    : "Скачать билет"}
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
}
