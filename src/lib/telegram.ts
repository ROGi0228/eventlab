export const TELEGRAM_ORGANIZER_HANDLE = "eventlabkor";
export const TELEGRAM_ORGANIZER_URL = `https://t.me/${TELEGRAM_ORGANIZER_HANDLE}`;

export type TelegramBookingSeat = {
  floor: number;
  sector: string;
  row: string;
  number: number;
};

export function buildTelegramBookingUrl({
  seats,
  totalPriceKrw,
}: {
  seats: TelegramBookingSeat[];
  totalPriceKrw: number;
}): string {
  const groups = new Map<string, { floor: number; sector: string; row: string; numbers: number[] }>();
  for (const s of seats) {
    const key = `${s.floor}|${s.sector}|${s.row}`;
    const group = groups.get(key);
    if (group) group.numbers.push(s.number);
    else groups.set(key, { floor: s.floor, sector: s.sector, row: s.row, numbers: [s.number] });
  }

  const blocks = [...groups.values()].map((g) =>
    [`Этаж: ${g.floor}`, `Сектор: ${g.sector}`, `Ряд: ${g.row}`, `Места: ${g.numbers.join(", ")}`].join("\n")
  );

  const text = encodeURIComponent(
    [blocks.join("\n\n"), "", `Общая цена: ${totalPriceKrw.toLocaleString("ru-RU")} вон`].join("\n")
  );
  return `https://t.me/${TELEGRAM_ORGANIZER_HANDLE}?text=${text}`;
}
