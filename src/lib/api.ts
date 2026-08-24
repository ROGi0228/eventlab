import { FORMAT_LABELS, type EventFormat } from "@/data/events";
import { formatDateLabel } from "@/lib/date";

export const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

export type ApiZone = {
  id: string;
  name: string;
  price_krw: number;
  sort_order: number;
};

export type ApiSeat = {
  id: string;
  row: string;
  number: number;
  zoneId: string;
  floor: number;
  blockIndex: number;
  status: "available" | "taken";
};

export type ApiEvent = {
  id: string;
  slug: string;
  title: string;
  description: string;
  format: EventFormat;
  venue: string;
  address: string | null;
  event_date: string;
  event_time: string;
  image_url: string | null;
  tag_variant: "dark" | "accent";
  status: "upcoming" | "past" | "cancelled";
  zones: ApiZone[];
  seats: ApiSeat[];
};

export type ApiEventSummary = Omit<ApiEvent, "zones" | "seats"> & {
  min_price_krw: number | null;
};

export async function fetchEventBySlug(slug: string): Promise<ApiEvent | null> {
  const res = await fetch(`${API_URL}/api/events/${slug}`, { cache: "no-store" });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`Failed to load event: ${res.status}`);
  return res.json();
}

export async function fetchEvents(params?: {
  status?: "upcoming" | "past" | "cancelled";
  format?: EventFormat;
}): Promise<ApiEventSummary[]> {
  const qs = new URLSearchParams();
  if (params?.status) qs.set("status", params.status);
  if (params?.format) qs.set("format", params.format);
  const query = qs.toString();

  const res = await fetch(`${API_URL}/api/events${query ? `?${query}` : ""}`, {
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`Failed to load events: ${res.status}`);
  return res.json();
}

function formatPrice(priceKrw: number): string {
  return `${priceKrw.toLocaleString("ru-RU")} ₩`;
}

/** Shapes an event summary into the props EventCard expects. */
export function toEventCardProps(event: ApiEventSummary) {
  return {
    slug: event.slug,
    tag: FORMAT_LABELS[event.format],
    tagVariant: event.tag_variant,
    image: event.image_url ?? "",
    dateLabel: formatDateLabel(event.event_date),
    title: event.title,
    venue: event.venue,
    price: event.min_price_krw !== null ? formatPrice(event.min_price_krw) : "уточняется",
  };
}

/** Shapes a past event summary into the props PastEventCard expects. */
export function toPastEventCardProps(event: ApiEventSummary) {
  return {
    slug: event.slug,
    title: event.title,
    dateLabel: formatDateLabel(event.event_date),
    venue: event.venue,
    posterSrc: event.image_url ?? "",
  };
}
