import type { Metadata } from "next";
import { Unbounded, Inter, Oswald } from "next/font/google";
import { SiteChrome } from "@/components/SiteChrome";
import "./globals.css";

const unbounded = Unbounded({
  variable: "--font-unbounded",
  subsets: ["latin", "cyrillic"],
  weight: ["500", "600", "700", "800"],
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin", "cyrillic"],
});

const oswald = Oswald({
  variable: "--font-oswald",
  subsets: ["latin", "cyrillic"],
  weight: ["600", "700"],
});

export const metadata: Metadata = {
  title: "EventLab — события, на которые стоит выбраться",
  description:
    "EventLab организует стендап-шоу, концерты и музыкальные тренинги в Корее. Выбирайте место на схеме зала и бронируйте за минуту.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="ru"
      className={`${unbounded.variable} ${inter.variable} ${oswald.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-bg text-fg font-sans">
        <SiteChrome>{children}</SiteChrome>
      </body>
    </html>
  );
}
