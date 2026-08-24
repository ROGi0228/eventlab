import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { EventSeatPicker } from "@/components/EventSeatPicker";
import { FORMAT_HERO, FORMAT_LABELS } from "@/data/events";
import { fetchEventBySlug } from "@/lib/api";
import { formatDateLabel, formatTimeLabel } from "@/lib/date";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const event = await fetchEventBySlug(slug);
  if (!event) return {};
  return {
    title: `${event.title} — EventLab`,
    description: event.description,
  };
}

export default async function EventPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const event = await fetchEventBySlug(slug);
  if (!event) notFound();

  const dateLabel = formatDateLabel(event.event_date);
  const timeLabel = formatTimeLabel(event.event_time);
  const minPrice = event.zones.length
    ? Math.min(...event.zones.map((z) => z.price_krw))
    : null;
  const tagLabel = FORMAT_LABELS[event.format];
  const heroSrc = FORMAT_HERO[event.format] ?? event.image_url;

  return (
    <main className="flex-1">
      <section className="relative -mt-16 flex min-h-[28rem] flex-col justify-end overflow-hidden isolate sm:-mt-20 sm:min-h-[36rem] lg:min-h-[42rem]">
        {heroSrc && (
          <Image
            src={heroSrc}
            alt=""
            fill
            priority
            sizes="100vw"
            className="object-cover"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-bg via-bg/70 to-bg/30" />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 z-[1] h-4 bg-bg"
        />

        <div className="relative mx-auto flex w-full max-w-7xl flex-col items-start px-5 pb-44 pt-24 sm:px-8 sm:pb-52 sm:pt-32 lg:pb-60">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <Link href="/afisha" className="text-sm text-fg-muted hover:text-fg">
              ← Вся афиша
            </Link>
            <span
              className={`rounded-full px-3 py-1 text-xs font-semibold ${
                event.tag_variant === "accent"
                  ? "bg-accent text-accent-fg"
                  : "bg-black/50 text-fg backdrop-blur"
              }`}
            >
              {tagLabel}
            </span>
          </div>

          <h1 className="mt-4 max-w-2xl font-display text-3xl font-bold leading-tight text-fg sm:text-5xl">
            {event.title}
          </h1>

          <p className="mt-4 text-sm text-fg-muted sm:text-base">
            {dateLabel} · {timeLabel} · {event.venue}
          </p>
          {event.address && (
            <p className="mt-1 text-sm text-fg-muted sm:text-base">{event.address}</p>
          )}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-14 sm:px-8 sm:py-20">
        <EventSeatPicker
          minPrice={minPrice}
          eventId={event.id}
          slug={event.slug}
          eventTitle={event.title}
          dateLabel={dateLabel}
          timeLabel={timeLabel}
          zones={event.zones}
          initialSeats={event.seats}
        >
          <div>
            <h2 className="font-display text-xl font-bold text-fg sm:text-2xl">
              О мероприятии
            </h2>
            <p className="mt-4 max-w-2xl text-sm leading-relaxed text-fg-muted sm:text-base">
              {event.description}
            </p>

            <dl className="mt-8 grid max-w-md grid-cols-2 gap-y-4 border-t border-border pt-6 text-sm">
              <dt className="text-fg-faint">Формат</dt>
              <dd className="text-fg">{tagLabel}</dd>
              <dt className="text-fg-faint">Дата</dt>
              <dd className="text-fg">{dateLabel}</dd>
              <dt className="text-fg-faint">Время</dt>
              <dd className="text-fg">{timeLabel}</dd>
              <dt className="text-fg-faint">Площадка</dt>
              <dd className="text-fg">{event.venue}</dd>
              {event.address && (
                <>
                  <dt className="text-fg-faint">Адрес</dt>
                  <dd className="text-fg">{event.address}</dd>
                </>
              )}
            </dl>
          </div>
        </EventSeatPicker>
      </section>
    </main>
  );
}
