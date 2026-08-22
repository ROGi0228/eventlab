"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { adminFetch } from "@/lib/adminAuth";

export default function AdminHomePage() {
  const [username, setUsername] = useState<string | null>(null);

  useEffect(() => {
    adminFetch("/api/admin/me")
      .then((res) => res.json())
      .then((data) => setUsername(data.username))
      .catch(() => {});
  }, []);

  return (
    <div>
      <h1 className="font-display text-2xl font-bold text-fg">
        Привет{username ? `, ${username}` : ""}
      </h1>
      <p className="mt-2 max-w-md text-sm text-fg-muted">
        Здесь управление мероприятиями, бронями и билетами.
      </p>

      <div className="mt-10 grid gap-4 sm:grid-cols-3">
        <Link
          href="/admin/events"
          className="rounded-2xl border border-border bg-bg-elevated p-6 hover:border-border-strong"
        >
          <h2 className="font-display text-base font-semibold text-fg">Мероприятия</h2>
          <p className="mt-1.5 text-sm text-fg-muted">
            Создание, редактирование и удаление мероприятий
          </p>
        </Link>
        <Link
          href="/admin/bookings"
          className="rounded-2xl border border-border bg-bg-elevated p-6 hover:border-border-strong"
        >
          <h2 className="font-display text-base font-semibold text-fg">Брони</h2>
          <p className="mt-1.5 text-sm text-fg-muted">
            Список, оплата, отмена и QR-билеты
          </p>
        </Link>
        <Link
          href="/admin/scanner"
          className="rounded-2xl border border-border bg-bg-elevated p-6 hover:border-border-strong"
        >
          <h2 className="font-display text-base font-semibold text-fg">Сканер</h2>
          <p className="mt-1.5 text-sm text-fg-muted">
            Проверка QR-билетов на входе
          </p>
        </Link>
      </div>
    </div>
  );
}
