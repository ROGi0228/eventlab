"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { adminLogin, setAdminToken } from "@/lib/adminAuth";
import { Logo } from "@/components/Logo";

export default function AdminLoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const token = await adminLogin(username, password);
      setAdminToken(token);
      router.push("/admin/bookings");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Не удалось войти");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-svh items-center justify-center px-4 py-8 sm:px-5">
      <div className="w-full max-w-sm">
        <Logo className="mx-auto mb-8 h-8" />
        <form
          onSubmit={onSubmit}
          className="rounded-2xl border border-border bg-bg-elevated p-6"
        >
          <h1 className="font-display text-lg font-bold text-fg">Вход в админку</h1>

          <label className="mt-6 block text-xs font-semibold uppercase tracking-wide text-fg-faint">
            Логин
            <input
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              autoComplete="username"
              required
              className="mt-2 block w-full rounded-xl border border-border-strong bg-bg px-4 py-2.5 text-sm font-normal normal-case tracking-normal text-fg focus:border-accent"
            />
          </label>

          <label className="mt-4 block text-xs font-semibold uppercase tracking-wide text-fg-faint">
            Пароль
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
              required
              className="mt-2 block w-full rounded-xl border border-border-strong bg-bg px-4 py-2.5 text-sm font-normal normal-case tracking-normal text-fg focus:border-accent"
            />
          </label>

          {error && (
            <p role="alert" className="mt-4 text-sm text-red-400">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="mt-6 w-full rounded-full bg-accent px-6 py-3 text-sm font-semibold text-accent-fg hover:bg-accent-hover disabled:opacity-60"
          >
            {loading ? "Входим…" : "Войти"}
          </button>
        </form>
      </div>
    </main>
  );
}
