"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Logo } from "@/components/Logo";
import { clearAdminToken } from "@/lib/adminAuth";

const NAV = [
  { href: "/admin", label: "Обзор" },
  { href: "/admin/events", label: "Мероприятия" },
  { href: "/admin/bookings", label: "Брони" },
  { href: "/admin/scanner", label: "Сканер" },
];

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
      <header className="print:hidden border-b border-border">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-6 px-5 py-4 sm:px-8">
          <Logo className="h-6" />
          <nav aria-label="Админка" className="print:hidden flex flex-1 items-center gap-6 overflow-x-auto">
            {NAV.map((item) => {
              const active =
                item.href === "/admin"
                  ? pathname === "/admin"
                  : pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={`shrink-0 py-2 text-sm ${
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
            className="shrink-0 rounded-full border border-border-strong px-4 py-2 text-xs font-medium text-fg-muted hover:text-fg"
          >
            Выйти
          </button>
        </div>
      </header>
      <main id="admin-content" tabIndex={-1} className="flex-1 outline-none">
        <div className="mx-auto max-w-7xl px-5 py-10 sm:px-8">{children}</div>
      </main>
    </div>
  );
}
