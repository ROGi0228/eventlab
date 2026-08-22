import Link from "next/link";
import Image from "next/image";

export function Logo({ className = "h-7" }: { className?: string }) {
  return (
    <Link href="/" className="inline-block shrink-0" aria-label="EventLab — на главную">
      <Image
        src="/logo-light-trim.png"
        alt="EventLab"
        width={1825}
        height={654}
        priority
        className={`w-auto ${className}`}
      />
    </Link>
  );
}
