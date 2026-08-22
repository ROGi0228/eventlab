import type { Metadata } from "next";
import { AfishaGrid } from "@/components/AfishaGrid";
import { PastEventCard } from "@/components/PastEventCard";
import { Reveal } from "@/components/Reveal";
import { fetchEvents, toPastEventCardProps } from "@/lib/api";

export const metadata: Metadata = {
  title: "Афиша — EventLab",
  description:
    "Все стендап-концерты, музыкальные вечера и тренинги EventLab в одном списке.",
};

export default async function AfishaPage() {
  const [upcoming, past] = await Promise.all([
    fetchEvents({ status: "upcoming" }),
    fetchEvents({ status: "past" }),
  ]);

  return (
    <main className="flex-1">
      <section className="mx-auto max-w-7xl px-5 py-14 sm:px-8 sm:py-20">
        <h1 className="font-display text-3xl font-bold text-fg sm:text-4xl">
          Афиша
        </h1>
        <p className="mt-3 max-w-md text-sm text-fg-muted sm:text-base">
          Все ближайшие мероприятия — выбирайте формат и бронируйте место.
        </p>

        <div className="mt-10">
          <AfishaGrid events={upcoming} />
        </div>
      </section>

      <section className="bg-bg-elevated/40">
        <div className="mx-auto max-w-7xl px-5 py-14 sm:px-8 sm:py-20">
          <Reveal as="h2" className="font-display text-2xl font-bold text-fg sm:text-3xl">
            Прошедшие мероприятия
          </Reveal>
          <p className="mt-2 max-w-md text-sm text-fg-muted sm:text-base">
            Часть вечеров, которые EventLab уже провёл в Корее.
          </p>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {past.map((event, i) => (
              <Reveal key={event.slug} delay={(i % 3) * 0.08} y={20}>
                <PastEventCard {...toPastEventCardProps(event)} />
              </Reveal>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
