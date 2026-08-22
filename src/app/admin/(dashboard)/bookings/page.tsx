"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  fetchAdminBookings,
  updateBookingStatus,
  type AdminBooking,
  type BookingStatus,
} from "@/lib/adminBookings";
import { formatDateLabel, formatTimeLabel } from "@/lib/date";

const STATUS_LABELS: Record<BookingStatus, string> = {
  pending_payment: "Ожидает оплаты",
  paid: "Оплачено",
  cancelled: "Отменено",
};

const STATUS_FILTERS: { value: BookingStatus | "all"; label: string }[] = [
  { value: "all", label: "Все" },
  { value: "pending_payment", label: STATUS_LABELS.pending_payment },
  { value: "paid", label: STATUS_LABELS.paid },
  { value: "cancelled", label: STATUS_LABELS.cancelled },
];

const SORT_OPTIONS: { value: "created_at" | "event_date" | "status" | "total_price"; label: string }[] = [
  { value: "created_at", label: "Дата брони" },
  { value: "event_date", label: "Дата мероприятия" },
  { value: "status", label: "Статус" },
  { value: "total_price", label: "Сумма" },
];

function formatDateTime(iso: string) {
  const d = new Date(iso);
  return d.toLocaleString("ru-RU", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" });
}

export default function AdminBookingsPage() {
  const [bookings, setBookings] = useState<AdminBooking[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<BookingStatus | "all">("all");
  const [sortBy, setSortBy] = useState<"created_at" | "event_date" | "status" | "total_price">(
    "created_at"
  );
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    const timer = setTimeout(() => {
      fetchAdminBookings({
        search: search || undefined,
        status: status === "all" ? undefined : status,
        sortBy,
        sortOrder,
      })
        .then((data) => {
          if (!cancelled) setBookings(data);
        })
        .catch((err) => {
          if (!cancelled) setError(err instanceof Error ? err.message : "Не удалось загрузить брони");
        });
    }, 300);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [search, status, sortBy, sortOrder]);

  async function onChangeStatus(booking: AdminBooking, next: BookingStatus) {
    const ok =
      next === "paid"
        ? confirm("Подтвердить оплату и выпустить билет?")
        : next === "cancelled"
          ? confirm("Отменить бронь? Места снова станут свободны.")
          : true;
    if (!ok) return;

    setUpdatingId(booking.id);
    setError(null);
    try {
      const updated = await updateBookingStatus(booking.id, next);
      setBookings(
        (prev) =>
          prev?.map((b) =>
            b.id === booking.id
              ? { ...b, status: next, ticket_code: updated.ticket_code, used_at: updated.used_at }
              : b
          ) ?? null
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Не удалось обновить статус");
    } finally {
      setUpdatingId(null);
    }
  }

  return (
    <div>
      <h1 className="font-display text-2xl font-bold text-fg">Брони</h1>

      <div className="mt-6 flex flex-wrap items-center gap-4">
        <label className="w-full max-w-xs">
          <span className="sr-only">Поиск броней</span>
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Поиск по имени, месту, мероприятию…"
            className="w-full rounded-xl border border-border-strong bg-bg px-4 py-2.5 text-sm text-fg focus:border-accent"
          />
        </label>

        <div role="group" aria-label="Фильтр по статусу" className="flex flex-wrap gap-2">
          {STATUS_FILTERS.map((f) => (
            <button
              key={f.value}
              type="button"
              onClick={() => setStatus(f.value)}
              aria-pressed={status === f.value}
              className={`rounded-full border px-4 py-2 text-sm font-medium ${
                status === f.value
                  ? "border-accent bg-accent text-accent-fg"
                  : "border-border-strong text-fg-muted hover:text-fg"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        <div className="ml-auto flex items-center gap-2">
          <label className="flex items-center gap-2 text-sm text-fg-muted">
            <span className="sr-only sm:not-sr-only">Сортировка</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
              className="rounded-xl border border-border-strong bg-bg px-3 py-2 text-sm text-fg"
            >
              {SORT_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </label>
          <button
            type="button"
            onClick={() => setSortOrder((o) => (o === "asc" ? "desc" : "asc"))}
            className="rounded-xl border border-border-strong px-3 py-2 text-sm text-fg-muted hover:text-fg"
            aria-label={sortOrder === "asc" ? "По возрастанию, сменить на убывание" : "По убыванию, сменить на возрастание"}
            title="Сменить порядок"
          >
            {sortOrder === "asc" ? "↑" : "↓"}
          </button>
        </div>
      </div>

      {error && (
        <p role="alert" className="mt-4 rounded-xl border border-red-900 bg-red-950/40 px-4 py-3 text-sm text-red-300">
          {error}
        </p>
      )}

      {!bookings ? (
        <p className="mt-8 text-sm text-fg-muted">Загрузка…</p>
      ) : bookings.length === 0 ? (
        <p className="mt-8 text-sm text-fg-muted">Броней не найдено.</p>
      ) : (
        <div className="mt-8 overflow-x-auto rounded-2xl border border-border">
          <table className="w-full min-w-[900px] text-left text-sm">
            <caption className="sr-only">Список броней</caption>
            <thead>
              <tr className="border-b border-border text-xs uppercase tracking-wide text-fg-faint">
                <th scope="col" className="px-4 py-3 font-medium">Мероприятие</th>
                <th scope="col" className="px-4 py-3 font-medium">Места</th>
                <th scope="col" className="px-4 py-3 font-medium">Клиент</th>
                <th scope="col" className="px-4 py-3 font-medium">Сумма</th>
                <th scope="col" className="px-4 py-3 font-medium">Статус</th>
                <th scope="col" className="px-4 py-3 font-medium">Бронь создана</th>
                <th scope="col" className="px-4 py-3 font-medium">
                  <span className="sr-only">Действия</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {bookings.map((booking) => (
                <tr key={booking.id} className="border-b border-border last:border-0 align-top">
                  <td className="px-4 py-3">
                    <Link
                      href={`/afisha/${booking.event_slug}`}
                      target="_blank"
                      className="font-medium text-fg hover:text-accent"
                    >
                      {booking.event_title}
                    </Link>
                    <p className="text-xs text-fg-faint">
                      {formatDateLabel(booking.event_date)}, {formatTimeLabel(booking.event_time)}
                    </p>
                  </td>
                  <td className="px-4 py-3 text-fg-muted">
                    {booking.seats.map((s) => `${s.row}${s.number}`).join(", ")}
                  </td>
                  <td className="px-4 py-3 text-fg-muted">
                    {booking.customer_name || <span className="text-fg-faint">—</span>}
                    {booking.contact && (
                      <p className="text-xs text-fg-faint">{booking.contact}</p>
                    )}
                  </td>
                  <td className="px-4 py-3 text-fg-muted">
                    {booking.total_price_krw.toLocaleString("ru-RU")} ₩
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                        booking.status === "paid"
                          ? "bg-accent/15 text-accent"
                          : booking.status === "cancelled"
                            ? "bg-red-950/50 text-red-300"
                            : "bg-fg/10 text-fg-muted"
                      }`}
                    >
                      {STATUS_LABELS[booking.status]}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-fg-muted">{formatDateTime(booking.created_at)}</td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-3">
                      {booking.status === "paid" && booking.ticket_code && (
                        <Link
                          href={`/admin/bookings/${booking.id}/ticket`}
                          className="text-sm text-fg-muted hover:text-fg"
                        >
                          Билет
                        </Link>
                      )}
                      {booking.status !== "paid" && (
                        <button
                          type="button"
                          onClick={() => onChangeStatus(booking, "paid")}
                          disabled={updatingId === booking.id}
                          className="text-sm text-accent hover:text-accent-hover disabled:opacity-50"
                        >
                          Подтвердить оплату
                        </button>
                      )}
                      {booking.status !== "cancelled" && (
                        <button
                          type="button"
                          onClick={() => onChangeStatus(booking, "cancelled")}
                          disabled={updatingId === booking.id}
                          className="text-sm text-red-400 hover:text-red-300 disabled:opacity-50"
                        >
                          Отменить
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
