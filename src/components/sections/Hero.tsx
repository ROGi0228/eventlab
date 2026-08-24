"use client";

import { useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { useGSAP } from "@gsap/react";
import { gsap } from "@/lib/gsap";
import { Magnetic } from "../Magnetic";

export function Hero() {
  const sectionRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const section = sectionRef.current;
      if (!section) return;

      const bgImg = section.querySelector("[data-hero-bg-img]");
      if (bgImg && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
        gsap.to(bgImg, {
          yPercent: 8,
          ease: "none",
          scrollTrigger: {
            trigger: section,
            start: "top top",
            end: "bottom top",
            scrub: true,
          },
        });
      }
    },
    { scope: sectionRef }
  );

  return (
    <section
      ref={sectionRef}
      className="relative -mt-16 -mb-px flex h-svh min-h-svh flex-col justify-start overflow-hidden bg-bg sm:-mt-20 sm:justify-end"
    >
      <div data-hero-bg="" className="hero-bg-in absolute inset-0">
        <div className="absolute inset-[-18%] h-[136%]" data-hero-bg-img="">
          <Image
            src="/hero-bg.png"
            alt=""
            fill
            priority
            sizes="100vw"
            className="origin-center scale-[1.12] object-cover"
          />
        </div>
        <div className="absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-bg to-transparent sm:h-64" />
        <div className="absolute inset-0 bg-gradient-to-t from-bg via-bg/75 to-bg/40" />
        <div className="absolute inset-0 bg-bg/25" />
      </div>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 -bottom-px z-[1] h-8 bg-gradient-to-t from-bg from-40% to-transparent"
      />
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 -bottom-px z-[1] h-2 bg-bg" />

      <div
        aria-hidden="true"
        className="ticker-text-fade pointer-events-none absolute inset-x-0 bottom-[64px] select-none overflow-hidden sm:bottom-auto sm:top-1/2 sm:-translate-y-[calc(50%+40px)]"
      >
        <div className="flex w-max animate-marquee-text whitespace-nowrap">
          <span className="text-outline shrink-0 pr-8 font-ticker text-[10vw] font-bold uppercase leading-none sm:text-[6vw]">
            SOUTH KOREA • CONCERTS • LIVE • EVENT LAB • SOUTH KOREA • CONCERTS • LIVE • EVENT LAB •
          </span>
          <span className="text-outline shrink-0 pr-8 font-ticker text-[10vw] font-bold uppercase leading-none sm:text-[6vw]">
            SOUTH KOREA • CONCERTS • LIVE • EVENT LAB • SOUTH KOREA • CONCERTS • LIVE • EVENT LAB •
          </span>
        </div>
      </div>

      <div className="relative z-10 mx-auto w-full max-w-7xl px-5 pb-8 pt-[260px] sm:px-8 sm:pb-48 sm:pt-28 lg:pb-52" data-hero-copy="">
        <h1 className="hero-el-in max-w-2xl font-display text-[2.75rem] font-bold uppercase leading-[1.08] tracking-tight text-fg sm:text-6xl lg:text-7xl">
          Концерты, которые нельзя пропустить
        </h1>
        <p
          className="hero-el-in mt-5 max-w-md text-lg leading-relaxed text-fg-muted sm:mt-6"
          style={{ animationDelay: "90ms" }}
        >
          Event Lab — повод выбраться из дома, любимые артисты и новые впечатления.
        </p>

        <div
          className="hero-el-in mt-8 flex flex-wrap items-center gap-x-8 gap-y-4 sm:mt-10"
          style={{ animationDelay: "160ms" }}
        >
          <Magnetic>
            <Link
              href="#events"
              className="inline-block rounded-full bg-accent px-7 py-3.5 text-sm font-bold text-accent-fg hover:bg-accent-hover"
            >
              Актуальные события
            </Link>
          </Magnetic>
        </div>
      </div>
    </section>
  );
}
