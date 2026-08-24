import Link from "next/link";
import { Logo } from "./Logo";
import { TELEGRAM_ORGANIZER_URL } from "@/lib/telegram";

const NAV_LINKS = [
  { href: "/afisha", label: "Афиша" },
  { href: "/galereya", label: "Галерея" },
  // { href: "/o-nas", label: "О нас" },
  { href: "/kontakty", label: "Контакты" },
  { href: "/faq", label: "FAQ" },
];

const LEGAL_LINKS = [
  { href: "/oferta", label: "Публичная оферта" },
  { href: "/privacy", label: "Политика конфиденциальности" },
];

const SOCIAL_LINKS = [
  {
    href: "https://www.instagram.com/event_lab.kor",
    label: "Instagram",
    icon: InstagramIcon,
  },
  {
    href: "https://www.facebook.com/share/yyK6dcmoQ2amnCfQ/",
    label: "Facebook",
    icon: FacebookIcon,
  },
  {
    href: "https://www.tiktok.com/@event_lab.kor",
    label: "TikTok",
    icon: TikTokIcon,
  },
  {
    href: TELEGRAM_ORGANIZER_URL,
    label: "Telegram",
    icon: TelegramIcon,
  },
];

function InstagramIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-4" fill="none" aria-hidden="true">
      <rect x="3.5" y="3.5" width="17" height="17" rx="5" stroke="currentColor" strokeWidth="1.6" />
      <circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="1.6" />
      <circle cx="17.2" cy="6.8" r="1" fill="currentColor" />
    </svg>
  );
}

function FacebookIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-4" fill="currentColor" aria-hidden="true">
      <path d="M14.5 8.5V6.8c0-.7.5-1.1 1.2-1.1H17V3.5h-2.1C12.4 3.5 11 5 11 7.2v1.3H9v2.4h2V20.5h3.2v-9.6h2.2l.4-2.4h-2.6Z" />
    </svg>
  );
}

function TikTokIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-4" fill="currentColor" aria-hidden="true">
      <path d="M14.2 3.5h2.3c.2 1.6 1.1 2.9 2.6 3.5v2.4c-1.1 0-2.1-.3-3-1v6.2c0 3.1-2.5 5.4-5.7 5.4S4.7 17.7 4.7 14.6c0-3 2.4-5.3 5.5-5.4v2.5c-1.4.1-2.4 1.2-2.4 2.8 0 1.6 1.3 2.9 2.9 2.9s2.8-1.3 2.8-2.9V3.5Z" />
    </svg>
  );
}

function TelegramIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-4" fill="currentColor" aria-hidden="true">
      <path d="M19.6 5.2 3.9 11.2c-1.1.4-1.1 1.1-.2 1.4l4 1.3 1.5 4.6c.2.6.1.8.7.8.4 0 .6-.2.8-.4l2.2-2.1 4.3 3.2c.8.4 1.4.2 1.6-.8l2.8-12.2c.3-1.1-.2-1.6-1.2-1.2ZM8.8 13.6l8.4-5.3c.4-.3.8-.1.5.2l-6.8 6.2-.3 2.4-1.8-3.5Z" />
    </svg>
  );
}

export function Footer() {
  return (
    <footer className="border-t border-border bg-bg-elevated/40">
      <div className="mx-auto max-w-7xl px-5 py-12 sm:px-8 sm:py-14">
        <div className="relative flex flex-col gap-10 lg:flex-row lg:items-start lg:justify-between">
          <div className="max-w-xs">
            <Logo />
            <p className="mt-4 text-sm leading-relaxed text-fg-muted">
              Event Lab — повод выбраться из дома, любимые артисты и новые впечатления.
            </p>
          </div>

          <nav
            aria-label="Навигация"
            className="flex flex-wrap gap-x-7 gap-y-2 lg:absolute lg:left-1/2 lg:top-1.5 lg:-translate-x-1/2"
          >
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="text-sm text-fg-muted transition-colors hover:text-fg"
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <nav aria-label="Соцсети" className="flex items-center gap-2 lg:justify-end">
            {SOCIAL_LINKS.map((item) => (
              <a
                key={item.label}
                href={item.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={item.label}
                className="flex size-9 items-center justify-center rounded-full border border-border text-fg-muted transition-colors hover:border-accent-2 hover:text-accent-2"
              >
                <item.icon />
              </a>
            ))}
          </nav>
        </div>

        <div className="mt-10 flex flex-col gap-3 border-t border-border pt-5 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-fg-faint">© 2026 EventLab. Все права защищены.</p>
          <nav aria-label="Документы" className="flex flex-wrap gap-x-6 gap-y-2 sm:justify-end">
            {LEGAL_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="text-xs text-fg-muted transition-colors hover:text-fg"
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>
      </div>
    </footer>
  );
}
