"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { TicketCard } from "@/components/admin/TicketCard";
import { fetchAdminTicket, type AdminTicket } from "@/lib/adminBookings";

export default function AdminTicketPage() {
  const { id } = useParams<{ id: string }>();
  const [ticket, setTicket] = useState<AdminTicket | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchAdminTicket(id)
      .then(setTicket)
      .catch((err) =>
        setError(err instanceof Error ? err.message : "Не удалось загрузить билет")
      );
  }, [id]);

  return (
    <div>
      <div className="print:hidden flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link href="/admin/bookings" className="text-sm text-fg-muted hover:text-fg">
            ← К броням
          </Link>
          <h1 className="mt-2 font-display text-2xl font-bold text-fg">Билет</h1>
        </div>
        {ticket && (
          <button
            type="button"
            onClick={() => window.print()}
            className="rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-accent-fg hover:bg-accent-hover"
          >
            Печать / PDF
          </button>
        )}
      </div>

      {error && (
        <p className="mt-4 rounded-xl border border-red-900 bg-red-950/40 px-4 py-3 text-sm text-red-300">
          {error === "Ticket is only available for paid bookings"
            ? "Билет доступен только после подтверждения оплаты."
            : error}
        </p>
      )}

      {!ticket && !error ? (
        <p className="mt-8 text-sm text-fg-muted">Загрузка…</p>
      ) : ticket ? (
        <div className="mt-8">
          <TicketCard ticket={ticket} />
        </div>
      ) : null}
    </div>
  );
}
