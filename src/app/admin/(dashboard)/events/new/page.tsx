"use client";

import { useRouter } from "next/navigation";
import { EventForm } from "@/components/admin/EventForm";
import { createAdminEvent, type EventInput } from "@/lib/adminEvents";

export default function NewEventPage() {
  const router = useRouter();

  async function handleSubmit(input: EventInput) {
    await createAdminEvent(input);
    router.push("/admin/events");
  }

  return (
    <div>
      <h1 className="font-display text-2xl font-bold text-fg">Новое мероприятие</h1>
      <div className="mt-8">
        <EventForm onSubmit={handleSubmit} submitLabel="Создать" />
      </div>
    </div>
  );
}
