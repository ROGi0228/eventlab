"use client";

import { useRef } from "react";
import { usePathname } from "next/navigation";
import { useGSAP } from "@gsap/react";
import { gsap, ScrollTrigger, prefersReducedMotion } from "@/lib/gsap";

function isTouchDevice() {
  return ScrollTrigger.isTouch === 1;
}

function bindScrollReveals(root: HTMLElement) {
  const touch = isTouchDevice();
  const ctx = gsap.context(() => {
    const heroCopy = root.querySelector<HTMLElement>("[data-hero-copy]");
    if (heroCopy && !touch) {
      gsap.to(heroCopy, {
        opacity: 0,
        ease: "none",
        scrollTrigger: {
          trigger: heroCopy.closest("section") ?? heroCopy,
          start: "top top",
          end: "bottom top",
          scrub: true,
        },
      });
    }

    gsap.utils.toArray<HTMLElement>("[data-reveal]", root).forEach((el) => {
      const y = Number(el.dataset.revealY) || 24;
      gsap.fromTo(
        el,
        { autoAlpha: 0, y: touch ? Math.min(y, 16) : y },
        {
          autoAlpha: 1,
          y: 0,
          duration: 0.55,
          ease: "power2.out",
          immediateRender: true,
          force3D: true,
          scrollTrigger: {
            trigger: el,
            start: "top 88%",
            once: true,
          },
        }
      );
    });
  }, root);

  return ctx;
}

export function SmoothScroll({ children }: { children: React.ReactNode }) {
  const contentRef = useRef<HTMLDivElement>(null);
  const pathname = usePathname();

  useGSAP(() => {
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
      const top = target.getBoundingClientRect().top + window.scrollY - headerOffset;
      window.scrollTo({ top });
      window.history.pushState(null, "", url.hash);
    };

    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  useGSAP(
    () => {
      const root = contentRef.current;
      if (!root || prefersReducedMotion()) return;

      const ctx = bindScrollReveals(root);

      return () => {
        ctx.revert();
      };
    },
    { dependencies: [pathname], scope: contentRef }
  );

  return (
    <div ref={contentRef} className="flex min-h-svh flex-col">
      {children}
    </div>
  );
}
