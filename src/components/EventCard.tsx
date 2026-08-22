import Image from "next/image";
import Link from "next/link";

type EventCardProps = {
  slug: string;
  tag: string;
  image: string;
  tagVariant?: "dark" | "accent";
  dateLabel: string;
  title: string;
  venue: string;
  price: string;
};

export function EventCard({
  slug,
  tag,
  image,
  tagVariant = "dark",
  dateLabel,
  title,
  venue,
  price,
}: EventCardProps) {
  return (
    <Link
      href={`/afisha/${slug}`}
      className="group block overflow-hidden rounded-2xl border border-border bg-bg-elevated transition-[transform,box-shadow,border-color] duration-300 ease-out hover:-translate-y-1.5 hover:border-border-strong hover:shadow-2xl hover:shadow-black/40"
    >
      <div className="relative aspect-[4/3] overflow-hidden">
        <Image
          src={image}
          alt={title}
          fill
          sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
          className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-transparent to-transparent" />
        <span
          className={`absolute left-4 top-4 rounded-full px-3 py-1 text-xs font-semibold ${
            tagVariant === "accent"
              ? "bg-accent text-accent-fg"
              : "bg-black/50 text-fg backdrop-blur"
          }`}
        >
          {tag}
        </span>
      </div>

      <div className="p-5">
        <p className="text-xs font-semibold uppercase tracking-wide text-accent">
          {dateLabel}
        </p>
        <h3 className="mt-2 font-display text-lg font-semibold leading-snug text-fg">
          {title}
        </h3>
        <p className="mt-1.5 text-sm text-fg-muted">{venue}</p>
        <p className="mt-4 text-sm text-fg-faint">
          от <span className="font-semibold text-fg">{price}</span>
        </p>
      </div>
    </Link>
  );
}
