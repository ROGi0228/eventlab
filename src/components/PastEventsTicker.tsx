"use client";

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { PastEventCard } from "./PastEventCard";
import { toPastEventCardProps, type ApiEventSummary } from "@/lib/api";
import { gsap } from "@/lib/gsap";

function marqueeLoop(events: ApiEventSummary[], minCount = 12) {
  const base: ApiEventSummary[] = [];
  while (base.length < minCount) base.push(...events);
  return [...base, ...base];
}

export function PastEventsTicker({ events }: { events: ApiEventSummary[] }) {
  const trackRef = useRef<HTMLDivElement>(null);

  const loop = events.length > 0 ? marqueeLoop(events) : [];

  useGSAP(
    () => {
      const track = trackRef.current;
      if (!track || events.length === 0) return;

      const tween = gsap.to(track, {
        xPercent: -50,
        duration: Math.max(18, loop.length * 1.1),
        ease: "none",
        repeat: -1,
      });

      return () => {
        tween.kill();
      };
    },
    { dependencies: [events.length, loop.length] }
  );

  if (events.length === 0) return null;

  return (
    <section className="bg-bg-elevated/40">
      <div className="mx-auto max-w-7xl px-5 pt-14 sm:px-8 sm:pt-20">
        <h2 className="font-display text-2xl font-bold text-fg sm:text-3xl">
          Прошедшие мероприятия
        </h2>
        <p className="mt-2 max-w-md text-sm text-fg-muted sm:text-base">
          Часть вечеров, которые EventLab уже провёл в Корее.
        </p>
      </div>

      <div
        className="marquee-fade mt-8 overflow-hidden pb-14 sm:mt-10 sm:pb-20"
        aria-hidden="true"
      >
        <div ref={trackRef} className="flex w-max gap-3 will-change-transform sm:gap-4">
          {loop.map((event, i) => (
            <PastEventCard
              key={`${event.slug}-${i}`}
              compact
              {...toPastEventCardProps(event)}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
