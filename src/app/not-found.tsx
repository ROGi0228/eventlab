import Link from "next/link";
import { Sparkle } from "@/components/Sparkle";

export default function NotFound() {
  return (
    <main className="flex flex-1 items-center justify-center px-5 py-24 text-center sm:px-8">
      <div>
        <Sparkle className="mx-auto mb-6 size-6 text-accent" />
        <p className="font-display text-6xl font-bold text-fg sm:text-7xl">
          404
        </p>
        <h1 className="mt-4 font-display text-xl font-bold text-fg sm:text-2xl">
          Такой страницы не нашлось
        </h1>
        <p className="mt-3 max-w-sm text-sm text-fg-muted sm:text-base">
          Возможно, мероприятие уже прошло или ссылка устарела — загляните
          в афишу, там всегда актуальный список.
        </p>
        <Link
          href="/afisha"
          className="mt-8 inline-block rounded-full bg-accent px-7 py-3.5 text-sm font-semibold text-accent-fg hover:bg-accent-hover"
        >
          Смотреть афишу
        </Link>
      </div>
    </main>
  );
}
