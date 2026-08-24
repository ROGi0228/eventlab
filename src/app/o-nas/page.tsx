import type { Metadata } from "next";
import { CtaBanner } from "@/components/sections/CtaBanner";
import { Reveal } from "@/components/Reveal";

export const metadata: Metadata = {
  title: "О нас — EventLab",
  description:
    "EventLab — команда, которая организует стендап-концерты, музыкальные вечера и тренинги в Сеуле.",
};

const STATS = [
  { value: "60+", label: "мероприятий проведено" },
  { value: "12", label: "площадок-партнёров" },
  { value: "3", label: "формата: стендап, концерты, тренинги" },
];

const VALUES = [
  {
    n: "01",
    title: "Начинали с открытых микрофонов",
    text: "Первые вечера EventLab прошли в маленьком баре в Итэвоне на 40 человек — сцена была картонной коробкой, а звук выкручивали с ноутбука. С тех пор формат вырос, а любовь к живым, неотрепетированным вечерам осталась прежней.",
  },
  {
    n: "02",
    title: "Сами выбираем площадки",
    text: "Прежде чем поставить зал в афишу, кто-то из команды приезжает туда лично — проверить звук, обзор сцены и то, удобно ли зрителям в разных рядах. Если сомневаемся — не берём площадку в работу.",
  },
  {
    n: "03",
    title: "Отвечаем сами, без ботов",
    text: "Бронирование подтверждает и билет присылает живой человек из команды — если у вас вопрос по местам или переносу, в Telegram отвечаем мы, а не автоответчик.",
  },
];

export default function AboutPage() {
  return (
    <main className="flex-1">
        <section className="mx-auto max-w-7xl px-5 py-14 sm:px-8 sm:py-20">
          <h1 className="max-w-2xl font-display text-3xl font-bold leading-tight text-fg sm:text-5xl">
            Мы делаем вечера, на которые хочется прийти второй раз
          </h1>
          <p className="mt-5 max-w-xl text-base leading-relaxed text-fg-muted sm:text-lg">
            EventLab — небольшая команда в Сеуле, которая организует
            русскоязычные стендап-шоу, концерты и музыкальные тренинги.
            Начинали с открытого микрофона для своих — выросли в афишу,
            которую ждут каждую неделю.
          </p>

          <div className="mt-12 grid max-w-2xl grid-cols-1 gap-6 border-t border-border pt-8 sm:mt-16 sm:grid-cols-3">
            {STATS.map((stat) => (
              <div key={stat.label}>
                <p className="font-display text-2xl font-bold text-accent sm:text-4xl">
                  {stat.value}
                </p>
                <p className="mt-1 text-xs text-fg-muted sm:text-sm">
                  {stat.label}
                </p>
              </div>
            ))}
          </div>
        </section>

        <section id="reviews" className="scroll-mt-24 bg-bg-elevated/40">
          <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-24">
            <Reveal as="h2" className="font-display text-2xl font-bold text-fg sm:text-3xl">
              Как мы работаем
            </Reveal>

            <div className="mt-10 divide-y divide-border border-t border-border sm:mt-14">
              {VALUES.map((value, i) => (
                <Reveal
                  key={value.n}
                  delay={i * 0.1}
                  className="flex flex-col gap-2 py-6 sm:flex-row sm:items-baseline sm:gap-8 sm:py-8"
                >
                  <span className="font-display text-2xl font-bold text-accent sm:w-16 sm:shrink-0">
                    {value.n}
                  </span>
                  <div>
                    <h3 className="font-display text-lg font-semibold text-fg sm:text-xl">
                      {value.title}
                    </h3>
                    <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-fg-muted sm:text-base">
                      {value.text}
                    </p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        <CtaBanner />
    </main>
  );
}
