"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Logo } from "@/components/Logo";
import { clearAdminToken } from "@/lib/adminAuth";

const NAV = [
  { href: "/admin/events", label: "Мероприятия", icon: IconEvents },
  { href: "/admin/bookings", label: "Брони", icon: IconBookings },
  { href: "/admin/scanner", label: "Сканер", icon: IconScanner },
];

function navActive(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();

  function logout() {
    clearAdminToken();
    router.push("/admin/login");
  }

  return (
    <div className="flex min-h-svh flex-col">
      <a href="#admin-content" className="skip-link print:hidden">
        К содержимому
      </a>
      <header className="print:hidden sticky top-0 z-40 border-b border-border bg-bg/90 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-4 px-4 sm:h-16 sm:px-8">
          <Logo className="h-5 sm:h-6" />
          <nav aria-label="Админка" className="hidden flex-1 items-center gap-6 md:flex">
            {NAV.map((item) => {
              const active = navActive(pathname, item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={`py-2 text-sm ${
                    active ? "font-semibold text-fg" : "text-fg-muted hover:text-fg"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
          <button
            type="button"
            onClick={logout}
            className="rounded-full border border-border-strong px-3 py-1.5 text-xs font-medium text-fg-muted hover:text-fg sm:px-4 sm:py-2"
          >
            Выйти
          </button>
        </div>
      </header>
      <main id="admin-content" tabIndex={-1} className="flex-1 outline-none">
        <div className="mx-auto max-w-7xl px-4 py-6 pb-24 sm:px-8 sm:py-10 md:pb-10">{children}</div>
      </main>
      <nav
        aria-label="Админка"
        className="print:hidden fixed inset-x-0 bottom-0 z-40 border-t border-border bg-bg/95 backdrop-blur-md md:hidden"
        style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
      >
        <div className="grid grid-cols-3">
          {NAV.map((item) => {
            const active = navActive(pathname, item.href);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`flex min-h-14 flex-col items-center justify-center gap-1 text-[11px] ${
                  active ? "font-semibold text-accent" : "text-fg-muted"
                }`}
              >
                <Icon />
                {item.label}
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}

function IconEvents() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="size-5" aria-hidden>
      <rect x="3.5" y="5" width="17" height="15" rx="2" />
      <path d="M3.5 10h17M8 3v4M16 3v4" />
    </svg>
  );
}

function IconBookings() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="size-5" aria-hidden>
      <path d="M6 4.5h10.5A2.5 2.5 0 0 1 19 7v13.5H8A2.5 2.5 0 0 1 5.5 18V7" />
      <path d="M5.5 7A2.5 2.5 0 0 1 8 4.5" />
      <path d="M9 10h6M9 14h4" />
    </svg>
  );
}

function IconScanner() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="size-5" aria-hidden>
      <path d="M7 4.5H5.5A1.5 1.5 0 0 0 4 6v1.5M17 4.5h1.5A1.5 1.5 0 0 1 20 6v1.5M4 16.5V18a1.5 1.5 0 0 0 1.5 1.5H7M20 16.5V18a1.5 1.5 0 0 1-1.5 1.5H17" />
      <path d="M4 12h16" />
    </svg>
  );
}
