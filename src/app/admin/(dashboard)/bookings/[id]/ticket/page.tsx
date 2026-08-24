"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { toPng } from "html-to-image";
import { TicketCard, TICKET_CARD_ID } from "@/components/admin/TicketCard";
import { composeTemplateTicketPng, saveBlob } from "@/lib/downloadTicket";
import { fetchAdminTicket, type AdminTicket } from "@/lib/adminBookings";

export default function AdminTicketPage() {
  const { id } = useParams<{ id: string }>();
  const [ticket, setTicket] = useState<AdminTicket | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [downloadError, setDownloadError] = useState<string | null>(null);
  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    fetchAdminTicket(id)
      .then(setTicket)
      .catch((err) =>
        setError(err instanceof Error ? err.message : "Не удалось загрузить билет")
      );
  }, [id]);

  async function downloadTicket() {
    const node = document.getElementById(TICKET_CARD_ID);
    if (!node || !ticket) return;
    setDownloading(true);
    setDownloadError(null);
    try {
      const filename = `bilet-${ticket.event_slug}.png`;
      if (ticket.ticket_template_url) {
        const blob = await composeTemplateTicketPng(ticket);
        saveBlob(blob, filename);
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
      link.download = filename;
      link.click();
    } catch {
      setDownloadError("Не удалось скачать билет. Попробуйте ещё раз.");
    } finally {
      setDownloading(false);
    }
  }

  return (
    <div>
      <div className="print:hidden flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Link href="/admin/bookings" className="text-sm text-fg-muted hover:text-fg">
            ← К броням
          </Link>
          <h1 className="mt-2 font-display text-2xl font-bold text-fg">Билет</h1>
        </div>
        {ticket && (
          <button
            type="button"
            onClick={downloadTicket}
            disabled={downloading}
            className="w-full rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-accent-fg hover:bg-accent-hover disabled:opacity-60 sm:w-auto"
          >
            {downloading ? "Сохраняем…" : "Скачать билет"}
          </button>
        )}
      </div>

      {(error || downloadError) && (
        <p className="mt-4 rounded-xl border border-red-900 bg-red-950/40 px-4 py-3 text-sm text-red-300">
          {downloadError
            ? downloadError
            : error === "Ticket is only available for paid bookings"
              ? "Билет доступен только после подтверждения оплаты."
              : error}
        </p>
      )}

      {!ticket && !error ? (
        <p className="mt-8 text-sm text-fg-muted">Загрузка…</p>
      ) : ticket ? (
        <div className="mt-6 -mx-4 overflow-x-auto px-4 print:mx-0 print:mt-0 print:overflow-visible print:px-0 sm:mx-0 sm:mt-8 sm:overflow-visible sm:px-0">
          <div className="min-w-[640px] sm:min-w-0">
            <TicketCard ticket={ticket} />
          </div>
        </div>
      ) : null}
    </div>
  );
}
