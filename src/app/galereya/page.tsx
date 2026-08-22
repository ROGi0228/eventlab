import type { Metadata } from "next";
import Image from "next/image";
import { Reveal } from "@/components/Reveal";

export const metadata: Metadata = {
  title: "Галерея — EventLab",
  description: "Кадры со стендап-концертов, музыкальных вечеров и тренингов EventLab.",
};

const PHOTOS = [
  { src: "/vibe/vibe-4005.jpg", width: 1351, height: 900 },
  { src: "/vibe/vibe-4006.jpg", width: 1358, height: 900 },
  { src: "/vibe/vibe-4007.jpg", width: 1396, height: 900 },
  { src: "/vibe/vibe-4008.jpg", width: 1369, height: 900 },
  { src: "/vibe/vibe-4009.jpg", width: 1369, height: 900 },
  { src: "/vibe/vibe-4036.jpg", width: 1367, height: 900 },
  { src: "/vibe/vibe-4037.jpg", width: 1372, height: 900 },
  { src: "/vibe/vibe-4057.jpg", width: 600, height: 900 },
  { src: "/vibe/vibe-4073.jpg", width: 600, height: 900 },
  { src: "/vibe/vibe-4075.jpg", width: 600, height: 900 },
  { src: "/vibe/vibe-4076.jpg", width: 1350, height: 900 },
  { src: "/vibe/vibe-4077.jpg", width: 600, height: 900 },
  { src: "/vibe/vibe-4078.jpg", width: 600, height: 900 },
  { src: "/vibe/vibe-4079.jpg", width: 600, height: 900 },
  { src: "/vibe/vibe-4080.jpg", width: 600, height: 900 },
  { src: "/vibe/vibe-4081.jpg", width: 600, height: 900 },
  { src: "/vibe/vibe-4085.jpg", width: 1350, height: 900 },
  { src: "/vibe/vibe-4087.jpg", width: 1350, height: 900 },
  { src: "/vibe/vibe-4089.jpg", width: 600, height: 900 },
  { src: "/vibe/vibe-4090.jpg", width: 514, height: 900 },
  { src: "/vibe/vibe-4091.jpg", width: 1360, height: 900 },
  { src: "/vibe/vibe-4095.jpg", width: 1350, height: 900 },
  { src: "/vibe/vibe-4096.jpg", width: 1350, height: 900 },
  { src: "/vibe/vibe-4099.jpg", width: 600, height: 900 },
  { src: "/vibe/vibe-4100.jpg", width: 1350, height: 900 },
  { src: "/vibe/vibe-4105.jpg", width: 600, height: 900 },
  { src: "/vibe/vibe-4107.jpg", width: 1350, height: 900 },
  { src: "/vibe/vibe-4112.jpg", width: 1350, height: 900 },
  { src: "/vibe/vibe-4113.jpg", width: 1350, height: 900 },
];

export default function GalereyaPage() {
  return (
    <main className="flex-1">
        <section className="mx-auto max-w-7xl px-5 py-14 sm:px-8 sm:py-20">
          <h1 className="max-w-xl font-display text-3xl font-bold leading-tight text-fg sm:text-5xl">
            Галерея
          </h1>
          <p className="mt-4 max-w-md text-sm leading-relaxed text-fg-muted sm:text-base">
            Стендап, концерты и тренинги EventLab в Корее — кадры со сцены,
            из зала и из-за кулис.
          </p>
        </section>

        <section className="mx-auto max-w-7xl px-5 pb-20 sm:px-8 sm:pb-28">
          <div className="columns-2 gap-4 sm:columns-3 sm:gap-5 lg:columns-4">
            {PHOTOS.map((photo, i) => (
              <Reveal
                key={photo.src}
                delay={(i % 4) * 0.06}
                y={16}
                className="group mb-4 block break-inside-avoid overflow-hidden rounded-xl border border-border sm:mb-5"
              >
                <Image
                  src={photo.src}
                  alt="Кадр с мероприятия EventLab"
                  width={photo.width}
                  height={photo.height}
                  sizes="(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw"
                  className="w-full transition-opacity group-hover:opacity-90"
                />
              </Reveal>
            ))}
          </div>
        </section>
    </main>
  );
}
