"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { Logo } from "./Logo";
import { Magnetic } from "./Magnetic";

const NAV_LINKS = [
  { href: "/afisha", label: "Афиша" },
  { href: "/galereya", label: "Галерея" },
  // { href: "/o-nas", label: "О нас" },
  { href: "/kontakty", label: "Контакты" },
  { href: "/faq", label: "FAQ" },
];

function isActive(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function Header() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname() ?? "";

  // Close the mobile menu on navigation. Setting state during render (rather
  // than in an effect) avoids a flash of the open menu on the new page.
  const [menuPathname, setMenuPathname] = useState(pathname);
  if (pathname !== menuPathname) {
    setMenuPathname(pathname);
    setOpen(false);
  }

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open]);

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-50 border-b border-border bg-bg/85 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 sm:h-20 sm:px-8">
          <Logo className="h-6 sm:h-7" />

          <nav aria-label="Основная" className="hidden items-center gap-8 md:flex">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                aria-current={isActive(pathname, link.href) ? "page" : undefined}
                className={`text-sm transition-colors hover:text-fg ${
                  isActive(pathname, link.href) ? "font-medium text-fg" : "text-fg-muted"
                }`}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <Magnetic className="hidden md:inline-block">
            <Link
              href="/afisha"
              className="inline-block shrink-0 rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-accent-fg hover:bg-accent-hover"
            >
              Смотреть афишу
            </Link>
          </Magnetic>

          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-label={open ? "Закрыть меню" : "Открыть меню"}
            aria-expanded={open}
            aria-controls="mobile-nav"
            className="flex size-11 items-center justify-center rounded-full border border-border text-fg md:hidden"
          >
            {open ? (
              <svg viewBox="0 0 24 24" className="size-4.5" fill="none" stroke="currentColor" strokeWidth={1.8} aria-hidden="true">
                <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" />
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" className="size-4.5" fill="none" stroke="currentColor" strokeWidth={1.8} aria-hidden="true">
                <path d="M4 7h16M4 12h16M4 17h16" strokeLinecap="round" />
              </svg>
            )}
          </button>
        </div>

        {open && (
          <div id="mobile-nav" className="border-t border-border px-5 py-5 md:hidden">
            <nav aria-label="Мобильная" className="flex flex-col gap-1">
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setOpen(false)}
                  aria-current={isActive(pathname, link.href) ? "page" : undefined}
                  className={`rounded-xl px-2 py-3 text-base hover:text-fg ${
                    isActive(pathname, link.href) ? "font-medium text-fg" : "text-fg-muted"
                  }`}
                >
                  {link.label}
                </Link>
              ))}
            </nav>
            <Link
              href="/afisha"
              onClick={() => setOpen(false)}
              className="mt-5 block rounded-full bg-accent px-5 py-3 text-center text-sm font-semibold text-accent-fg"
            >
              Смотреть афишу
            </Link>
          </div>
        )}
      </header>
    </>
  );
}
