"use client";

import { adminFetch } from "@/lib/adminAuth";
import { API_URL } from "@/lib/api";
import type { EventFormat } from "@/data/events";

export type AdminEventSummary = {
  id: string;
  slug: string;
  title: string;
  format: EventFormat;
  venue: string;
  event_date: string;
  event_time: string;
  image_url: string | null;
  tag_variant: "dark" | "accent";
  status: "upcoming" | "past" | "cancelled";
  min_price_krw: number | null;
  seat_count: string;
  booked_seat_count: string;
};

export type AdminEventZone = {
  id: string;
  name: string;
  price_krw: number;
  sort_order: number;
};

export type AdminEventDetail = {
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
  ticket_template_url: string | null;
  tag_variant: "dark" | "accent";
  status: "upcoming" | "past" | "cancelled";
  hall_layout_id: string | null;
  zones: AdminEventZone[];
  hasBookings: boolean;
};

export type HallLayoutOption = {
  id: string;
  slug: string;
  name: string;
  zones: string[];
  floors: string[];
};

export type SeatingInput = {
  hallLayoutId: string;
  prices: Record<string, number>;
};

export type EventInput = {
  title: string;
  description: string;
  format: EventFormat;
  venue: string;
  address: string;
  eventDate: string;
  eventTime: string;
  imageUrl: string | null;
  ticketTemplateUrl: string | null;
  tagVariant: "dark" | "accent";
  status: "upcoming" | "past" | "cancelled";
  seating?: SeatingInput;
};

async function parseErrorOrThrow(res: Response) {
  if (res.ok) return;
  const body = await res.json().catch(() => null);
  throw new Error(body?.error ?? `Request failed: ${res.status}`);
}

export async function fetchAdminHallLayouts(): Promise<HallLayoutOption[]> {
  const res = await adminFetch("/api/admin/hall-layouts");
  await parseErrorOrThrow(res);
  return res.json();
}

export async function fetchAdminEvents(): Promise<AdminEventSummary[]> {
  const res = await adminFetch("/api/admin/events");
  await parseErrorOrThrow(res);
  return res.json();
}

export async function fetchAdminEvent(id: string): Promise<AdminEventDetail> {
  const res = await adminFetch(`/api/admin/events/${id}`);
  await parseErrorOrThrow(res);
  return res.json();
}

export async function createAdminEvent(input: EventInput): Promise<{ id: string }> {
  const res = await adminFetch("/api/admin/events", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  await parseErrorOrThrow(res);
  return res.json();
}

export async function updateAdminEvent(id: string, input: EventInput): Promise<void> {
  const res = await adminFetch(`/api/admin/events/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  await parseErrorOrThrow(res);
}

export async function deleteAdminEvent(id: string): Promise<void> {
  const res = await adminFetch(`/api/admin/events/${id}`, { method: "DELETE" });
  await parseErrorOrThrow(res);
}

export async function uploadAdminImage(file: File): Promise<string> {
  const formData = new FormData();
  formData.append("file", file);
  const res = await adminFetch("/api/admin/upload", { method: "POST", body: formData });
  await parseErrorOrThrow(res);
  const { url } = await res.json();
  return `${API_URL}${url}`;
}
