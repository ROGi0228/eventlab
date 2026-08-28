export function formatSeatLabel(seat: { row: string; number: number }): string {
  return `Ряд ${seat.row} · Место ${seat.number}`;
}

export function formatSeatList(seats: { row: string; number: number }[]): string {
  return seats.map(formatSeatLabel).join(", ");
}

export function formatZoneList(seats: { zone: string }[]): string {
  return [...new Set(seats.map((s) => s.zone).filter(Boolean))].join(", ");
}
