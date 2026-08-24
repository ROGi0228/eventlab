"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  deleteAdminEvent,
  fetchAdminEvents,
  type AdminEventSummary,
} from "@/lib/adminEvents";
import { FORMAT_LABELS } from "@/data/events";
import { formatDateLabel, formatTimeLabel } from "@/lib/date";

const STATUS_LABELS: Record<AdminEventSummary["status"], string> = {
  upcoming: "Предстоящее",
  past: "Прошедшее",
  cancelled: "Отменено",
};

export default function AdminEventsPage() {
  const [events, setEvents] = useState<AdminEventSummary[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetchAdminEvents()
      .then((data) => {
        if (!cancelled) setEvents(data);
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Не удалось загрузить список");
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  async function onDelete(event: AdminEventSummary) {
    if (!confirm(`Удалить «${event.title}»? Это действие необратимо.`)) return;
    setDeletingId(event.id);
    setError(null);
    try {
      await deleteAdminEvent(event.id);
      setEvents((prev) => prev?.filter((e) => e.id !== event.id) ?? null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Не удалось удалить мероприятие");
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="font-display text-2xl font-bold text-fg">Мероприятия</h1>
        <Link
          href="/admin/events/new"
          className="rounded-full bg-accent px-5 py-2.5 text-center text-sm font-semibold text-accent-fg hover:bg-accent-hover"
        >
          + Новое мероприятие
        </Link>
      </div>

      {error && (
        <p role="alert" className="mt-4 rounded-xl border border-red-900 bg-red-950/40 px-4 py-3 text-sm text-red-300">
          {error}
        </p>
      )}

      {!events ? (
        <p className="mt-8 text-sm text-fg-muted">Загрузка…</p>
      ) : events.length === 0 ? (
        <p className="mt-8 text-sm text-fg-muted">Мероприятий пока нет.</p>
      ) : (
        <>
          <ul className="mt-6 space-y-3 md:hidden">
            {events.map((event) => (
              <li key={event.id} className="rounded-2xl border border-border bg-bg-elevated p-4">
                <p className="font-medium text-fg">{event.title}</p>
                <p className="mt-0.5 text-xs text-fg-faint">{event.venue}</p>
                <p className="mt-2 text-sm text-fg-muted">
                  {formatDateLabel(event.event_date)}, {formatTimeLabel(event.event_time)}
                </p>
                <p className="mt-1 text-sm text-fg-muted">
                  {FORMAT_LABELS[event.format]} · {STATUS_LABELS[event.status]} · {event.booked_seat_count}/
                  {event.seat_count} мест
                </p>
                <div className="mt-3 flex flex-wrap gap-4 border-t border-border pt-3">
                  <Link href={`/admin/events/${event.id}`} className="text-sm text-fg-muted hover:text-fg">
                    Изменить
                  </Link>
                  <button
                    type="button"
                    onClick={() => onDelete(event)}
                    disabled={deletingId === event.id}
                    className="text-sm text-red-400 hover:text-red-300 disabled:opacity-50"
                  >
                    Удалить
                  </button>
                </div>
              </li>
            ))}
          </ul>

          <div className="mt-8 hidden overflow-x-auto rounded-2xl border border-border md:block">
            <table className="w-full min-w-[720px] text-left text-sm">
              <caption className="sr-only">Список мероприятий</caption>
              <thead>
                <tr className="border-b border-border text-xs uppercase tracking-wide text-fg-faint">
                  <th scope="col" className="px-4 py-3 font-medium">Мероприятие</th>
                  <th scope="col" className="px-4 py-3 font-medium">Дата</th>
                  <th scope="col" className="px-4 py-3 font-medium">Формат</th>
                  <th scope="col" className="px-4 py-3 font-medium">Статус</th>
                  <th scope="col" className="px-4 py-3 font-medium">Места</th>
                  <th scope="col" className="px-4 py-3 font-medium">
                    <span className="sr-only">Действия</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {events.map((event) => (
                  <tr key={event.id} className="border-b border-border last:border-0">
                    <td className="px-4 py-3">
                      <p className="font-medium text-fg">{event.title}</p>
                      <p className="text-xs text-fg-faint">{event.venue}</p>
                    </td>
                    <td className="px-4 py-3 text-fg-muted">
                      {formatDateLabel(event.event_date)}, {formatTimeLabel(event.event_time)}
                    </td>
                    <td className="px-4 py-3 text-fg-muted">{FORMAT_LABELS[event.format]}</td>
                    <td className="px-4 py-3 text-fg-muted">{STATUS_LABELS[event.status]}</td>
                    <td className="px-4 py-3 text-fg-muted">
                      {event.booked_seat_count}/{event.seat_count}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-3">
                        <Link
                          href={`/admin/events/${event.id}`}
                          className="text-sm text-fg-muted hover:text-fg"
                        >
                          Изменить
                        </Link>
                        <button
                          type="button"
                          onClick={() => onDelete(event)}
                          disabled={deletingId === event.id}
                          className="text-sm text-red-400 hover:text-red-300 disabled:opacity-50"
                        >
                          Удалить
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
