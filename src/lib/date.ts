const WEEKDAYS = ["Вс", "Пн", "Вт", "Ср", "Чт", "Пт", "Сб"];
const MONTHS_GENITIVE = [
  "января",
  "февраля",
  "марта",
  "апреля",
  "мая",
  "июня",
  "июля",
  "августа",
  "сентября",
  "октября",
  "ноября",
  "декабря",
];

/** "2026-09-05" (or a full ISO datetime) -> "Сб, 5 сентября" */
export function formatDateLabel(isoDate: string): string {
  const datePart = isoDate.slice(0, 10);
  const date = new Date(`${datePart}T00:00:00`);
  const weekday = WEEKDAYS[date.getDay()];
  const day = date.getDate();
  const month = MONTHS_GENITIVE[date.getMonth()];
  return `${weekday}, ${day} ${month}`;
}

/** "20:00:00" -> "20:00" */
export function formatTimeLabel(time: string): string {
  return time.slice(0, 5);
}
