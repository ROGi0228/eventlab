export type HallZoneDef = {
  name: string;
  color: string;
};

export type HallRowDef = {
  label: string;
  zone: string;
  /** Groups of consecutive seat numbers, left → right. Gaps between groups are aisles. */
  blocks: [number, number][];
};

export type HallFloorDef = {
  index: number;
  name: string;
  rows: HallRowDef[];
};

export type HallLayoutDefinition = {
  zones: HallZoneDef[];
  floors: HallFloorDef[];
};

export function expandBlock(from: number, to: number): number[] {
  const seats: number[] = [];
  for (let n = from; n <= to; n++) seats.push(n);
  return seats;
}

/** Sky Art / memorial hall — two floors, VIP + sectors A/B/C. */
export const MEMORIAL_HALL_LAYOUT: HallLayoutDefinition = {
  zones: [
    { name: "VIP", color: "#5b8def" },
    { name: "Сектор A", color: "#e8a04a" },
    { name: "Сектор B", color: "#4caf6a" },
    { name: "Сектор C", color: "#d45b5b" },
  ],
  floors: [
    {
      index: 1,
      name: "Этаж 1",
      rows: [
        { label: "A", zone: "VIP", blocks: [[1, 13], [14, 24], [25, 37]] },
        { label: "B", zone: "VIP", blocks: [[1, 14], [15, 25], [26, 39]] },
        { label: "C", zone: "VIP", blocks: [[1, 14], [15, 26], [27, 40]] },
        { label: "D", zone: "VIP", blocks: [[1, 15], [16, 27], [28, 42]] },
        { label: "E", zone: "Сектор A", blocks: [[1, 16], [17, 28], [29, 44]] },
        { label: "F", zone: "Сектор A", blocks: [[1, 15], [16, 28], [29, 43]] },
        { label: "G", zone: "Сектор A", blocks: [[1, 16], [17, 28], [29, 45]] },
        { label: "H", zone: "Сектор A", blocks: [[1, 17], [18, 30], [31, 47]] },
        { label: "I", zone: "Сектор B", blocks: [[1, 17], [18, 31], [32, 48]] },
        { label: "J", zone: "Сектор B", blocks: [[1, 17], [18, 31], [32, 48]] },
        { label: "K", zone: "Сектор B", blocks: [[1, 16], [17, 30], [31, 46]] },
        { label: "L", zone: "Сектор B", blocks: [[1, 16], [17, 30], [31, 46]] },
        { label: "M", zone: "Сектор C", blocks: [[1, 15], [16, 30], [31, 45]] },
        { label: "N", zone: "Сектор C", blocks: [[1, 14], [15, 29], [30, 43]] },
        { label: "O", zone: "Сектор C", blocks: [[1, 12], [13, 27], [28, 39]] },
        { label: "P", zone: "Сектор C", blocks: [[1, 10], [11, 26], [27, 36]] },
      ],
    },
    {
      index: 2,
      name: "Этаж 2",
      rows: [
        { label: "Q", zone: "Сектор B", blocks: [[1, 4], [5, 8]] },
        { label: "R", zone: "Сектор B", blocks: [[1, 5], [6, 10]] },
        { label: "S", zone: "Сектор B", blocks: [[1, 15], [16, 31], [32, 46]] },
        { label: "T", zone: "Сектор B", blocks: [[1, 14], [15, 30], [31, 44]] },
        { label: "U", zone: "Сектор B", blocks: [[1, 14], [15, 30], [31, 44]] },
        { label: "V", zone: "Сектор C", blocks: [[1, 18], [19, 36]] },
        { label: "W", zone: "Сектор C", blocks: [[1, 17], [18, 34]] },
        { label: "X", zone: "Сектор C", blocks: [[1, 15], [16, 30]] },
        { label: "Y", zone: "Сектор C", blocks: [[1, 12], [13, 24]] },
        { label: "Z", zone: "Сектор C", blocks: [[1, 24]] },
      ],
    },
  ],
};
