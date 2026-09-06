"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { io } from "socket.io-client";
import {
  cancelBookingSeats,
  fetchAdminBookings,
  formatSeatFloors,
  updateBookingStatus,
  type AdminBooking,
  type AdminBookingSeat,
  type BookingStatus,
} from "@/lib/adminBookings";
import { API_URL } from "@/lib/api";
import { formatDateLabel, formatTimeLabel } from "@/lib/date";
import { formatSeatLabel, formatSeatList, formatZoneList } from "@/lib/seats";
import { ConfirmDialog, Modal } from "@/components/admin/Modal";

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

function statusClass(status: BookingStatus) {
  if (status === "paid") return "bg-accent/15 text-accent";
  if (status === "cancelled") return "bg-red-950/50 text-red-300";
  return "bg-fg/10 text-fg-muted";
}

function activeSeats(booking: AdminBooking) {
  return booking.seats.filter((s) => !s.cancelledAt);
}

function SeatsSummary({ seats }: { seats: AdminBookingSeat[] }) {
  if (seats.length === 0) return <>—</>;
  return (
    <>
      {seats.map((seat, i) => (
        <span key={seat.bookingSeatId ?? `${seat.row}-${seat.number}`}>
          {i > 0 && ", "}
          <span className={seat.cancelledAt ? "text-fg-faint line-through" : undefined}>
            {formatSeatLabel(seat)}
          </span>
        </span>
      ))}
    </>
  );
}

function GuestsSummary({ booking }: { booking: AdminBooking }) {
  const named = booking.seats.filter((s) => s.guestName);
  if (named.length === 0) return <>{booking.customer_name || "—"}</>;
  return (
    <>
      {named.map((seat, i) => (
        <span key={seat.bookingSeatId ?? `${seat.row}-${seat.number}`}>
          {i > 0 && ", "}
          <span className={seat.cancelledAt ? "text-fg-faint line-through" : undefined}>{seat.guestName}</span>
        </span>
      ))}
    </>
  );
}

function BookingActions({
  booking,
  updating,
  onStatus,
}: {
  booking: AdminBooking;
  updating: boolean;
  onStatus: (booking: AdminBooking, next: BookingStatus) => void;
}) {
  return (
    <div className="flex flex-wrap gap-x-4 gap-y-2">
      {booking.status === "paid" && (
        <Link href={`/admin/bookings/${booking.id}/ticket`} className="text-sm text-fg-muted hover:text-fg">
          Билет
        </Link>
      )}
      {booking.status !== "paid" && (
        <button
          type="button"
          onClick={() => onStatus(booking, "paid")}
          disabled={updating}
          className="text-sm text-accent hover:text-accent-hover disabled:opacity-50"
        >
          Подтвердить оплату
        </button>
      )}
      {booking.status !== "cancelled" && (
        <button
          type="button"
          onClick={() => onStatus(booking, "cancelled")}
          disabled={updating}
          className="text-sm text-red-400 hover:text-red-300 disabled:opacity-50"
        >
          Отменить
        </button>
      )}
    </div>
  );
}

