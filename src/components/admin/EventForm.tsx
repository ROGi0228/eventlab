"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import Image from "next/image";
import { FORMAT_LABELS, type EventFormat } from "@/data/events";
import {
  fetchAdminHallLayouts,
  uploadAdminImage,
  type AdminEventDetail,
  type EventInput,
  type HallLayoutOption,
} from "@/lib/adminEvents";

const FORMATS: EventFormat[] = ["standup", "concert", "training"];

function toInputProps<T extends EventInput>(
  value: T,
  setValue: React.Dispatch<React.SetStateAction<T>>
) {
  return function field<K extends keyof T>(key: K) {
    return {
      value: value[key] as unknown as string,
      onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
        setValue((prev) => ({ ...prev, [key]: e.target.value })),
    };
  };
}

const labelClass = "block text-xs font-semibold uppercase tracking-wide text-fg-faint";
const inputClass =
  "mt-2 block w-full rounded-xl border border-border-strong bg-bg px-4 py-2.5 text-sm font-normal normal-case tracking-normal text-fg focus:border-accent";

export function EventForm({
  initial,
  onSubmit,
  submitLabel,
}: {
  initial?: AdminEventDetail;
  onSubmit: (input: EventInput) => Promise<void>;
  submitLabel: string;
}) {
  const [value, setValue] = useState<EventInput>({
    title: initial?.title ?? "",
    description: initial?.description ?? "",
    format: initial?.format ?? "standup",
    venue: initial?.venue ?? "",
    address: initial?.address ?? "",
    eventDate: initial?.event_date.slice(0, 10) ?? "",
    eventTime: initial?.event_time.slice(0, 5) ?? "",
    imageUrl: initial?.image_url ?? null,
    ticketTemplateUrl: initial?.ticket_template_url ?? null,
    tagVariant: initial?.tag_variant ?? "dark",
    status: initial?.status ?? "upcoming",
  });
  const field = toInputProps(value, setValue);

  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [layouts, setLayouts] = useState<HallLayoutOption[]>([]);

  const canEditSeating = !initial || !initial.hasBookings;
  const [regenerateSeating, setRegenerateSeating] = useState(!initial);
  const [layoutId, setLayoutId] = useState(initial?.hall_layout_id ?? "");
  const [prices, setPrices] = useState<Record<string, number>>(() => {
    const next: Record<string, number> = {};
    for (const z of initial?.zones ?? []) next[z.name] = z.price_krw;
    return next;
  });

  useEffect(() => {
    fetchAdminHallLayouts()
      .then((data) => {
        setLayouts(data);
        setLayoutId((current) => current || (!initial && data[0] ? data[0].id : current));
      })
      .catch((err) => setError(err instanceof Error ? err.message : "Не удалось загрузить схемы"));
  }, [initial]);

  const selectedLayout = useMemo(
    () => layouts.find((l) => l.id === layoutId) ?? null,
    [layouts, layoutId]
  );

  // Reset the price inputs to match the selected layout's zones. Done during
  // render (rather than in an effect) to avoid an extra render with stale
  // prices flashing before the reset takes effect.
  const pricesKey = `${regenerateSeating}:${selectedLayout?.id ?? ""}`;
  const [appliedPricesKey, setAppliedPricesKey] = useState(pricesKey);
  if (regenerateSeating && selectedLayout && pricesKey !== appliedPricesKey) {
    setAppliedPricesKey(pricesKey);
    const next: Record<string, number> = {};
    for (const name of selectedLayout.zones) next[name] = prices[name] ?? 0;
    setPrices(next);
  }

  async function onFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError(null);
    try {
      const url = await uploadAdminImage(file);
      setValue((prev) => ({ ...prev, imageUrl: url }));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Не удалось загрузить фото");
    } finally {
      setUploading(false);
    }
  }

  async function onTicketTemplateChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError(null);
    try {
      const url = await uploadAdminImage(file);
      setValue((prev) => ({ ...prev, ticketTemplateUrl: url }));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Не удалось загрузить шаблон билета");
    } finally {
      setUploading(false);
    }
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    if (regenerateSeating && !layoutId) {
      setError("Выберите схему зала");
      return;
    }
    setSubmitting(true);
    try {
      const payload: EventInput = {
        ...value,
        seating: regenerateSeating ? { hallLayoutId: layoutId, prices } : undefined,
      };
      await onSubmit(payload);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Не удалось сохранить");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="max-w-2xl">
      <div className="grid gap-5">
        <label className={labelClass}>
          Название
          <input {...field("title")} required className={inputClass} />
        </label>

        <label className={labelClass}>
          Описание
          <textarea {...field("description")} rows={4} className={inputClass} />
        </label>

        <div className="grid gap-5 sm:grid-cols-2">
          <label className={labelClass}>
            Формат
            <select {...field("format")} className={inputClass}>
              {FORMATS.map((f) => (
                <option key={f} value={f}>
                  {FORMAT_LABELS[f]}
                </option>
              ))}
            </select>
          </label>

          <label className={labelClass}>
            Площадка
            <input {...field("venue")} required className={inputClass} />
          </label>

          <label className={labelClass}>
            Адрес
            <input {...field("address")} className={inputClass} />
          </label>

          <label className={labelClass}>
            Дата
            <input type="date" {...field("eventDate")} required className={inputClass} />
          </label>

          <label className={labelClass}>
            Время
            <input type="time" {...field("eventTime")} required className={inputClass} />
          </label>

          <label className={labelClass}>
            Цвет бейджа
            <select {...field("tagVariant")} className={inputClass}>
              <option value="dark">Тёмный</option>
              <option value="accent">Акцентный (жёлтый)</option>
            </select>
          </label>

          <label className={labelClass}>
            Статус
            <select {...field("status")} className={inputClass}>
              <option value="upcoming">Предстоящее</option>
              <option value="past">Прошедшее</option>
              <option value="cancelled">Отменено</option>
            </select>
          </label>
        </div>

        <div>
          <p className={labelClass} id="poster-label">
            Афиша
          </p>
          {value.imageUrl && (
            <div className="relative mt-2 h-40 w-32 overflow-hidden rounded-xl border border-border">
              <Image src={value.imageUrl} alt="Превью афиши" fill className="object-cover" />
            </div>
          )}
          <input
            type="file"
            accept="image/*"
            aria-labelledby="poster-label"
            onChange={onFileChange}
            disabled={uploading}
            className="mt-3 block w-full text-sm text-fg-muted"
          />
          {uploading && <p className="mt-1 text-xs text-fg-faint">Загружаем…</p>}
        </div>

        <div>
          <p className={labelClass} id="ticket-template-label">
            Шаблон билета
          </p>
          {value.ticketTemplateUrl && (
            <div className="relative mt-2 h-28 w-full max-w-md overflow-hidden rounded-xl border border-border bg-white">
              <Image
                src={value.ticketTemplateUrl}
                alt="Превью шаблона билета"
                fill
                className="object-contain"
              />
            </div>
          )}
          <input
            type="file"
            accept="image/*"
            aria-labelledby="ticket-template-label"
            onChange={onTicketTemplateChange}
            disabled={uploading}
            className="mt-3 block w-full text-sm text-fg-muted"
          />
          <p className="mt-1 text-xs text-fg-faint">
            Свой макет на концерт: QR и данные билета встанут в пустую правую часть.
          </p>
        </div>

        <div className="rounded-xl border border-border p-4">
          <p className={labelClass}>Схема зала</p>
          {!canEditSeating ? (
            <p className="mt-3 text-sm text-fg-muted">
              Есть активные брони — схему зала менять нельзя. Текущие зоны:{" "}
              {initial?.zones.map((z) => `${z.name} — ${z.price_krw.toLocaleString("ru-RU")} ₩`).join(", ")}
            </p>
          ) : (
            <>
              {initial && (
                <label className="mt-3 mb-4 flex flex-wrap items-center gap-2 text-sm text-fg">
                  <input
                    type="checkbox"
                    checked={regenerateSeating}
                    onChange={(e) => setRegenerateSeating(e.target.checked)}
                  />
                  Пересоздать места по схеме
                  {initial.zones.length > 0 && (
                    <span className="text-fg-faint">
                      (сейчас:{" "}
                      {initial.zones
                        .map((z) => `${z.name} — ${z.price_krw.toLocaleString("ru-RU")} ₩`)
                        .join(", ")}
                      )
                    </span>
                  )}
                </label>
              )}
              {regenerateSeating && (
                <div className="mt-3 grid gap-4">
                  <label className={labelClass}>
                    Схема из списка
                    <select
                      value={layoutId}
                      onChange={(e) => setLayoutId(e.target.value)}
                      required
                      className={inputClass}
                    >
                      <option value="" disabled>
                        Выберите схему
                      </option>
                      {layouts.map((layout) => (
                        <option key={layout.id} value={layout.id}>
                          {layout.name} ({layout.floors.join(", ")})
                        </option>
                      ))}
                    </select>
                  </label>
                  {selectedLayout && (
                    <div className="grid gap-4 sm:grid-cols-2">
                      {selectedLayout.zones.map((zoneName) => (
                        <label key={zoneName} className={labelClass}>
                          Цена {zoneName}, ₩
                          <input
                            type="number"
                            min={0}
                            value={prices[zoneName] ?? 0}
                            onChange={(e) =>
                              setPrices((prev) => ({
                                ...prev,
                                [zoneName]: Number(e.target.value),
                              }))
                            }
                            className={inputClass}
                          />
                        </label>
                      ))}
                    </div>
                  )}
                  <p className="text-xs text-fg-faint">
                    Конструктор схем в админке появится позже — пока выбираем готовую раскладку.
                  </p>
                </div>
              )}
            </>
          )}
        </div>

        {error && (
          <p role="alert" className="rounded-xl border border-red-900 bg-red-950/40 px-4 py-3 text-sm text-red-300">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={submitting || uploading}
          className="w-full rounded-full bg-accent px-6 py-3 text-sm font-semibold text-accent-fg hover:bg-accent-hover disabled:opacity-60 sm:w-fit"
        >
          {submitting ? "Сохраняем…" : submitLabel}
        </button>
      </div>
    </form>
  );
}
