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
        { label: "1", zone: "VIP", blocks: [[1, 13], [14, 24], [25, 37]] },
        { label: "2", zone: "VIP", blocks: [[1, 14], [15, 25], [26, 39]] },
        { label: "3", zone: "VIP", blocks: [[1, 14], [15, 26], [27, 40]] },
        { label: "4", zone: "VIP", blocks: [[1, 15], [16, 27], [28, 42]] },
        { label: "5", zone: "Сектор A", blocks: [[1, 16], [17, 28], [29, 44]] },
        { label: "6", zone: "Сектор A", blocks: [[1, 15], [16, 28], [29, 43]] },
        { label: "7", zone: "Сектор A", blocks: [[1, 16], [17, 28], [29, 45]] },
        { label: "8", zone: "Сектор A", blocks: [[1, 17], [18, 30], [31, 47]] },
        { label: "9", zone: "Сектор B", blocks: [[1, 17], [18, 31], [32, 48]] },
        { label: "10", zone: "Сектор B", blocks: [[1, 17], [18, 31], [32, 48]] },
        { label: "11", zone: "Сектор B", blocks: [[1, 16], [17, 30], [31, 46]] },
        { label: "12", zone: "Сектор B", blocks: [[1, 16], [17, 30], [31, 46]] },
        { label: "13", zone: "Сектор C", blocks: [[1, 15], [16, 30], [31, 45]] },
        { label: "14", zone: "Сектор C", blocks: [[1, 14], [15, 29], [30, 43]] },
        { label: "15", zone: "Сектор C", blocks: [[1, 12], [13, 27], [28, 39]] },
        { label: "16", zone: "Сектор C", blocks: [[1, 10], [11, 26], [27, 36]] },
      ],
    },
    {
      index: 2,
      name: "Этаж 2",
      rows: [
        { label: "1", zone: "Сектор B", blocks: [[1, 4], [5, 8]] },
        { label: "2", zone: "Сектор B", blocks: [[1, 5], [6, 10]] },
        { label: "3", zone: "Сектор B", blocks: [[1, 15], [16, 31], [32, 46]] },
        { label: "4", zone: "Сектор B", blocks: [[1, 14], [15, 30], [31, 44]] },
        { label: "5", zone: "Сектор B", blocks: [[1, 14], [15, 30], [31, 44]] },
        { label: "6", zone: "Сектор C", blocks: [[1, 18], [19, 36]] },
        { label: "7", zone: "Сектор C", blocks: [[1, 17], [18, 34]] },
        { label: "8", zone: "Сектор C", blocks: [[1, 15], [16, 30]] },
        { label: "9", zone: "Сектор C", blocks: [[1, 12], [13, 24]] },
        { label: "10", zone: "Сектор C", blocks: [[1, 24]] },
      ],
    },
  ],
};
