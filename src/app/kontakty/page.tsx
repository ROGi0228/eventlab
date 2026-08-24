import type { Metadata } from "next";
import { Sparkle } from "@/components/Sparkle";
import { TELEGRAM_ORGANIZER_HANDLE } from "@/lib/telegram";

export const metadata: Metadata = {
  title: "Контакты — EventLab",
  description:
    "Свяжитесь с EventLab по вопросам брони, площадок и партнёрства — Telegram и соцсети.",
};

const TICKETS_HREF = `https://t.me/${TELEGRAM_ORGANIZER_HANDLE}`;
const TICKETS_LABEL = `@${TELEGRAM_ORGANIZER_HANDLE}`;

const CHANNELS = [
  {
    title: "Бронирование и билеты",
    text: "На странице концерта нажмите «Выбрать место», отметьте места на схеме — дальше напишите нам в Telegram, там же подтвердим оплату.",
    value: TICKETS_LABEL,
    href: TICKETS_HREF,
  },
  {
    title: "Написать в Telegram",
    text: "Общие вопросы, перенос брони и связь в мессенджере — отвечаем на русском и английском, обычно в течение дня.",
    value: TICKETS_LABEL,
    href: TICKETS_HREF,
  },
  {
    title: "Площадки, партнёры и сцена",
    text: "Зал, бар, студия или своё выступление в афише EventLab — напишите в тот же Telegram, расскажем, как дальше.",
    value: TICKETS_LABEL,
    href: TICKETS_HREF,
  },
];

const SOCIALS = [
  { href: "https://www.instagram.com/event_lab.kor", label: "Instagram", value: "@event_lab.kor" },
  { href: "https://www.facebook.com/share/yyK6dcmoQ2amnCfQ/", label: "Facebook", value: "Event Lab" },
  { href: "https://www.tiktok.com/@event_lab.kor", label: "TikTok", value: "@event_lab.kor" },
];

export default function ContactsPage() {
  return (
    <main className="flex-1">
      <section className="mx-auto max-w-7xl px-5 py-14 sm:px-8 sm:py-20">
        <Sparkle className="mb-5 size-5 text-accent-2" />
        <h1 className="max-w-xl font-display text-3xl font-bold leading-tight text-fg sm:text-5xl">
          Контакты
        </h1>
        <p className="mt-4 max-w-md text-sm text-fg-muted sm:text-base">
          Работаем в Сеуле. Билеты — через схему зала и Telegram, без отдельных
          почтовых ящиков.
        </p>

        <div className="mt-12 grid gap-6 sm:mt-16 sm:grid-cols-3">
          {CHANNELS.map((channel) => (
            <div
              key={channel.title}
              className="rounded-2xl border border-border bg-bg-elevated p-6"
            >
              <h2 className="font-display text-base font-semibold text-fg">
                {channel.title}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-fg-muted">
                {channel.text}
              </p>
              <a
                href={channel.href}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-block text-sm font-semibold text-accent hover:text-accent-hover"
              >
                {channel.value}
              </a>
            </div>
          ))}
        </div>

        <div className="mt-12 max-w-lg border-t border-border pt-8 sm:mt-16">
          <h3 className="text-xs font-semibold uppercase tracking-wide text-fg-faint">
            Соцсети
          </h3>
          <ul className="mt-4 space-y-2">
            {SOCIALS.map((item) => (
              <li key={item.label} className="flex items-baseline gap-3 text-sm">
                <span className="w-24 text-fg-muted">{item.label}</span>
                <a
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium text-fg transition-colors hover:text-accent-2"
                >
                  {item.value}
                </a>
              </li>
            ))}
          </ul>
        </div>

      </section>
    </main>
  );
}
