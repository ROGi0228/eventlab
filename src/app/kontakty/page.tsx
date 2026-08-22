import type { Metadata } from "next";
import { Sparkle } from "@/components/Sparkle";

export const metadata: Metadata = {
  title: "Контакты — EventLab",
  description:
    "Свяжитесь с EventLab по вопросам брони, площадок и партнёрства — Telegram и почта.",
};

const CHANNELS = [
  {
    title: "Бронирование и билеты",
    text: "Вопросы по местам, оплате и переносу брони — быстрее всего решаются в Telegram.",
    value: "@eventlab_seoul",
    href: "https://t.me/eventlab_seoul",
  },
  {
    title: "Площадки и партнёрство",
    text: "Если у вас зал, бар или студия и вы хотите принять наше мероприятие — пишите на почту.",
    value: "partners@eventlab.kr",
    href: "mailto:partners@eventlab.kr",
  },
  {
    title: "Комикам и музыкантам",
    text: "Хотите выступить или предложить своё событие в афишу EventLab — расскажите нам о себе.",
    value: "stage@eventlab.kr",
    href: "mailto:stage@eventlab.kr",
  },
];

export default function ContactsPage() {
  return (
    <main className="flex-1">
        <section className="mx-auto max-w-7xl px-5 py-14 sm:px-8 sm:py-20">
          <Sparkle className="mb-5 size-5 text-accent" />
          <h1 className="max-w-xl font-display text-3xl font-bold leading-tight text-fg sm:text-5xl">
            Контакты
          </h1>
          <p className="mt-4 max-w-md text-sm text-fg-muted sm:text-base">
            Работаем в Сеуле, отвечаем на русском и английском — обычно в
            течение дня.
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
                  className="mt-4 inline-block text-sm font-semibold text-accent hover:text-accent-hover"
                >
                  {channel.value}
                </a>
              </div>
            ))}
          </div>

          <div className="mt-12 max-w-md border-t border-border pt-8 sm:mt-16">
            <h3 className="text-xs font-semibold uppercase tracking-wide text-fg-faint">
              География
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-fg-muted">
              Площадки EventLab — в Итэвоне, Хондэ, Каннаме и Йонсане. Точный
              адрес каждого мероприятия указан на его странице в афише.
            </p>
          </div>
        </section>
    </main>
  );
}
