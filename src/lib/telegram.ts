export const TELEGRAM_ORGANIZER_HANDLE = "eventlabkor";
export const TELEGRAM_ORGANIZER_URL = `https://t.me/${TELEGRAM_ORGANIZER_HANDLE}`;

export function buildTelegramBookingUrl({
  eventTitle,
  dateLabel,
  timeLabel,
  seatLabels,
  totalPriceKrw,
}: {
  eventTitle: string;
  dateLabel: string;
  timeLabel: string;
  seatLabels: string[];
  totalPriceKrw: number;
}): string {
  const lines = [
    "Здравствуйте!",
    `Хочу забронировать места на «${eventTitle}» (${dateLabel}, ${timeLabel}).`,
    `Места: ${seatLabels.join(", ")}`,
    `Итого: ${totalPriceKrw.toLocaleString("ru-RU")} ₩`,
  ];
  const text = encodeURIComponent(lines.join("\n"));
  return `https://t.me/${TELEGRAM_ORGANIZER_HANDLE}?text=${text}`;
}
