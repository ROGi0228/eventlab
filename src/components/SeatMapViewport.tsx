"use client";

import { useCallback, useEffect, useRef, type PointerEvent, type ReactNode } from "react";

const ZOOM_STEP = 1.28;
const MAX_ZOOM = 8;

type ViewBox = { x: number; y: number; w: number; h: number };
type Point = { x: number; y: number };

export function SeatMapViewport({
  mapWidth,
  mapHeight,
  resetKey,
  children,
}: {
  mapWidth: number;
  mapHeight: number;
  resetKey: string | number;
  children: ReactNode;
}) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const vbRef = useRef<ViewBox>({ x: 0, y: 0, w: mapWidth, h: mapHeight });
  const fitVbRef = useRef<ViewBox>({ x: 0, y: 0, w: mapWidth, h: mapHeight });
  const pointersRef = useRef(new Map<number, Point>());
  const pinchStartRef = useRef<{ dist: number; vb: ViewBox; cx: number; cy: number } | null>(null);
  const panStartRef = useRef<{ x: number; y: number; vb: ViewBox } | null>(null);
  const draggedRef = useRef(false);
  const capturingRef = useRef(new Set<number>());

  const apply = useCallback(() => {
    const svg = svgRef.current;
    const { x, y, w, h } = vbRef.current;
    if (!svg) return;
    svg.setAttribute("viewBox", `${x} ${y} ${w} ${h}`);
  }, []);

  const clientToSvg = useCallback((clientX: number, clientY: number) => {
    const svg = svgRef.current;
    if (!svg) return { x: 0, y: 0 };
    const ctm = svg.getScreenCTM();
    if (!ctm) return { x: 0, y: 0 };
    return new DOMPoint(clientX, clientY).matrixTransform(ctm.inverse());
  }, []);

  const fit = useCallback(() => {
    const svg = svgRef.current;
    if (!svg || !mapWidth || !mapHeight) return;
    const vw = svg.clientWidth;
    const vh = svg.clientHeight;
    if (!vw || !vh) return;

    const pad = Math.max(mapWidth, mapHeight) * 0.04;
    const aspect = vw / vh;
    const contentW = mapWidth + pad * 2;
    const contentH = mapHeight + pad * 2;
    let w: number;
    let h: number;
    if (contentW / contentH > aspect) {
      w = contentW;
      h = w / aspect;
    } else {
      h = contentH;
      w = h * aspect;
    }
    const next = {
      x: (mapWidth - w) / 2,
      y: (mapHeight - h) / 2,
      w,
      h,
    };
    fitVbRef.current = next;
    vbRef.current = { ...next };
    apply();
  }, [apply, mapWidth, mapHeight]);

  const zoomAt = useCallback(
    (factor: number, clientX: number, clientY: number) => {
      const vb = vbRef.current;
      const fitW = fitVbRef.current.w;
      const nextW = Math.min(fitW, Math.max(fitW / MAX_ZOOM, vb.w / factor));
      if (Math.abs(nextW - vb.w) < 0.5) return;
      const p = clientToSvg(clientX, clientY);
      const k = nextW / vb.w;
      vb.x = p.x - (p.x - vb.x) * k;
      vb.y = p.y - (p.y - vb.y) * k;
      vb.w = nextW;
      vb.h = vb.h * k;
      apply();
    },
    [apply, clientToSvg]
  );

  const beginPinch = useCallback(() => {
    const wrap = wrapRef.current;
    const pts = [...pointersRef.current.values()];
    if (!wrap || pts.length !== 2) return;
    for (const id of pointersRef.current.keys()) {
      try {
        wrap.setPointerCapture(id);
        capturingRef.current.add(id);
      } catch {
        /* pointer already gone */
      }
    }
    pinchStartRef.current = {
      dist: Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y),
      vb: { ...vbRef.current },
      cx: (pts[0].x + pts[1].x) / 2,
      cy: (pts[0].y + pts[1].y) / 2,
    };
    panStartRef.current = null;
  }, []);

  const endPointer = useCallback((pointerId: number) => {
    pointersRef.current.delete(pointerId);
    capturingRef.current.delete(pointerId);
    const wrap = wrapRef.current;
    if (wrap?.hasPointerCapture(pointerId)) {
      try {
        wrap.releasePointerCapture(pointerId);
      } catch {
        /* already released */
      }
    }

    if (pointersRef.current.size < 2) pinchStartRef.current = null;

    if (pointersRef.current.size === 1) {
      const remaining = [...pointersRef.current.values()][0];
      panStartRef.current = { x: remaining.x, y: remaining.y, vb: { ...vbRef.current } };
    } else {
      panStartRef.current = null;
    }
  }, []);

  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    const ro = new ResizeObserver(() => fit());
    ro.observe(wrap);
    fit();
    return () => ro.disconnect();
  }, [fit, resetKey]);

  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    const onClickCapture = (e: MouseEvent) => {
      if (!draggedRef.current) return;
      e.preventDefault();
      e.stopPropagation();
      draggedRef.current = false;
    };
    wrap.addEventListener("click", onClickCapture, true);
    return () => wrap.removeEventListener("click", onClickCapture, true);
  }, []);

  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      e.stopPropagation();
      zoomAt(e.deltaY > 0 ? 1 / ZOOM_STEP : ZOOM_STEP, e.clientX, e.clientY);
    };
    const prevent = (e: TouchEvent) => e.preventDefault();
    wrap.addEventListener("wheel", onWheel, { passive: false });
    wrap.addEventListener("touchstart", prevent, { passive: false });
    wrap.addEventListener("touchmove", prevent, { passive: false });
    return () => {
      wrap.removeEventListener("wheel", onWheel);
      wrap.removeEventListener("touchstart", prevent);
      wrap.removeEventListener("touchmove", prevent);
    };
  }, [zoomAt]);

  function onPointerDown(e: PointerEvent<HTMLDivElement>) {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    draggedRef.current = false;

    if (pointersRef.current.size === 1) {
      panStartRef.current = { x: e.clientX, y: e.clientY, vb: { ...vbRef.current } };
      pinchStartRef.current = null;
    } else if (pointersRef.current.size === 2) {
      beginPinch();
    }
  }

  function onPointerMove(e: PointerEvent<HTMLDivElement>) {
    if (!pointersRef.current.has(e.pointerId)) return;
    pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const svg = svgRef.current;
    if (!svg) return;

    if (pointersRef.current.size === 2) {
      if (!pinchStartRef.current) beginPinch();
      const start = pinchStartRef.current;
      if (!start) return;
      const pts = [...pointersRef.current.values()];
      const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      if (dist < 8 || start.dist < 8) return;
      draggedRef.current = true;
      const factor = dist / start.dist;
      const fitW = fitVbRef.current.w;
      const nextW = Math.min(fitW, Math.max(fitW / MAX_ZOOM, start.vb.w / factor));
      const k = nextW / start.vb.w;
      const rect = svg.getBoundingClientRect();
      const focus = {
        x: start.vb.x + ((start.cx - rect.left) / rect.width) * start.vb.w,
        y: start.vb.y + ((start.cy - rect.top) / rect.height) * start.vb.h,
      };
      const cx = (pts[0].x + pts[1].x) / 2;
      const cy = (pts[0].y + pts[1].y) / 2;
      vbRef.current = {
        w: nextW,
        h: start.vb.h * k,
        x: focus.x - ((cx - rect.left) / rect.width) * nextW,
        y: focus.y - ((cy - rect.top) / rect.height) * (start.vb.h * k),
      };
      apply();
      return;
    }

    const pan = panStartRef.current;
    if (pointersRef.current.size === 1 && pan) {
      const dx = e.clientX - pan.x;
      const dy = e.clientY - pan.y;
      if (Math.hypot(dx, dy) <= 6) return;
      draggedRef.current = true;
      const wrap = wrapRef.current;
      if (wrap && !capturingRef.current.has(e.pointerId)) {
        try {
          wrap.setPointerCapture(e.pointerId);
          capturingRef.current.add(e.pointerId);
        } catch {
          /* ignore */
        }
      }
      const rect = svg.getBoundingClientRect();
      vbRef.current = {
        ...pan.vb,
        x: pan.vb.x - (dx / rect.width) * pan.vb.w,
        y: pan.vb.y - (dy / rect.height) * pan.vb.h,
      };
      apply();
    }
  }

  function onPointerUp(e: PointerEvent<HTMLDivElement>) {
    endPointer(e.pointerId);
  }

  function onPointerCancel(e: PointerEvent<HTMLDivElement>) {
    // iOS fires pointercancel when we take capture — don't abort an active pan/pinch.
    if (wrapRef.current?.hasPointerCapture(e.pointerId) || capturingRef.current.has(e.pointerId)) {
      return;
    }
    endPointer(e.pointerId);
  }

  function zoomButton(factor: number) {
    const svg = svgRef.current;
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    zoomAt(factor, rect.left + rect.width / 2, rect.top + rect.height / 2);
  }

  return (
    <div className="relative overflow-hidden rounded-2xl border border-border bg-bg-elevated">
      <div
        ref={wrapRef}
        className="relative h-[min(72vh,720px)] w-full touch-none overflow-hidden"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerCancel}
      >
        <svg
          ref={svgRef}
          className="h-full w-full select-none"
          style={{ fontFamily: "var(--font-inter), Inter, sans-serif" }}
          viewBox={`0 0 ${mapWidth} ${mapHeight}`}
          role="group"
          aria-label="Схема зала"
        >
          {children}
        </svg>
      </div>

      <div className="absolute right-3 top-3 z-10 flex flex-col gap-2">
        <button
          type="button"
          onClick={() => zoomButton(ZOOM_STEP)}
          aria-label="Приблизить"
          className="flex size-10 items-center justify-center rounded-xl border border-border-strong bg-bg/90 text-lg font-semibold text-fg backdrop-blur hover:border-accent"
        >
          +
        </button>
        <button
          type="button"
          onClick={() => zoomButton(1 / ZOOM_STEP)}
          aria-label="Отдалить"
          className="flex size-10 items-center justify-center rounded-xl border border-border-strong bg-bg/90 text-lg font-semibold text-fg backdrop-blur hover:border-accent"
        >
          −
        </button>
        <button
          type="button"
          onClick={fit}
          aria-label="Показать схему целиком"
          className="flex size-10 items-center justify-center rounded-xl border border-border-strong bg-bg/90 text-[10px] font-semibold uppercase tracking-wide text-fg backdrop-blur hover:border-accent"
        >
          1×
        </button>
      </div>
    </div>
  );
}
