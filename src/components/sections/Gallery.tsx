import Link from "next/link";
import Image from "next/image";
import { Reveal } from "../Reveal";

const PHOTOS = [
  { src: "/vibe/vibe-4005.jpg", width: 1351, height: 900 },
  { src: "/vibe/vibe-4006.jpg", width: 1358, height: 900 },
  { src: "/vibe/vibe-4009.jpg", width: 1369, height: 900 },
  { src: "/vibe/vibe-4057.jpg", width: 600, height: 900 },
  { src: "/vibe/vibe-4076.jpg", width: 1350, height: 900 },
  { src: "/vibe/vibe-4077.jpg", width: 600, height: 900 },
  { src: "/vibe/vibe-4080.jpg", width: 600, height: 900 },
  { src: "/vibe/vibe-4081.jpg", width: 600, height: 900 },
  { src: "/vibe/vibe-4091.jpg", width: 1360, height: 900 },
  { src: "/vibe/vibe-4096.jpg", width: 1350, height: 900 },
  { src: "/vibe/vibe-4100.jpg", width: 1350, height: 900 },
  { src: "/vibe/vibe-4105.jpg", width: 600, height: 900 },
  { src: "/vibe/vibe-4107.jpg", width: 1350, height: 900 },
  { src: "/vibe/vibe-4113.jpg", width: 1350, height: 900 },
];

export function Gallery() {
  const loop = [...PHOTOS, ...PHOTOS];

  return (
    <section className="py-16 sm:py-24">
      <Reveal className="mx-auto flex max-w-7xl items-end justify-between gap-4 px-5 sm:px-8">
        <div>
          <h2 className="font-display text-2xl font-bold text-fg sm:text-3xl">
            Атмосфера на концертах
          </h2>
          <p className="mt-2 max-w-md text-sm text-fg-muted sm:text-base">
            Атмосфера, ради которой всё это затевалось.
          </p>
        </div>
        <Link
          href="/galereya"
          className="hidden shrink-0 rounded-full border border-border-strong px-5 py-2.5 text-sm font-medium text-fg hover:border-accent-2 hover:text-accent-2 sm:inline-block"
        >
          Вся галерея
        </Link>
      </Reveal>

      <Reveal
        className="marquee-fade mt-8 overflow-hidden sm:mt-10"
        delay={0.15}
        aria-hidden={true}
      >
        <div className="flex w-max gap-4 animate-marquee hover:[animation-play-state:paused] sm:gap-5">
          {loop.map((photo, i) => (
            <div
              key={i}
              className="relative h-56 shrink-0 overflow-hidden rounded-xl border border-border sm:h-72"
            >
              <Image
                src={photo.src}
                alt=""
                width={photo.width}
                height={photo.height}
                sizes="(min-width: 640px) 420px, 260px"
                className="h-full w-auto object-cover"
              />
            </div>
          ))}
        </div>
      </Reveal>

      <div className="mx-auto mt-6 max-w-7xl px-5 sm:hidden sm:px-8">
        <Link
          href="/galereya"
          className="block rounded-full border border-border-strong px-5 py-3 text-center text-sm font-medium text-fg hover:border-accent-2 hover:text-accent-2"
        >
          Вся галерея
        </Link>
      </div>
    </section>
  );
}
