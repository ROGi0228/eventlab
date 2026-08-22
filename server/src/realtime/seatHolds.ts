const HOLD_TTL_MS = 5 * 60 * 1000; // safety-net expiry; normal release happens on deselect/disconnect

type Hold = {
  socketId: string;
  expiresAt: number;
};

// eventId -> seatId -> hold
const holds = new Map<string, Map<string, Hold>>();

function eventHolds(eventId: string): Map<string, Hold> {
  let map = holds.get(eventId);
  if (!map) {
    map = new Map();
    holds.set(eventId, map);
  }
  return map;
}

export function getHeldSeatIds(eventId: string): string[] {
  const map = holds.get(eventId);
  if (!map) return [];
  const now = Date.now();
  return [...map.entries()]
    .filter(([, hold]) => hold.expiresAt > now)
    .map(([seatId]) => seatId);
}

/** Returns true if the seat was free and is now held by this socket. */
export function tryHoldSeat(eventId: string, seatId: string, socketId: string): boolean {
  const map = eventHolds(eventId);
  const existing = map.get(seatId);
  const now = Date.now();
  if (existing && existing.expiresAt > now && existing.socketId !== socketId) {
    return false;
  }
  map.set(seatId, { socketId, expiresAt: now + HOLD_TTL_MS });
  return true;
}

export function releaseSeat(eventId: string, seatId: string, socketId: string): boolean {
  const map = holds.get(eventId);
  const existing = map?.get(seatId);
  if (!existing || existing.socketId !== socketId) return false;
  map!.delete(seatId);
  return true;
}

/** Releases every seat held by this socket across all events; returns [eventId, seatId] pairs freed. */
export function releaseAllForSocket(socketId: string): Array<[string, string]> {
  const freed: Array<[string, string]> = [];
  for (const [eventId, map] of holds) {
    for (const [seatId, hold] of map) {
      if (hold.socketId === socketId) {
        map.delete(seatId);
        freed.push([eventId, seatId]);
      }
    }
  }
  return freed;
}

export function releaseSeatsForEvent(eventId: string, seatIds: string[]): void {
  const map = holds.get(eventId);
  if (!map) return;
  for (const seatId of seatIds) map.delete(seatId);
}
