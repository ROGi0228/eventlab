"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { io, type Socket } from "socket.io-client";
import { API_URL, type ApiSeat, type ApiZone } from "@/lib/api";
import { buildTelegramBookingUrl } from "@/lib/telegram";
import { SeatMapViewport } from "@/components/SeatMapViewport";

type SeatStatus = "available" | "selected" | "held" | "taken";

function formatKrw(value: number) {
  return `${value.toLocaleString("ru-RU")} ₩`;
}

function zoneSwatchClass(zoneName: string) {
  if (zoneName === "VIP") return "border-sky-400 bg-sky-400/30";
  if (zoneName === "Сектор A") return "border-orange-400 bg-orange-400/30";
  if (zoneName === "Сектор B") return "border-emerald-400 bg-emerald-400/30";
  if (zoneName === "Сектор C") return "border-red-400 bg-red-400/30";
  return "border-border-strong";
}

const SEAT = 34;
const GAP = 5;
const AISLE = 42;
const ROW_STEP = 42;
const PAD = 36;
const STAGE_BACK_Y = 4;
const STAGE_LIP_Y = 132;
const STAGE_LIP_BULGE = 52;
const STAGE_GAP = 78;
const STAGE_GAP_FLOOR_2 = 340;

function stageGapForFloor(floor: number) {
  return floor >= 2 ? STAGE_GAP_FLOOR_2 : STAGE_GAP;
}

type FloorRow = { label: string; blocks: ApiSeat[][] };

function blockSpan(count: number) {
  if (count <= 0) return 0;
  return count * SEAT + (count - 1) * GAP;
}

function placeBlock(
  placed: { seat: ApiSeat; x: number; y: number; label: string }[],
  block: ApiSeat[],
  startX: number,
  y: number,
  label: string
) {
  let x = startX;
  for (const seat of block) {
    placed.push({ seat, x, y, label });
    x += SEAT + GAP;
  }
}

function layoutFloor(rows: FloorRow[], floor = 1) {
  const stageGap = stageGapForFloor(floor);
  const top = STAGE_LIP_Y + STAGE_LIP_BULGE + stageGap;
  const flat: { seat: ApiSeat; x: number; y: number; label: string }[] = [];
  const flatLabels: { text: string; x: number; y: number }[] = [];

  const three = rows.filter((r) => r.blocks.length === 3);
  const maxLeft = Math.max(1, ...(three.length ? three.map((r) => r.blocks[0].length) : [1]));
  const maxCenter = Math.max(1, ...(three.length ? three.map((r) => r.blocks[1].length) : [1]));
  const maxRight = Math.max(1, ...(three.length ? three.map((r) => r.blocks[2].length) : [1]));

  const leftW = blockSpan(maxLeft);
  const centerW = blockSpan(maxCenter);
  const rightW = blockSpan(maxRight);

  const leftColX = PAD;
  const aisle1X = leftColX + leftW;
  const centerColX = aisle1X + AISLE;
  const aisle2X = centerColX + centerW;
  const rightColX = aisle2X + AISLE;
  const hallRight = rightColX + rightW;
  const hallCenter = (leftColX + hallRight) / 2;
  const width = hallRight + PAD;

  let y = top;
  rows.forEach((row, i) => {
    const prev = rows[i - 1];
    if (prev && prev.blocks.length === 3 && row.blocks.length !== 3) {
      y += ROW_STEP;
    }

    const blocks = row.blocks;
    const midY = y + SEAT / 2;

    if (blocks.length === 3) {
      const [left, center, right] = blocks;
      placeBlock(flat, left, leftColX + leftW - blockSpan(left.length), y, row.label);
      placeBlock(flat, center, centerColX + (centerW - blockSpan(center.length)) / 2, y, row.label);
      placeBlock(flat, right, rightColX, y, row.label);
      flatLabels.push({ text: row.label, x: aisle1X + AISLE / 2, y: midY });
      flatLabels.push({ text: row.label, x: aisle2X + AISLE / 2, y: midY });
    } else if (blocks.length === 2 && Math.max(blocks[0].length, blocks[1].length) <= 6) {
      const [left, right] = blocks;
      const leftX = leftColX;
      const rightX = hallRight - blockSpan(right.length);
      placeBlock(flat, left, leftX, y, row.label);
      placeBlock(flat, right, rightX, y, row.label);
      flatLabels.push({ text: row.label, x: leftX + blockSpan(left.length) + 16, y: midY });
      flatLabels.push({ text: row.label, x: rightX - 16, y: midY });
    } else if (blocks.length === 2) {
      const [left, right] = blocks;
      const leftX = hallCenter - AISLE / 2 - blockSpan(left.length);
      const rightX = hallCenter + AISLE / 2;
      placeBlock(flat, left, leftX, y, row.label);
      placeBlock(flat, right, rightX, y, row.label);
      flatLabels.push({ text: row.label, x: hallCenter, y: midY });
    } else {
      const only = blocks[0] ?? [];
      const startX = hallCenter - blockSpan(only.length) / 2;
      placeBlock(flat, only, startX, y, row.label);
      flatLabels.push({ text: row.label, x: startX - 16, y: midY });
      flatLabels.push({ text: row.label, x: startX + blockSpan(only.length) + 16, y: midY });
    }

    y += ROW_STEP;
  });

  const cx = width / 2;
  const lip = circleThrough(
    1,
    STAGE_LIP_Y,
    cx,
    STAGE_LIP_Y + STAGE_LIP_BULGE,
    width - 1,
    STAGE_LIP_Y,
  );
  const r0 = lip.r + stageGap + SEAT / 2;

  const toArc = (x: number, yPos: number) => {
    const r = r0 + (yPos - top);
    const theta = Math.PI / 2 + (cx - x) / r;
    return {
      cx: cx + r * Math.cos(theta),
      cy: lip.cy + r * Math.sin(theta),
      angle: ((theta - Math.PI / 2) * 180) / Math.PI,
    };
  };

  const placed = flat.map((p) => {
    const arc = toArc(p.x + SEAT / 2, p.y);
    return { seat: p.seat, cx: arc.cx, cy: arc.cy, angle: arc.angle, label: p.label };
  });
  const labels = flatLabels.map((l) => {
    const arc = toArc(l.x, l.y - SEAT / 2);
    return { text: l.text, x: arc.cx, y: arc.cy, angle: arc.angle };
  });

  let minX = 0;
  let minY = 0;
  let maxX = width;
  let maxY = y + PAD;
  for (const p of placed) {
    minX = Math.min(minX, p.cx - SEAT);
    maxX = Math.max(maxX, p.cx + SEAT);
    minY = Math.min(minY, p.cy - SEAT);
    maxY = Math.max(maxY, p.cy + SEAT);
  }

  const shiftX = minX < 0 ? -minX + 12 : 0;
  const shiftY = minY < 0 ? -minY : 0;
  if (shiftX || shiftY) {
    for (const p of placed) {
      p.cx += shiftX;
      p.cy += shiftY;
    }
    for (const l of labels) {
      l.x += shiftX;
      l.y += shiftY;
    }
  }

  return {
    placed,
    labels,
    width: maxX + shiftX + 12,
    height: maxY + shiftY + PAD,
  };
}

