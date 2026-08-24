import { Reveal } from "../Reveal";

const REASONS = [
  {
    n: "01",
    title: "Реальные места, а не лотерея",
    text: "Вы выбираете конкретное место на схеме зала и сразу видите его цену — без сюрпризов на входе.",
  },
  {
    n: "02",
    title: "Бронь без посредников",
    text: "Подтверждение и билет приходит напрямую от организатора в Telegram — без перекупщиков и накруток.",
  },
  {
    n: "03",
    title: "Площадки, которые мы проверили сами",
    text: "Работаем только с залами, где хороший звук и видно сцену с любого ряда — сами бываем на каждой площадке.",
  },
];

export function WhyUs() {
  return (
    <section className="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-24">
      <Reveal as="h2" className="font-display text-2xl font-bold text-fg sm:text-3xl">
        Почему EventLab
      </Reveal>

      <div className="mt-10 divide-y divide-border border-t border-border sm:mt-14">
        {REASONS.map((reason, i) => (
          <Reveal
            key={reason.n}
            delay={i * 0.1}
            className="flex flex-col gap-2 py-6 sm:flex-row sm:items-baseline sm:gap-8 sm:py-8"
          >
            <span className="font-display text-2xl font-bold text-accent-2 sm:w-16 sm:shrink-0">
              {reason.n}
            </span>
            <div>
              <h3 className="font-display text-lg font-semibold text-fg sm:text-xl">
                {reason.title}
              </h3>
              <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-fg-muted sm:text-base">
                {reason.text}
              </p>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
