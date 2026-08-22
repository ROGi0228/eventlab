"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { EventForm } from "@/components/admin/EventForm";
import {
  fetchAdminEvent,
  updateAdminEvent,
  type AdminEventDetail,
  type EventInput,
} from "@/lib/adminEvents";

export default function EditEventPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [event, setEvent] = useState<AdminEventDetail | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchAdminEvent(id)
      .then(setEvent)
      .catch((err) => setError(err instanceof Error ? err.message : "Не удалось загрузить"));
  }, [id]);

  async function handleSubmit(input: EventInput) {
    await updateAdminEvent(id, input);
    router.push("/admin/events");
  }

  return (
    <div>
      <h1 className="font-display text-2xl font-bold text-fg">Редактирование мероприятия</h1>
      {error && (
        <p className="mt-4 rounded-xl border border-red-900 bg-red-950/40 px-4 py-3 text-sm text-red-300">
          {error}
        </p>
      )}
      {!event ? (
        <p className="mt-8 text-sm text-fg-muted">Загрузка…</p>
      ) : (
        <div className="mt-8">
          <EventForm initial={event} onSubmit={handleSubmit} submitLabel="Сохранить" />
        </div>
      )}
    </div>
  );
}
