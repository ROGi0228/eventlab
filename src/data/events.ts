export type EventFormat = "standup" | "concert" | "training";

export const FORMAT_LABELS: Record<EventFormat, string> = {
  standup: "Стендап",
  concert: "Концерт",
  training: "Тренинг",
};
