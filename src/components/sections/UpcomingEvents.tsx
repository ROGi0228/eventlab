import Link from "next/link";
import { EventCard } from "../EventCard";
import { Reveal } from "../Reveal";
import { fetchEvents, toEventCardProps } from "@/lib/api";

export async function UpcomingEvents() {
  const events = await fetchEvents({ status: "upcoming" });
  const upcoming = events.slice(0, 3).map(toEventCardProps);

  return (
    <section id="events" className="relative z-10 mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-24">
      <Reveal className="flex items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-fg sm:text-3xl">
            Ближайшие события
          </h2>
          <p className="mt-2 max-w-md text-sm text-fg-muted sm:text-base">
            Места разбирают быстро — схема зала обновляется в реальном
            времени.
          </p>
        </div>
        <Link
          href="/afisha"
          className="hidden shrink-0 rounded-full border border-border-strong px-5 py-2.5 text-sm font-medium text-fg hover:border-accent-2 hover:text-accent-2 sm:inline-block"
        >
          Афиша концертов
        </Link>
      </Reveal>

      <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {upcoming.map((event, i) => (
          <Reveal key={event.slug} delay={i * 0.1}>
            <EventCard {...event} />
          </Reveal>
        ))}
      </div>

      <Link
        href="/afisha"
        className="mt-8 block rounded-full border border-border-strong px-5 py-3 text-center text-sm font-medium text-fg hover:border-accent-2 hover:text-accent-2 sm:hidden"
      >
        Афиша концертов
      </Link>
    </section>
  );
}