function circleThrough(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  x3: number,
  y3: number,
) {
  const D = 2 * (x1 * (y2 - y3) + x2 * (y3 - y1) + x3 * (y1 - y2));
  if (Math.abs(D) < 1e-6) {
    return { cx: (x1 + x3) / 2, cy: (y1 + y3) / 2, r: 1e6 };
  }
  const a = x1 * x1 + y1 * y1;
  const b = x2 * x2 + y2 * y2;
  const c = x3 * x3 + y3 * y3;
  const cx = (a * (y2 - y3) + b * (y3 - y1) + c * (y1 - y2)) / D;
  const cy = (a * (x3 - x2) + b * (x1 - x3) + c * (x2 - x1)) / D;
  return { cx, cy, r: Math.hypot(x1 - cx, y1 - cy) };
}

function arcTo(
  x1: number,
  y1: number,
  xm: number,
  ym: number,
  x2: number,
  y2: number,
) {
  const { cx, cy, r } = circleThrough(x1, y1, xm, ym, x2, y2);
  const a1 = Math.atan2(y1 - cy, x1 - cx);
  const a2 = Math.atan2(y2 - cy, x2 - cx);
  const am = Math.atan2(ym - cy, xm - cx);
  const tau = Math.PI * 2;
  const toEnd = (a2 - a1 + tau) % tau;
  const toMid = (am - a1 + tau) % tau;
  const sweep = toMid <= toEnd + 1e-9 ? 1 : 0;
  const span = sweep === 1 ? toEnd : tau - toEnd;
  const large = span > Math.PI ? 1 : 0;
  return `A ${r} ${r} 0 ${large} ${sweep} ${x2} ${y2}`;
}

