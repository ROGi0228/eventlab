import type { Metadata, Viewport } from "next";

export const metadata: Metadata = {
  title: "Админка — EventLab",
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <div className="min-h-svh bg-bg text-fg">{children}</div>;
}
