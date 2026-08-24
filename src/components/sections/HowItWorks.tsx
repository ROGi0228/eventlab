import { Sparkle } from "../Sparkle";
import { Reveal } from "../Reveal";

const STEPS = [
  {
    n: "01",
    title: "Выбор места",
    text: "На интерактивной схеме зала — смотрите свободные места и выбирайте подходящее.",
  },
  {
    n: "02",
    title: "Бронирование в Telegram",
    text: "Отправляете готовое сообщение с выбранными местами и получаете информацию об оплате.",
  },
  {
    n: "03",
    title: "QR на входе",
    text: "После оплаты вам приходит билет с QR-кодом — сохраните его и покажите на входе.",
  },
];

export function HowItWorks() {
  return (
    <section
      id="how-it-works"
      className="bg-bg-elevated/40"
    >
      <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-24">
        <Reveal as="h2" className="font-display text-2xl font-bold text-fg sm:text-3xl">
          Как проходит бронирование
        </Reveal>

        <div className="mt-10 grid gap-10 sm:mt-14 sm:grid-cols-3 sm:gap-8">
          {STEPS.map((step, i) => (
            <Reveal key={step.n} delay={i * 0.12}>
              <span
                aria-hidden="true"
                className="step-num-outline font-rounded text-5xl font-bold leading-none sm:text-6xl"
              >
                {step.n}
              </span>
              <div className="mt-3 flex items-center gap-2">
                <Sparkle className="size-3.5 text-accent-2" />
                <h3 className="font-display text-base font-semibold text-fg">
                  {step.title}
                </h3>
              </div>
              <p className="mt-2 text-sm leading-relaxed text-fg-muted">
                {step.text}
              </p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
