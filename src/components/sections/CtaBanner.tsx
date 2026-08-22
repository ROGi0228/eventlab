import Link from "next/link";
import { Reveal } from "../Reveal";
import { Magnetic } from "../Magnetic";

export function CtaBanner() {
  return (
    <section
      className="bg-accent px-5 pb-16 pt-20 sm:px-8 sm:pb-20 sm:pt-28"
      style={{ clipPath: "polygon(0 8%, 100% 0, 100% 100%, 0 100%)" }}
    >
      <Reveal className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-8 sm:flex-row sm:items-end">
        <div>
          <h2 className="max-w-md font-display text-3xl font-bold leading-tight text-accent-fg sm:text-4xl">
            Готовы к следующему вечеру?
          </h2>
          <p className="mt-3 max-w-sm text-sm text-accent-fg/70 sm:text-base">
            Новые мероприятия появляются в афише каждую неделю.
          </p>
        </div>
        <Magnetic>
          <Link
            href="/afisha"
            className="inline-block shrink-0 rounded-full bg-accent-fg px-7 py-3.5 text-sm font-semibold text-accent hover:bg-black"
          >
            Смотреть афишу
          </Link>
        </Magnetic>
      </Reveal>
    </section>
  );
}
