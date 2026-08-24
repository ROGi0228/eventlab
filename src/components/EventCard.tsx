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
      className="group block w-full overflow-hidden rounded-2xl border border-border bg-bg-elevated transition-[transform,box-shadow,border-color] duration-300 ease-out hover:-translate-y-1.5 hover:border-border-strong hover:shadow-2xl hover:shadow-black/40 sm:max-w-[280px]"
    >
      <div className="relative h-[32rem] overflow-hidden sm:h-auto">
        <Image
          src={image}
          alt={title}
          width={560}
          height={800}
          sizes="(min-width: 640px) 280px, 100vw"
          className="h-full w-full object-cover object-top sm:h-auto sm:object-contain"
        />
      </div>

      <div className="p-4">
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
              tagVariant === "accent"
                ? "bg-accent text-accent-fg"
                : "bg-bg-elevated-2 text-fg"
            }`}
          >
            {tag}
          </span>
          <p className="text-xs font-semibold uppercase tracking-wide text-accent-2">
            {dateLabel}
          </p>
        </div>
        <h3 className="mt-2 font-display text-base font-semibold leading-snug text-fg">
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
