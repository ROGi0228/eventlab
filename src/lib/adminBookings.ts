"use client";

import { adminFetch } from "@/lib/adminAuth";

export type BookingStatus = "pending_payment" | "paid" | "cancelled";

export type AdminBookingSeat = {
  bookingSeatId?: string;
  row: string;
  number: number;
  zone: string;
  floor?: number;
  guestName?: string | null;
  usedAt?: string | null;
  cancelledAt?: string | null;
};

export function formatSeatFloors(seats: AdminBookingSeat[]) {
  return [...new Set(seats.map((s) => s.floor).filter((n): n is number => Number.isFinite(n)))]
    .sort((a, b) => a - b)
    .join(", ");
}

export type AdminBooking = {
  id: string;
  status: BookingStatus;
  customer_name: string | null;
  contact: string | null;
  total_price_krw: number;
  created_at: string;
  paid_at: string | null;
  cancelled_at: string | null;
  event_id: string;
  event_slug: string;
  event_title: string;
  event_date: string;
  event_time: string;
  venue: string;
  address: string | null;
  ticket_template_url: string | null;
  has_floors?: boolean;
  seats: AdminBookingSeat[];
};

export type SeatTicket = {
  bookingId: string;
  eventSlug: string;
  eventTitle: string;
  eventDate: string;
  eventTime: string;
  venue: string;
  address: string | null;
  ticketTemplateUrl: string | null;
  hasFloors: boolean;
  seat: { row: string; number: number; floor: number; zone: string };
  guestName: string | null;
  ticketCode: string | null;
  usedAt: string | null;
  qrDataUrl: string | null;
};

export type TicketScanResult = "ok" | "already_used" | "not_found" | "cancelled" | "not_paid";

export type TicketScanBooking = {
  event_title: string;
  event_date: string;
  event_time: string;
  has_floors?: boolean;
  customer_name: string | null;
  used_at: string | null;
  seats: AdminBookingSeat[];
};

export type TicketScanResponse = {
  result: TicketScanResult;
  error?: string;
  booking?: TicketScanBooking;
};

export type BookingsQuery = {
  search?: string;
  status?: BookingStatus;
  sortBy?: "created_at" | "event_date" | "status" | "total_price";
  sortOrder?: "asc" | "desc";
};

async function parseErrorOrThrow(res: Response) {
  if (res.ok) return;
  const body = await res.json().catch(() => null);
  throw new Error(body?.error ?? `Request failed: ${res.status}`);
}

export async function fetchAdminBookings(query: BookingsQuery): Promise<AdminBooking[]> {
  const qs = new URLSearchParams();
  if (query.search) qs.set("search", query.search);
  if (query.status) qs.set("status", query.status);
  if (query.sortBy) qs.set("sortBy", query.sortBy);
  if (query.sortOrder) qs.set("sortOrder", query.sortOrder);

  const res = await adminFetch(`/api/admin/bookings?${qs.toString()}`);
  await parseErrorOrThrow(res);
  return res.json();
}

export async function fetchAdminTickets(id: string): Promise<SeatTicket[]> {
  const res = await adminFetch(`/api/admin/bookings/${id}/tickets`);
  await parseErrorOrThrow(res);
  return res.json();
}

export async function updateBookingStatus(
  id: string,
  status: BookingStatus,
  extras?: { guestNames?: string[] }
): Promise<{
  status: BookingStatus;
  customer_name: string | null;
}> {
  const res = await adminFetch(`/api/admin/bookings/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ status, guestNames: extras?.guestNames }),
  });
  await parseErrorOrThrow(res);
  return res.json();
}

export async function cancelBookingSeats(
  bookingId: string,
  bookingSeatIds: string[]
): Promise<{
  id: string;
  status: BookingStatus;
  remainingSeats: number;
  totalPriceKrw: number;
  cancelledBookingSeatIds: string[];
}> {
  const res = await adminFetch(`/api/admin/bookings/${bookingId}/cancel-seats`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ bookingSeatIds }),
  });
  await parseErrorOrThrow(res);
  return res.json();
}

export async function scanTicket(code: string): Promise<TicketScanResponse> {
  const res = await adminFetch("/api/admin/tickets/scan", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ code }),
  });
  const body = (await res.json().catch(() => null)) as TicketScanResponse | null;
  if (body?.result) return body;
  if (!res.ok) {
    throw new Error(body && "error" in body && body.error ? body.error : `Request failed: ${res.status}`);
  }
  throw new Error("Unexpected scan response");
}