export default function AdminBookingsPage() {
  const router = useRouter();
  const [bookings, setBookings] = useState<AdminBooking[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<BookingStatus | "all">("all");
  const [sortBy, setSortBy] = useState<"created_at" | "event_date" | "status" | "total_price">(
    "created_at"
  );
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [pending, setPending] = useState<AdminBooking | null>(null);
  const [guestNames, setGuestNames] = useState<string[]>([]);
  const [pendingCancel, setPendingCancel] = useState<{
    booking: AdminBooking;
    selected: Set<string>;
  } | null>(null);
  const [cancelBusy, setCancelBusy] = useState(false);
  const [refreshTick, setRefreshTick] = useState(0);

  useEffect(() => {
    const socket = io(API_URL, { transports: ["websocket", "polling"] });
    socket.on("connect", () => socket.emit("join-admin-bookings"));
    socket.on("bookings-changed", () => setRefreshTick((t) => t + 1));
    return () => {
      socket.disconnect();
    };
  }, []);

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
  }, [search, status, sortBy, sortOrder, refreshTick]);

  function requestStatusChange(booking: AdminBooking, next: BookingStatus) {
    const active = activeSeats(booking);
    if (next === "paid") {
      setGuestNames(active.map((s) => s.guestName || (active.length === 1 ? booking.customer_name ?? "" : "")));
      setPending(booking);
      return;
    }
    setPendingCancel({
      booking,
      selected: new Set(active.map((s) => s.bookingSeatId).filter((v): v is string => Boolean(v))),
    });
  }

  async function confirmPayment(booking: AdminBooking, names: string[]) {
    const seatCount = activeSeats(booking).length;
    if (names.length !== seatCount || names.some((n) => !n.trim())) {
      setError(
        seatCount === 1
          ? "Укажите имя гостя перед выпуском билета"
          : `Укажите имя гостя для каждого места (${seatCount})`
      );
      return;
    }
    setUpdatingId(booking.id);
    setError(null);
    try {
      const updated = await updateBookingStatus(booking.id, "paid", {
        guestNames: names.map((n) => n.trim()),
      });
      setBookings(
        (prev) =>
          prev?.map((b) =>
            b.id === booking.id
              ? { ...b, status: "paid" as const, customer_name: updated.customer_name ?? b.customer_name }
              : b
          ) ?? null
      );
      router.push(`/admin/bookings/${booking.id}/ticket`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Не удалось обновить статус");
    } finally {
      setUpdatingId(null);
      setPending(null);
    }
  }

  function toggleCancelSeat(bookingSeatId: string) {
    setPendingCancel((prev) => {
      if (!prev) return prev;
      const nextSelected = new Set(prev.selected);
      if (nextSelected.has(bookingSeatId)) nextSelected.delete(bookingSeatId);
      else nextSelected.add(bookingSeatId);
      return { ...prev, selected: nextSelected };
    });
  }

  async function applyCancelSeats() {
    if (!pendingCancel) return;
    const { booking, selected } = pendingCancel;
    const ids = [...selected];
    if (ids.length === 0) return;
    setCancelBusy(true);
    setError(null);
    try {
      const result = await cancelBookingSeats(booking.id, ids);
      const cancelledNow = new Date().toISOString();
      setBookings(
        (prev) =>
          prev?.map((b) =>
            b.id === booking.id
              ? {
                  ...b,
                  status: result.status,
                  total_price_krw: result.totalPriceKrw,
                  seats: b.seats.map((s) =>
                    s.bookingSeatId && result.cancelledBookingSeatIds.includes(s.bookingSeatId)
                      ? { ...s, cancelledAt: cancelledNow }
                      : s
                  ),
                }
              : b
          ) ?? null
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Не удалось отменить бронь");
    } finally {
      setCancelBusy(false);
      setPendingCancel(null);
    }
  }

  return (
    <div>
      <h1 className="font-display text-2xl font-bold text-fg">Брони</h1>

      <div className="mt-5 flex flex-col gap-3 md:mt-6 md:flex-row md:flex-wrap md:items-center md:gap-4">
        <label className="w-full md:max-w-xs">
          <span className="sr-only">Поиск броней</span>
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Поиск по имени, этажу, сектору, ряду, месту, мероприятию…"
            className="w-full rounded-xl border border-border-strong bg-bg px-4 py-2.5 text-sm text-fg focus:border-accent"
          />
        </label>

        <div className="-mx-4 overflow-x-auto px-4 md:mx-0 md:overflow-visible md:px-0">
          <div role="group" aria-label="Фильтр по статусу" className="flex w-max gap-2 md:w-auto md:flex-wrap">
            {STATUS_FILTERS.map((f) => (
              <button
                key={f.value}
                type="button"
                onClick={() => setStatus(f.value)}
                aria-pressed={status === f.value}
                className={`rounded-full border px-3 py-1.5 text-sm font-medium whitespace-nowrap md:px-4 md:py-2 ${
                  status === f.value
                    ? "border-accent bg-accent text-accent-fg"
                    : "border-border-strong text-fg-muted hover:text-fg"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-2 md:ml-auto">
          <label className="flex min-w-0 flex-1 items-center gap-2 text-sm text-fg-muted md:flex-none">
            <span className="sr-only sm:not-sr-only">Сортировка</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
              className="min-w-0 flex-1 rounded-xl border border-border-strong bg-bg px-3 py-2 text-sm text-fg md:flex-none"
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
        <>
          <ul className="mt-6 space-y-3 md:hidden">
            {bookings.map((booking) => (
              <li key={booking.id} className="rounded-2xl border border-border bg-bg-elevated p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <Link
                      href={`/afisha/${booking.event_slug}`}
                      target="_blank"
                      className="font-medium text-fg hover:text-accent"
                    >
                      {booking.event_title}
                    </Link>
                    <p className="mt-0.5 text-xs text-fg-faint">
                      {formatDateLabel(booking.event_date)}, {formatTimeLabel(booking.event_time)}
                    </p>
                  </div>
                  <span className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-medium ${statusClass(booking.status)}`}>
                    {STATUS_LABELS[booking.status]}
                  </span>
                </div>
                <dl className="mt-3 grid grid-cols-2 gap-x-3 gap-y-2 text-sm">
                  <div>
                    <dt className="text-xs text-fg-faint">Этаж</dt>
                    <dd className="text-fg-muted">{formatSeatFloors(booking.seats) || "—"}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-fg-faint">Места</dt>
                    <dd className="text-fg-muted">
                      <SeatsSummary seats={booking.seats} />
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-fg-faint">Сектор</dt>
                    <dd className="text-fg-muted">{formatZoneList(booking.seats) || "—"}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-fg-faint">Клиент</dt>
                    <dd className="text-fg-muted">
                      <GuestsSummary booking={booking} />
                      {booking.contact ? ` · ${booking.contact}` : ""}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-fg-faint">Сумма</dt>
                    <dd className="text-fg-muted">{booking.total_price_krw.toLocaleString("ru-RU")} ₩</dd>
                  </div>
                </dl>
                <p className="mt-2 text-xs text-fg-faint">{formatDateTime(booking.created_at)}</p>
                <div className="mt-3 border-t border-border pt-3">
                  <BookingActions
                    booking={booking}
                    updating={updatingId === booking.id}
                    onStatus={requestStatusChange}
                  />
                </div>
              </li>
            ))}
          </ul>

          <div className="mt-8 hidden overflow-x-auto rounded-2xl border border-border md:block">
            <table className="w-full min-w-[980px] text-left text-sm">
              <caption className="sr-only">Список броней</caption>
              <thead>
                <tr className="border-b border-border text-xs uppercase tracking-wide text-fg-faint">
                  <th scope="col" className="px-4 py-3 font-medium">Мероприятие</th>
                  <th scope="col" className="px-4 py-3 font-medium">Этаж</th>
                  <th scope="col" className="px-4 py-3 font-medium">Места</th>
                  <th scope="col" className="px-4 py-3 font-medium">Сектор</th>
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
                    <td className="px-4 py-3 text-fg-muted">{formatSeatFloors(booking.seats) || "—"}</td>
                    <td className="px-4 py-3 text-fg-muted">
                      <SeatsSummary seats={booking.seats} />
                    </td>
                    <td className="px-4 py-3 text-fg-muted">{formatZoneList(booking.seats) || "—"}</td>
                    <td className="px-4 py-3 text-fg-muted">
                      <GuestsSummary booking={booking} />
                      {booking.contact && (
                        <p className="text-xs text-fg-faint">{booking.contact}</p>
                      )}
                    </td>
                    <td className="px-4 py-3 text-fg-muted">
                      {booking.total_price_krw.toLocaleString("ru-RU")} ₩
                    </td>
                    <td className="px-4 py-3">
                      <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${statusClass(booking.status)}`}>
                        {STATUS_LABELS[booking.status]}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-fg-muted">{formatDateTime(booking.created_at)}</td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end">
                        <BookingActions
                          booking={booking}
                          updating={updatingId === booking.id}
                          onStatus={requestStatusChange}
                        />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      <ConfirmDialog
        open={pending !== null}
        title={
          pending && activeSeats(pending).length > 1
            ? `Выпустить ${activeSeats(pending).length} билета?`
            : "Выпустить билет?"
        }
        description={
          pending
            ? `Подтвердить оплату и выпустить ${activeSeats(pending).length > 1 ? "билеты" : "билет"} на «${pending.event_title}» — ${formatZoneList(activeSeats(pending)) || "—"}, ${formatSeatList(activeSeats(pending)) || "места не указаны"}.`
            : ""
        }
        confirmLabel={
          pending && activeSeats(pending).length > 1 ? "Подтвердить и выпустить все" : "Подтвердить и выпустить"
        }
        busy={Boolean(pending && updatingId === pending.id)}
        nameFields={pending
          ? activeSeats(pending).map((seat, i) => ({
              label: activeSeats(pending).length > 1 ? formatSeatLabel(seat) : "Имя гостя",
              value: guestNames[i] ?? "",
              onChange: (value: string) =>
                setGuestNames((prev) => {
                  const next = [...prev];
                  next[i] = value;
                  return next;
                }),
              required: true,
            }))
          : undefined}
        onCancel={() => setPending(null)}
        onConfirm={() => {
          if (pending) void confirmPayment(pending, guestNames);
        }}
      />
      <Modal
        open={pendingCancel !== null}
        title={
          pendingCancel && activeSeats(pendingCancel.booking).length > 1
            ? "Какие места отменить?"
            : "Отменить бронь?"
        }
        onClose={cancelBusy ? undefined : () => setPendingCancel(null)}
        footer={
          pendingCancel && (
            <>
              <button
                type="button"
                onClick={() => void applyCancelSeats()}
                disabled={cancelBusy || pendingCancel.selected.size === 0}
                className="w-full rounded-xl bg-red-500 px-4 py-3 text-sm font-semibold text-white hover:bg-red-400 disabled:opacity-50"
              >
                {cancelBusy
                  ? "Отменяем…"
                  : pendingCancel.selected.size === activeSeats(pendingCancel.booking).length
                    ? "Отменить бронь"
                    : `Отменить выбранное (${pendingCancel.selected.size})`}
              </button>
              <button
                type="button"
                onClick={() => setPendingCancel(null)}
                disabled={cancelBusy}
                className="w-full rounded-xl border border-border-strong px-4 py-3 text-sm font-medium text-fg-muted hover:text-fg disabled:opacity-50"
              >
                Отмена
              </button>
            </>
          )
        }
      >
        {pendingCancel && activeSeats(pendingCancel.booking).length > 1 ? (
          <div>
            <p>Выберите, какие места отменить. Остальные места брони не изменятся.</p>
            <div className="mt-3 flex max-h-64 flex-col gap-2 overflow-y-auto pr-1">
              {activeSeats(pendingCancel.booking).map((seat) => (
                <label
                  key={seat.bookingSeatId ?? `${seat.row}-${seat.number}`}
                  className="flex items-center gap-2.5 rounded-xl border border-border-strong px-3 py-2.5 text-sm text-fg"
                >
                  <input
                    type="checkbox"
                    checked={Boolean(seat.bookingSeatId && pendingCancel.selected.has(seat.bookingSeatId))}
                    onChange={() => seat.bookingSeatId && toggleCancelSeat(seat.bookingSeatId)}
                    disabled={!seat.bookingSeatId}
                  />
                  <span>
                    {formatSeatLabel(seat)}
                    {seat.guestName ? ` — ${seat.guestName}` : ""}
                  </span>
                </label>
              ))}
            </div>
          </div>
        ) : (
          <p>Места снова станут свободны. Это действие нельзя отменить.</p>
        )}
      </Modal>
    </div>
  );
}
