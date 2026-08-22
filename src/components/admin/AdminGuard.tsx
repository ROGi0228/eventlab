"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { adminFetch, clearAdminToken, getAdminToken } from "@/lib/adminAuth";

export function AdminGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [status, setStatus] = useState<"checking" | "ok">("checking");

  useEffect(() => {
    let cancelled = false;

    async function check() {
      const token = getAdminToken();
      if (!token) {
        router.replace("/admin/login");
        return;
      }
      const res = await adminFetch("/api/admin/me");
      if (cancelled) return;
      if (!res.ok) {
        clearAdminToken();
        router.replace("/admin/login");
        return;
      }
      setStatus("ok");
    }

    check();
    return () => {
      cancelled = true;
    };
  }, [router]);

  if (status === "checking") {
    return (
      <div className="flex min-h-svh items-center justify-center">
        <p className="text-sm text-fg-muted">Проверяем доступ…</p>
      </div>
    );
  }

  return <>{children}</>;
}
