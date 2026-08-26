import type { Metadata } from "next";
import { Reveal } from "@/components/Reveal";

export const metadata: Metadata = {
  title: "FAQ — EventLab",
  description: "Ответы на частые вопросы о бронировании, оплате и билетах EventLab.",
};

const FAQ: { q: string; a: string | string[] }[] = [
  {
    q: "Есть ли возрастное ограничение?",
    a: "Концерт имеет возрастное ограничение 18+. Люди не достигшие этого возраста, могут присутствовать только в сопровождении совершеннолетних.",
  },
  {
    q: "Во сколько начнется концерт?",
    a: "Начало в 20:00, проход в концертный зал с 19:00.",
  },
  {
    q: "Сколько длится концерт?",
    a: "Концерт продлится около 2 часов.",
  },
  {
    q: "Есть ли у вас политика возвратов и обмена билетов?",
    a: [
      "100% с момента покупки до семи дней до концерта.",
      "90% от шести до пяти дней до концерта.",
      "50% от четырех до трех дней до концерта.",
      "30% от двух до одного дня до концерта.",
      "В день концерта возврат денежных средств невозможен.",
      "В случае отмены (переноса) концерта возврат осуществляется в полном объёме.",
    ],
  },
];

export default function FaqPage() {
  return (
    <main className="flex-1">
        <section className="mx-auto max-w-7xl px-5 py-14 sm:px-8 sm:py-20">
          <h1 className="font-display text-3xl font-bold text-fg sm:text-4xl">
            Частые вопросы
          </h1>
          <p className="mt-3 max-w-md text-sm text-fg-muted sm:text-base">
            Не нашли ответ — пишите нам в Telegram, ответим лично.
          </p>

          <div className="mt-10 max-w-2xl divide-y divide-border border-t border-border sm:mt-14">
            {FAQ.map((item, i) => (
              <Reveal key={item.q} delay={(i % 4) * 0.06} y={16} className="py-6">
                <h2 className="font-display text-base font-semibold text-fg sm:text-lg">
                  {item.q}
                </h2>
                {(Array.isArray(item.a) ? item.a : [item.a]).map((line, j) => (
                  <p
                    key={j}
                    className="mt-2 text-sm leading-relaxed text-fg-muted sm:text-base"
                  >
                    {line}
                  </p>
                ))}
              </Reveal>
            ))}
          </div>
        </section>
    </main>
  );
}
