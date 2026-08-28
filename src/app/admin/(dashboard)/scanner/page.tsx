"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import jsQR from "jsqr";
import { scanTicket, formatSeatFloors, type TicketScanBooking, type TicketScanResult } from "@/lib/adminBookings";
import { formatDateLabel, formatTimeLabel } from "@/lib/date";
import { formatSeatList, formatZoneList } from "@/lib/seats";
import { Modal } from "@/components/admin/Modal";

const RESULT_COPY: Record<TicketScanResult, { title: string; tone: "ok" | "warn" | "bad" }> = {
  ok: { title: "Проход разрешён", tone: "ok" },
  already_used: { title: "Билет уже использован", tone: "bad" },
  not_found: { title: "Билет не найден", tone: "bad" },
  cancelled: { title: "Билет отменён", tone: "bad" },
  not_paid: { title: "Оплата не подтверждена", tone: "warn" },
};

function seatsLine(booking: TicketScanBooking) {
  return formatSeatList(booking.seats);
}

export default function AdminScannerPage() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const scanningRef = useRef(false);
  const lastCodeRef = useRef<string | null>(null);
  const lastAtRef = useRef(0);
  const lockedRef = useRef(false);

  const [cameraError, setCameraError] = useState<string | null>(null);
  const [manual, setManual] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<TicketScanResult | null>(null);
  const [booking, setBooking] = useState<TicketScanBooking | null>(null);
  const busyRef = useRef(false);

  const runScan = useCallback(async (code: string) => {
    const trimmed = code.trim();
    if (!trimmed || busyRef.current || lockedRef.current) return;
    const now = Date.now();
    if (lastCodeRef.current === trimmed && now - lastAtRef.current < 2500) return;
    lastCodeRef.current = trimmed;
    lastAtRef.current = now;

    busyRef.current = true;
    lockedRef.current = true;
    setBusy(true);
    setError(null);
    try {
      const data = await scanTicket(trimmed);
      setResult(data.result);
      setBooking(data.booking ?? null);
    } catch (err) {
      lockedRef.current = false;
      setResult(null);
      setBooking(null);
      setError(err instanceof Error ? err.message : "Не удалось проверить билет");
    } finally {
      busyRef.current = false;
      setBusy(false);
    }
  }, []);

  function scanNext() {
    lockedRef.current = false;
    lastCodeRef.current = null;
    lastAtRef.current = 0;
    setResult(null);
    setBooking(null);
    setError(null);
    setManual("");
  }

  useEffect(() => {
    if (result) {
      scanningRef.current = false;
      streamRef.current?.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
      return;
    }

    let cancelled = false;
    scanningRef.current = true;

    async function startCamera() {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: "environment" } },
          audio: false,
        });
        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = stream;
        const video = videoRef.current;
        if (!video) return;
        video.srcObject = stream;
        await video.play();
        tick();
      } catch {
        if (!cancelled) {
          setCameraError("Камера недоступна. Введите код вручную или загрузите фото QR.");
        }
      }
    }

    function tick() {
      if (!scanningRef.current) return;
      if (lockedRef.current || busyRef.current) {
        requestAnimationFrame(tick);
        return;
      }
      const video = videoRef.current;
      const canvas = canvasRef.current;
      if (video && canvas && video.readyState >= 2) {
        const w = video.videoWidth;
        const h = video.videoHeight;
        if (w && h) {
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext("2d", { willReadFrequently: true });
          if (ctx) {
            ctx.drawImage(video, 0, 0, w, h);
            const image = ctx.getImageData(0, 0, w, h);
            const qr = jsQR(image.data, w, h, { inversionAttempts: "dontInvert" });
            if (qr?.data) void runScan(qr.data);
          }
        }
      }
      requestAnimationFrame(tick);
    }

    startCamera();

    return () => {
      cancelled = true;
      scanningRef.current = false;
      streamRef.current?.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    };
  }, [runScan, result]);

  function onManualSubmit(e: React.FormEvent) {
    e.preventDefault();
    void runScan(manual);
  }

  async function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    const bitmap = await createImageBitmap(file);
    const canvas = document.createElement("canvas");
    canvas.width = bitmap.width;
    canvas.height = bitmap.height;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.drawImage(bitmap, 0, 0);
    const image = ctx.getImageData(0, 0, bitmap.width, bitmap.height);
    const qr = jsQR(image.data, bitmap.width, bitmap.height);
    if (qr?.data) void runScan(qr.data);
    else setError("QR на фото не распознан");
  }

  const copy = result ? RESULT_COPY[result] : null;

  return (
    <div className="mx-auto max-w-md">
      <h1 className="font-display text-2xl font-bold text-fg">Сканер</h1>
      <p className="mt-2 text-sm text-fg-muted">
        Наведите камеру на QR билета. Результат откроется поверх экрана.
      </p>

      <div className="relative mt-5 overflow-hidden rounded-2xl border border-border bg-black sm:mt-6">
        <video
          ref={videoRef}
          className="aspect-square max-h-[52dvh] w-full object-cover sm:aspect-[3/4] sm:max-h-none"
          playsInline
          muted
          aria-label="Камера для сканирования QR-билета"
        />
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <div className="h-48 w-48 rounded-2xl border-2 border-accent/80" />
        </div>
        <canvas ref={canvasRef} className="hidden" />
      </div>

      {cameraError && <p className="mt-3 text-sm text-fg-muted">{cameraError}</p>}

      <form onSubmit={onManualSubmit} className="mt-4 flex gap-2">
        <label className="min-w-0 flex-1">
          <span className="sr-only">Код билета</span>
          <input
            value={manual}
            onChange={(e) => setManual(e.target.value)}
            placeholder="Код вручную"
            autoComplete="off"
            className="w-full rounded-xl border border-border-strong bg-bg px-4 py-2.5 text-sm text-fg focus:border-accent"
          />
        </label>
        <button
          type="submit"
          disabled={busy || !manual.trim()}
          className="rounded-xl bg-accent px-4 py-2.5 text-sm font-semibold text-accent-fg disabled:opacity-50"
        >
          Проверить
        </button>
      </form>

      <label className="mt-3 block text-sm text-fg-muted">
        <span className="cursor-pointer underline hover:text-fg">Загрузить фото QR</span>
        <input type="file" accept="image/*" capture="environment" onChange={onFile} className="hidden" />
      </label>

      {error && (
        <p role="alert" className="mt-4 rounded-xl border border-red-900 bg-red-950/40 px-4 py-3 text-sm text-red-300">
          {error}
        </p>
      )}

      {copy && (
        <Modal
          open
          title={copy.title}
          onClose={scanNext}
          footer={
            <button
              type="button"
              onClick={scanNext}
              className={`w-full rounded-xl px-4 py-3 text-sm font-semibold ${
                copy.tone === "ok"
                  ? "bg-accent text-accent-fg hover:bg-accent-hover"
                  : "bg-fg text-bg hover:opacity-90"
              }`}
            >
              Следующий билет
            </button>
          }
        >
          {booking ? (
            <div className="space-y-1">
              <p className="font-medium text-fg">{booking.event_title}</p>
              <p>
                {formatDateLabel(booking.event_date)}, {formatTimeLabel(booking.event_time)}
              </p>
              <p>Места: {seatsLine(booking) || "—"}</p>
              {booking.has_floors && <p>Этаж: {formatSeatFloors(booking.seats)}</p>}
              <p>Сектор: {formatZoneList(booking.seats) || "—"}</p>
              {booking.customer_name && <p>Гость: {booking.customer_name}</p>}
              {result === "already_used" && booking.used_at && (
                <p className="pt-1 text-red-300">
                  Отмечен в{" "}
                  {new Date(booking.used_at).toLocaleString("ru-RU", {
                    day: "2-digit",
                    month: "2-digit",
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </p>
              )}
            </div>
          ) : (
            <p>Проверьте код и попробуйте ещё раз.</p>
          )}
        </Modal>
      )}
    </div>
  );
}