function StageMark({ width }: { width: number }) {
  const cx = width / 2;
  const left = 1;
  const right = width - 1;
  const lipY = STAGE_LIP_Y;
  const lipMidY = STAGE_LIP_Y + STAGE_LIP_BULGE;
  const labelY = (STAGE_BACK_Y + lipMidY) / 2 + 6;

  const d = [
    `M ${left} ${lipY}`,
    arcTo(left, lipY, cx, STAGE_BACK_Y, right, lipY),
    arcTo(right, lipY, cx, lipMidY, left, lipY),
    "Z",
  ].join(" ");

  return (
    <g pointerEvents="none">
      <path
        d={d}
        fill="#1b1b20"
        stroke="#d4d0c4"
        strokeWidth={1.7}
        strokeLinejoin="round"
        strokeLinecap="round"
        style={{ shapeRendering: "geometricPrecision" }}
      />
      <text
        x={cx}
        y={labelY}
        textAnchor="middle"
        dominantBaseline="middle"
        fill="#f0b93d"
        fontSize={58}
        fontWeight={700}
        style={{ textRendering: "geometricPrecision" }}
      >
        Сцена
      </text>
    </g>
  );
}

function seatPaint(zoneName: string | undefined, status: SeatStatus) {
  if (status === "selected") {
    return { fill: "#f0b93d", stroke: "#f7c968", text: "#16130a" };
  }
  if (status === "taken" || status === "held") {
    return { fill: "#1c1c20", stroke: "#2a2a32", text: "#6f6e78" };
  }
  if (zoneName === "VIP") {
    return { fill: "#0c2a3d", stroke: "#38bdf8", text: "#e0f2fe" };
  }
  if (zoneName === "Сектор A") {
    return { fill: "#3a2410", stroke: "#fb923c", text: "#ffedd5" };
  }
  if (zoneName === "Сектор B") {
    return { fill: "#0f2e1c", stroke: "#4ade80", text: "#dcfce7" };
  }
  if (zoneName === "Сектор C") {
    return { fill: "#3a1414", stroke: "#f87171", text: "#fee2e2" };
  }
  return { fill: "#141417", stroke: "#6f6e78", text: "#f5f4f1" };
}

