export type EventFormat = "standup" | "concert" | "training";

export const FORMAT_LABELS: Record<EventFormat, string> = {
  standup: "Стендап",
  concert: "Концерт",
  training: "Тренинг",
};

export const FORMAT_HERO: Partial<Record<EventFormat, string>> = {
  standup: "/hero/standup-stock.jpg",
};
