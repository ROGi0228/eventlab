import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Публичная оферта — EventLab",
  description: "Условия бронирования и посещения мероприятий EventLab.",
};

const SECTIONS = [
  {
    title: "1. Общие положения",
    text: "Настоящая оферта определяет условия бронирования мест на мероприятия, организуемые EventLab. Оформляя бронь через сайт, вы подтверждаете согласие с изложенными ниже условиями.",
  },
  {
    title: "2. Бронирование",
    text: "Выбор мест на схеме зала и отправка сообщения в Telegram означают предварительную бронь. Место закрепляется за вами до подтверждения оплаты администратором; неоплаченная бронь может быть отменена вручную.",
  },
  {
    title: "3. Оплата",
    text: "Способ и порядок оплаты согласовываются индивидуально в переписке с организатором в Telegram. Бронь считается подтверждённой с момента, когда администратор отмечает её оплаченной в системе.",
  },
  {
    title: "4. Билет и вход",
    text: "После подтверждения оплаты покупателю направляется билет с уникальным QR-кодом. Билет предъявляется на входе в электронном виде; один QR-код действителен для одного прохода.",
  },
  {
    title: "5. Отмена и возврат",
    text: "Отмена подтверждённой брони по инициативе покупателя возможна не позднее чем за 24 часа до начала мероприятия — по договорённости в Telegram. В случае отмены мероприятия организатором уплаченная сумма возвращается в полном объёме.",
  },
  {
    title: "6. Изменения программы",
    text: "Организатор оставляет за собой право заменить артиста, перенести время начала или сменить площадку в пределах того же города, уведомив покупателей заранее.",
  },
];

export default function OfertaPage() {
  return (
    <main className="flex-1">
        <section className="mx-auto max-w-3xl px-5 py-14 sm:px-8 sm:py-20">
          <h1 className="font-display text-3xl font-bold text-fg sm:text-4xl">
            Публичная оферта
          </h1>
          <p className="mt-3 text-sm text-fg-muted">
            Действует для всех броней, оформленных через сайт EventLab.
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
