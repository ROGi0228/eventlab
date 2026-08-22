"use client";

import { useRef } from "react";
import { usePathname } from "next/navigation";
import { useGSAP } from "@gsap/react";
import { gsap, ScrollTrigger, ScrollSmoother, prefersReducedMotion } from "@/lib/gsap";

function bindScrollReveals(root: HTMLElement) {
  const ctx = gsap.context(() => {
    const heroCopy = root.querySelector<HTMLElement>("[data-hero-copy]");
    if (heroCopy) {
      gsap.to(heroCopy, {
        opacity: 0,
        y: -56,
        ease: "none",
        scrollTrigger: {
          trigger: heroCopy.closest("section") ?? heroCopy,
          start: "top top",
          end: "60% top",
          scrub: 0.5,
        },
      });
    }

    gsap.utils.toArray<HTMLElement>("[data-reveal]", root).forEach((el) => {
      const y = Number(el.dataset.revealY) || 32;
      gsap.fromTo(
        el,
        { opacity: 0, y },
        {
          opacity: 1,
          y: 0,
          ease: "none",
          immediateRender: true,
          scrollTrigger: {
            trigger: el,
            start: "top 92%",
            end: "top 58%",
            scrub: 0.7,
          },
        }
      );
    });
  }, root);

  return ctx;
}

export function SmoothScroll({ children }: { children: React.ReactNode }) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const pathname = usePathname();

  useGSAP(() => {
    if (prefersReducedMotion()) return;

    const smoother = ScrollSmoother.create({
      wrapper: wrapperRef.current!,
      content: contentRef.current!,
      smooth: 1.1,
      smoothTouch: 0,
      wholePixels: true,
      effects: true,
      normalizeScroll: ScrollTrigger.isTouch === 1,
      ignoreMobileResize: true,
    });

    const onClick = (e: MouseEvent) => {
      const link = (e.target as HTMLElement)?.closest?.(
        'a[href*="#"]'
      ) as HTMLAnchorElement | null;
      if (!link || link.classList.contains("skip-link")) return;

      let url: URL;
      try {
        url = new URL(link.href);
      } catch {
        return;
      }
      if (url.pathname !== window.location.pathname || !url.hash) return;

      const target = document.querySelector(url.hash);
      if (!target) return;

      e.preventDefault();
      const headerOffset = window.innerWidth >= 640 ? 80 : 64;
      smoother.scrollTo(
        smoother.offset(target, "top top") - headerOffset,
        true
      );
      window.history.pushState(null, "", url.hash);
    };

    document.addEventListener("click", onClick);

    return () => {
      document.removeEventListener("click", onClick);
      smoother.kill();
    };
  }, []);

  useGSAP(
    () => {
      const root = contentRef.current;
      if (!root || prefersReducedMotion()) return;

      ScrollSmoother.get()?.effects(
        root.querySelectorAll("[data-speed]")
      );

      const ctx = bindScrollReveals(root);
      const id = requestAnimationFrame(() => ScrollTrigger.refresh());

      return () => {
        cancelAnimationFrame(id);
        ctx.revert();
      };
    },
    { dependencies: [pathname] }
  );

  return (
    <div id="smooth-wrapper" ref={wrapperRef}>
      <div id="smooth-content" ref={contentRef} className="flex min-h-svh flex-col">
        {children}
      </div>
    </div>
  );
}
