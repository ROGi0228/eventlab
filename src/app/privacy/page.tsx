import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Политика конфиденциальности — EventLab",
  description: "Как EventLab обрабатывает данные, которые вы оставляете при бронировании.",
};

const SECTIONS = [
  {
    title: "1. Какие данные мы собираем",
    text: "При бронировании места мы получаем имя, контакт в Telegram и выбранные вами места и мероприятие — этого достаточно, чтобы оформить и подтвердить бронь.",
  },
  {
    title: "2. Как мы используем данные",
    text: "Данные используются только для оформления брони, связи по вопросам оплаты и отправки билета. Мы не передаём их третьим лицам и не используем в рекламных рассылках без вашего согласия.",
  },
  {
    title: "3. Хранение",
    text: "Информация о брони хранится в системе EventLab столько, сколько нужно для проведения мероприятия и решения возможных вопросов после него.",
  },
  {
    title: "4. Ваши права",
    text: "Вы можете в любой момент запросить удаление своих данных, написав нам в Telegram — мы удалим информацию, если это не требуется для завершения уже оформленной брони.",
  },
];

export default function PrivacyPage() {
  return (
    <main className="flex-1">
        <section className="mx-auto max-w-3xl px-5 py-14 sm:px-8 sm:py-20">
          <h1 className="font-display text-3xl font-bold text-fg sm:text-4xl">
            Политика конфиденциальности
          </h1>
          <p className="mt-3 text-sm text-fg-muted">
            Как EventLab обращается с вашими данными при бронировании.
          </p>

          <div className="mt-10 space-y-8 border-t border-border pt-8">
            {SECTIONS.map((section) => (
              <div key={section.title}>
                <h2 className="font-display text-base font-semibold text-fg sm:text-lg">
                  {section.title}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-fg-muted sm:text-base">
                  {section.text}
                </p>
              </div>
            ))}
          </div>
        </section>
    </main>
  );
}