export function SeatMap({
  eventId,
  slug,
  eventTitle,
  dateLabel,
  timeLabel,
  zones,
  initialSeats,
}: {
  eventId: string;
  slug: string;
  eventTitle: string;
  dateLabel: string;
  timeLabel: string;
  zones: ApiZone[];
  initialSeats: ApiSeat[];
}) {
  const zoneById = useMemo(() => new Map(zones.map((z) => [z.id, z])), [zones]);

  const [taken, setTaken] = useState<Set<string>>(
    () => new Set(initialSeats.filter((s) => s.status === "taken").map((s) => s.id))
  );
  const [held, setHeld] = useState<Set<string>>(new Set());
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [booking, setBooking] = useState<"idle" | "submitting" | "done" | "error">("idle");
  const [telegramUrl, setTelegramUrl] = useState<string | null>(null);

  const socketRef = useRef<Socket | null>(null);
  const selectedRef = useRef(selected);

  useEffect(() => {
    selectedRef.current = selected;
  }, [selected]);

  useEffect(() => {
    const socket = io(API_URL, { transports: ["websocket", "polling"] });
    socketRef.current = socket;

    socket.emit("join-event", eventId);

    socket.on("seats-state", ({ taken: t, held: h }: { taken: string[]; held: string[] }) => {
      setTaken(new Set(t));
      setHeld(new Set(h.filter((id) => !selectedRef.current.has(id))));
    });

    socket.on("seat-held", ({ seatId }: { seatId: string }) => {
      if (selectedRef.current.has(seatId)) return;
      setHeld((prev) => new Set(prev).add(seatId));
    });

    socket.on("seat-released", ({ seatId }: { seatId: string }) => {
      setHeld((prev) => {
        const next = new Set(prev);
        next.delete(seatId);
        return next;
      });
    });

    socket.on("seat-unavailable", ({ seatId }: { seatId: string }) => {
      setSelected((prev) => {
        const next = new Set(prev);
        next.delete(seatId);
        return next;
      });
    });

    socket.on("seats-taken", ({ seatIds }: { seatIds: string[] }) => {
      setTaken((prev) => new Set([...prev, ...seatIds]));
      setSelected((prev) => {
        const next = new Set(prev);
        for (const id of seatIds) next.delete(id);
        return next;
      });
    });

    return () => {
      socket.disconnect();
    };
  }, [eventId]);

  const floorLayouts = useMemo(() => {
    const byFloor = new Map<number, Map<string, ApiSeat[]>>();
    for (const seat of initialSeats) {
      const floor = seat.floor ?? 1;
      const rows = byFloor.get(floor) ?? new Map();
      const list = rows.get(seat.row) ?? [];
      list.push(seat);
      rows.set(seat.row, list);
      byFloor.set(floor, rows);
    }
    return [...byFloor.entries()]
      .sort((a, b) => a[0] - b[0])
      .map(([floor, rows]) => ({
        floor,
        rows: [...rows.entries()]
          .sort(([a], [b]) => a.localeCompare(b))
          .map(([label, seats]) => {
            const byBlock = new Map<number, ApiSeat[]>();
            for (const s of seats) {
              const b = s.blockIndex ?? 0;
              const list = byBlock.get(b) ?? [];
              list.push(s);
              byBlock.set(b, list);
            }
            const blocks = [...byBlock.entries()]
              .sort((x, y) => x[0] - y[0])
              .map(([, list]) => list.sort((a, b) => a.number - b.number));
            return { label, blocks };
          }),
      }));
  }, [initialSeats]);

  const [activeFloor, setActiveFloor] = useState(floorLayouts[0]?.floor ?? 1);
  const currentFloor = floorLayouts.find((f) => f.floor === activeFloor) ?? floorLayouts[0];

  const geometry = useMemo(
    () => layoutFloor(currentFloor?.rows ?? [], currentFloor?.floor ?? 1),
    [currentFloor]
  );

  function statusOf(seatId: string): SeatStatus {
    if (taken.has(seatId)) return "taken";
    if (selected.has(seatId)) return "selected";
    if (held.has(seatId)) return "held";
    return "available";
  }

  function toggleSeat(seat: ApiSeat) {
    const status = statusOf(seat.id);
    const socket = socketRef.current;
    if (!socket) return;

    if (status === "available") {
      setSelected((prev) => new Set(prev).add(seat.id));
      socket.emit("select-seat", { eventId, seatId: seat.id });
    } else if (status === "selected") {
      setSelected((prev) => {
        const next = new Set(prev);
        next.delete(seat.id);
        return next;
      });
      socket.emit("deselect-seat", { eventId, seatId: seat.id });
    }
  }

  const selectedSeats = initialSeats.filter((s) => selected.has(s.id));
  const totalPrice = selectedSeats.reduce((sum, s) => {
    const zone = zoneById.get(s.zoneId);
    return sum + (zone?.price_krw ?? 0);
  }, 0);

  async function submitBooking() {
    if (selected.size === 0) return;
    setBooking("submitting");
    try {
      const res = await fetch(`${API_URL}/api/events/${slug}/bookings`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ seatIds: [...selected] }),
      });
      if (!res.ok) throw new Error("booking failed");

      const seatLabels = selectedSeats.map((s) => {
        const zone = zoneById.get(s.zoneId);
        const floor = s.floor ?? 1;
        return `${floor} этаж ${s.row}${s.number}${zone ? ` (${zone.name})` : ""}`;
      });
      const url = buildTelegramBookingUrl({
        eventTitle,
        dateLabel,
        timeLabel,
        seatLabels,
        totalPriceKrw: totalPrice,
      });

      setTelegramUrl(url);
      setBooking("done");
      setSelected(new Set());
      window.location.assign(url);
    } catch {
      setBooking("error");
    }
  }

  return (
    <div>
      {floorLayouts.length > 1 && (
        <div role="tablist" aria-label="Этажи" className="mb-6 flex justify-center gap-2">
          {floorLayouts.map((f) => (
            <button
              key={f.floor}
              type="button"
              role="tab"
              aria-selected={activeFloor === f.floor}
              onClick={() => setActiveFloor(f.floor)}
              className={`rounded-full border px-4 py-2 text-sm font-medium ${
                activeFloor === f.floor
                  ? "border-accent bg-accent text-accent-fg"
                  : "border-border-strong text-fg-muted hover:text-fg"
              }`}
            >
              Этаж {f.floor}
            </button>
          ))}
        </div>
      )}

      <div className={selected.size > 0 ? "pb-36 sm:pb-0" : ""}>
        <SeatMapViewport
          mapWidth={geometry.width || 1}
          mapHeight={geometry.height || 1}
          resetKey={activeFloor}
        >
          <rect width={geometry.width} height={geometry.height} fill="#141417" />
          <StageMark width={geometry.width} />
          {geometry.labels.map((row, i) => (
            <text
              key={`${row.text}-${i}-${row.x}`}
              x={row.x}
              y={row.y}
              textAnchor="middle"
              dominantBaseline="middle"
              fill="#6f6e78"
              fontSize={12}
              fontWeight={600}
              transform={`rotate(${row.angle} ${row.x} ${row.y})`}
              style={{ textRendering: "geometricPrecision" }}
            >
              {row.text}
            </text>
          ))}
          {geometry.placed.map(({ seat, cx, cy, angle, label }) => {
            const status = statusOf(seat.id);
            const zone = zoneById.get(seat.zoneId);
            const paint = seatPaint(zone?.name, status);
            const disabled = status === "taken" || status === "held";
            const statusLabel =
              status === "taken"
                ? "занято"
                : status === "held"
                  ? "выбирают"
                  : status === "selected"
                    ? "выбрано"
                    : "свободно";

            return (
              <g
                key={seat.id}
                role="button"
                tabIndex={disabled ? -1 : 0}
                aria-disabled={disabled}
                aria-pressed={status === "selected"}
                aria-label={`Этаж ${seat.floor ?? activeFloor}, ряд ${label}, место ${seat.number}${
                  zone ? `, ${zone.name}, ${formatKrw(zone.price_krw)}` : ""
                }, ${statusLabel}`}
                style={{ cursor: disabled ? "not-allowed" : "pointer" }}
                onClick={() => {
                  if (!disabled) toggleSeat(seat);
                }}
                onKeyDown={(e) => {
                  if (disabled) return;
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    toggleSeat(seat);
                  }
                }}
              >
                <title>{`${label}${seat.number}${zone ? ` — ${zone.name}` : ""}`}</title>
                <g transform={`rotate(${angle} ${cx} ${cy})`}>
                  <rect
                    x={cx - SEAT / 2}
                    y={cy - SEAT / 2}
                    width={SEAT}
                    height={SEAT}
                    rx={5}
                    fill={paint.fill}
                    stroke={paint.stroke}
                    strokeWidth={1.5}
                    style={{ shapeRendering: "geometricPrecision" }}
                  />
                  <text
                    x={cx}
                    y={cy}
                    textAnchor="middle"
                    dominantBaseline="middle"
                    fill={paint.text}
                    fontSize={13}
                    fontWeight={700}
                    style={{ textRendering: "geometricPrecision", pointerEvents: "none" }}
                  >
                    {seat.number}
                  </text>
                </g>
              </g>
            );
          })}
        </SeatMapViewport>
      </div>

      <div className="mt-8 flex flex-wrap justify-center gap-x-6 gap-y-3 text-xs text-fg-muted" aria-hidden="true">
        {zones.map((zone) => (
          <span key={zone.id} className="flex items-center gap-2">
            <span className={`size-3.5 rounded border ${zoneSwatchClass(zone.name)}`} />
            {zone.name} · {formatKrw(zone.price_krw)}
          </span>
        ))}
        <span className="flex items-center gap-2">
          <span className="size-3.5 rounded bg-bg-elevated-2" />
          Занято / выбирают
        </span>
      </div>

      {selected.size > 0 && (
        <div className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-bg/95 p-4 pb-[max(1rem,env(safe-area-inset-bottom))] backdrop-blur sm:static sm:mx-auto sm:mt-10 sm:max-w-sm sm:rounded-2xl sm:border sm:bg-bg-elevated sm:p-6 sm:backdrop-blur-none">
          <p className="text-center text-sm text-fg-muted" aria-live="polite">
            Выбрано мест: <span className="text-fg">{selected.size}</span>
          </p>
          <p className="mt-1 text-center font-display text-2xl font-bold text-fg">
            {formatKrw(totalPrice)}
          </p>
          <button
            type="button"
            onClick={submitBooking}
            disabled={booking === "submitting" || booking === "done"}
            className="mt-5 w-full rounded-full bg-accent px-6 py-3 text-sm font-semibold text-accent-fg hover:bg-accent-hover disabled:opacity-60"
          >
            {booking === "submitting" ? "Оформляем…" : "Забронировать"}
          </button>
          {booking === "error" && (
            <p role="alert" className="mt-3 text-center text-xs text-red-300">
              Не получилось оформить бронь — попробуйте ещё раз.
            </p>
          )}
        </div>
      )}

      {booking === "done" && telegramUrl && (
        <div className="mx-auto mt-10 max-w-sm rounded-2xl border border-accent/40 bg-accent/10 p-6 text-center">
          <p className="text-sm text-fg">
            Бронь оформлена и ждёт оплаты. Сейчас откроется Telegram с готовым
            сообщением организатору — если этого не произошло, нажмите ниже.
          </p>
          <a
            href={telegramUrl}
            className="mt-5 inline-block rounded-full bg-accent px-6 py-3 text-sm font-semibold text-accent-fg hover:bg-accent-hover"
          >
            Открыть Telegram
          </a>
        </div>
      )}
    </div>
  );
}
