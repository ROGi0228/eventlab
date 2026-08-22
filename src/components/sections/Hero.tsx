"use client";

import { useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { useGSAP } from "@gsap/react";
import { gsap, SplitText, prefersReducedMotion } from "@/lib/gsap";
import { Magnetic } from "../Magnetic";

export function Hero() {
  const sectionRef = useRef<HTMLElement>(null);
  const bgRef = useRef<HTMLDivElement>(null);
  const h1Ref = useRef<HTMLHeadingElement>(null);
  const pRef = useRef<HTMLParagraphElement>(null);
  const ctaRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;

      const split = new SplitText(h1Ref.current, {
        type: "lines",
        mask: "lines",
        linesClass: "split-line",
      });

      gsap.set([pRef.current, ctaRef.current], { opacity: 0, y: 16 });
      gsap.set(bgRef.current, { opacity: 0 });
      gsap.set(split.lines, { yPercent: 110 });

      const tl = gsap.timeline({ defaults: { ease: "power3.out" } });

      tl.to(bgRef.current, { opacity: 1, duration: 1, ease: "power2.out" })
        .to(
          split.lines,
          { yPercent: 0, duration: 0.9, stagger: 0.08, ease: "power4.out" },
          0.15
        )
        .to(pRef.current, { opacity: 1, y: 0, duration: 0.7 }, "-=0.5")
        .to(ctaRef.current, { opacity: 1, y: 0, duration: 0.7 }, "-=0.5")
        .add(() => {
          split.revert();
          gsap.set([pRef.current, ctaRef.current], { clearProps: "transform" });
        });

      return () => {
        tl.kill();
        split.revert();
      };
    },
    { scope: sectionRef }
  );

  return (
    <section
      ref={sectionRef}
      className="relative -mt-16 flex min-h-svh flex-col justify-end overflow-hidden sm:-mt-20"
    >
      <div ref={bgRef} className="absolute inset-0">
        <div className="absolute inset-[-12%] h-[124%]" data-speed="0.72">
          <Image
            src="/hero-bg.png"
            alt=""
            fill
            priority
            sizes="100vw"
            className="origin-bottom scale-[1.15] object-cover"
          />
        </div>
        <div className="absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-bg to-transparent sm:h-64" />
        <div className="absolute inset-0 bg-gradient-to-t from-bg via-bg/75 to-bg/40" />
        <div className="absolute inset-0 bg-bg/25" />
      </div>

      <div
        aria-hidden="true"
        className="ticker-text-fade pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 select-none overflow-hidden"
      >
        <div className="flex w-max animate-marquee-text whitespace-nowrap">
          <span className="text-outline shrink-0 pr-8 font-ticker text-[10vw] font-bold uppercase leading-none sm:text-[6vw]">
            Стендап · Концерты · Тренинги · Стендап · Концерты · Тренинги ·
          </span>
          <span className="text-outline shrink-0 pr-8 font-ticker text-[10vw] font-bold uppercase leading-none sm:text-[6vw]">
            Стендап · Концерты · Тренинги · Стендап · Концерты · Тренинги ·
          </span>
        </div>
      </div>

      <div className="relative z-10 mx-auto w-full max-w-7xl px-5 pb-16 pt-24 sm:px-8 sm:pb-20 sm:pt-28 lg:pb-24" data-hero-copy="">
        <h1
          ref={h1Ref}
          className="max-w-2xl font-display text-4xl font-bold leading-[1.08] tracking-tight text-fg sm:text-6xl lg:text-7xl"
        >
          События, на которые стоит выбраться
        </h1>
        <p
          ref={pRef}
          className="mt-5 max-w-md text-base leading-relaxed text-fg-muted sm:mt-6 sm:text-lg"
        >
          EventLab организует стендап-шоу, концерты и музыкальные тренинги.
          Выбирайте место на схеме зала и бронируйте за минуту.
        </p>

        <div
          ref={ctaRef}
          className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-4 sm:mt-10"
        >
          <Magnetic>
            <Link
              href="/afisha"
              className="inline-block rounded-full bg-accent px-7 py-3.5 text-sm font-semibold text-accent-fg hover:bg-accent-hover"
            >
              Смотреть афишу
            </Link>
          </Magnetic>
          <Link
            href="#how-it-works"
            className="text-sm font-medium text-fg-muted underline decoration-border-strong underline-offset-4 hover:text-fg"
          >
            Как проходит бронирование
          </Link>
        </div>
      </div>
    </section>
  );
}
