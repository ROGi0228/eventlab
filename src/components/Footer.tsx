import Link from "next/link";
import { Logo } from "./Logo";

const COLUMNS = [
  {
    title: "Мероприятия",
    links: [
      { href: "/afisha", label: "Афиша" },
      { href: "/afisha?format=standup", label: "Стендап" },
      { href: "/afisha?format=concert", label: "Концерты" },
      { href: "/afisha?format=training", label: "Тренинги" },
      { href: "/galereya", label: "Галерея" },
    ],
  },
  {
    title: "Контакты",
    links: [
      { href: "/o-nas", label: "О нас" },
      { href: "/o-nas#reviews", label: "Отзывы" },
      { href: "/faq", label: "FAQ" },
      { href: "/kontakty", label: "Контакты" },
    ],
  },
  {
    title: "Документы",
    links: [
      { href: "/oferta", label: "Публичная оферта" },
      { href: "/privacy", label: "Политика конфиденциальности" },
    ],
  },
];

export function Footer() {
  return (
    <footer className="bg-bg-elevated/40">
      <div className="mx-auto max-w-7xl px-5 py-14 sm:px-8 sm:py-16">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.3fr_1fr_1fr_1fr]">
          <div>
            <Logo />
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-fg-muted">
              Организуем стендап-концерты, музыкальные вечера и тренинги.
              Билеты — онлайн, вопросы — в Telegram.
            </p>
          </div>

          {COLUMNS.map((col) => (
            <nav key={col.title} aria-label={col.title}>
              <p className="text-xs font-semibold uppercase tracking-wide text-fg-faint">
                {col.title}
              </p>
              <ul className="mt-4 flex flex-col gap-3">
                {col.links.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="text-sm text-fg-muted hover:text-fg"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        <div className="mt-12 flex flex-col-reverse items-start justify-between gap-4 border-t border-border pt-6 sm:flex-row sm:items-center">
          <p className="text-xs text-fg-faint">
            © 2026 EventLab. Все права защищены.
          </p>
          <p className="text-xs text-fg-faint">
            Сделано с любовью к живым событиям
          </p>
        </div>
      </div>
    </footer>
  );
}
