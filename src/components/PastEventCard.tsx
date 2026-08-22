import Image from "next/image";

type PastEventCardProps = {
  title: string;
  dateLabel: string;
  venue: string;
  posterSrc: string;
};

export function PastEventCard({ title, dateLabel, venue, posterSrc }: PastEventCardProps) {
  return (
    <div className="group overflow-hidden rounded-2xl border border-border bg-bg-elevated transition-[transform,box-shadow,border-color] duration-300 ease-out hover:-translate-y-1.5 hover:border-border-strong hover:shadow-2xl hover:shadow-black/40">
      <div className="relative aspect-[4/5] overflow-hidden">
        <Image
          src={posterSrc}
          alt={`Афиша: ${title}`}
          fill
          sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
          className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
        />
        <span className="absolute right-3 top-3 rounded-full bg-black/60 px-3 py-1 text-xs font-semibold text-fg backdrop-blur">
          Мероприятие завершено
        </span>
      </div>
      <div className="p-5">
        <p className="text-xs font-semibold uppercase tracking-wide text-fg-faint">
          {dateLabel}
        </p>
        <h3 className="mt-2 font-display text-base font-semibold leading-snug text-fg">
          {title}
        </h3>
        <p className="mt-1.5 text-sm text-fg-muted">{venue}</p>
      </div>
    </div>
  );
}
