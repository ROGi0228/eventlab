"use client";

import { useState } from "react";
import { EventCard } from "./EventCard";
import { Reveal } from "./Reveal";
import { FORMAT_LABELS, type EventFormat } from "@/data/events";
import { toEventCardProps, type ApiEventSummary } from "@/lib/api";

const FILTERS: { value: EventFormat | "all"; label: string }[] = [
  { value: "all", label: "Все" },
  { value: "standup", label: FORMAT_LABELS.standup },
  { value: "concert", label: FORMAT_LABELS.concert },
  { value: "training", label: FORMAT_LABELS.training },
];

export function AfishaGrid({ events: allEvents }: { events: ApiEventSummary[] }) {
  const [filter, setFilter] = useState<EventFormat | "all">("all");

  const events =
    filter === "all" ? allEvents : allEvents.filter((e) => e.format === filter);

  return (
    <div>
      <div role="group" aria-label="Фильтр по формату" className="flex flex-wrap gap-3">
        {FILTERS.map((f) => (
          <button
            key={f.value}
            type="button"
            onClick={() => setFilter(f.value)}
            aria-pressed={filter === f.value}
            className={`rounded-full border px-4 py-2 text-sm font-medium ${
              filter === f.value
                ? "border-accent bg-accent text-accent-fg"
                : "border-border-strong text-fg-muted hover:text-fg"
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {events.length > 0 ? (
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {events.map((event, i) => (
            <Reveal key={event.slug} delay={(i % 3) * 0.08} y={20}>
              <EventCard {...toEventCardProps(event)} />
            </Reveal>
          ))}
        </div>
      ) : (
        <p className="mt-10 text-sm text-fg-muted">
          В этом формате пока нет мероприятий — загляните позже.
        </p>
      )}
    </div>
  );
}
