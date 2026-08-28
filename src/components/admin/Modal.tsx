"use client";

import { useEffect, useId, type ReactNode } from "react";

export function Modal({
  open,
  title,
  children,
  footer,
  onClose,
}: {
  open: boolean;
  title: string;
  children?: ReactNode;
  footer?: ReactNode;
  onClose?: () => void;
}) {
  const titleId = useId();

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose?.();
    };
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[80] flex items-end justify-center p-4 sm:items-center">
      <button
        type="button"
        className="absolute inset-0 bg-black/75"
        aria-label="Закрыть"
        onClick={onClose}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="relative z-10 w-full max-w-md rounded-3xl border border-border bg-bg-elevated p-6 shadow-2xl"
      >
        <h2 id={titleId} className="font-display text-xl font-semibold leading-snug text-fg">
          {title}
        </h2>
        {children && <div className="mt-3 text-sm text-fg-muted">{children}</div>}
        {footer && <div className="mt-6 flex flex-col gap-2">{footer}</div>}
      </div>
    </div>
  );
}

export type NameField = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  required?: boolean;
};

export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel,
  cancelLabel = "Отмена",
  tone = "accent",
  busy = false,
  nameFields,
  onConfirm,
  onCancel,
}: {
  open: boolean;
  title: string;
  description: string;
  confirmLabel: string;
  cancelLabel?: string;
  tone?: "accent" | "danger";
  busy?: boolean;
  nameFields?: NameField[];
  onConfirm: () => void;
  onCancel: () => void;
}) {
  const nameMissing = Boolean(nameFields?.some((f) => f.required && !f.value.trim()));

  return (
    <Modal
      open={open}
      title={title}
      onClose={busy ? undefined : onCancel}
      footer={
        <>
          <button
            type="button"
            onClick={onConfirm}
            disabled={busy || nameMissing}
            className={`w-full rounded-xl px-4 py-3 text-sm font-semibold disabled:opacity-50 ${
              tone === "danger"
                ? "bg-red-500 text-white hover:bg-red-400"
                : "bg-accent text-accent-fg hover:bg-accent-hover"
            }`}
          >
            {busy ? "Сохранение…" : confirmLabel}
          </button>
          <button
            type="button"
            onClick={onCancel}
            disabled={busy}
            className="w-full rounded-xl border border-border-strong px-4 py-3 text-sm font-medium text-fg-muted hover:text-fg disabled:opacity-50"
          >
            {cancelLabel}
          </button>
        </>
      }
    >
      <p>{description}</p>
      {nameFields && nameFields.length > 0 && (
        <div className="mt-4 flex max-h-64 flex-col gap-3 overflow-y-auto pr-1">
          {nameFields.map((field, i) => (
            <label
              key={i}
              className="block text-xs font-semibold uppercase tracking-wide text-fg-faint"
            >
              {field.label}
              <input
                value={field.value}
                onChange={(e) => field.onChange(e.target.value)}
                required={field.required}
                autoFocus={i === 0}
                placeholder="Как будет на билете"
                autoComplete="name"
                className="mt-2 block w-full rounded-xl border border-border-strong bg-bg px-4 py-2.5 text-sm font-normal normal-case tracking-normal text-fg focus:border-accent"
              />
            </label>
          ))}
        </div>
      )}
    </Modal>
  );
}
