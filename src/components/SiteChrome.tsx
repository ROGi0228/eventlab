"use client";

import { usePathname } from "next/navigation";
import { Header } from "./Header";
import { Footer } from "./Footer";
import { SmoothScroll } from "./SmoothScroll";
import { PageTransition } from "./PageTransition";

/**
 * The admin panel is a separate, self-contained UI (its own header/nav/guard)
 * and must not sit inside the public site's fixed header or ScrollSmoother's
 * transformed scroll container — position:fixed admin UI (modals, dropdowns)
 * would break inside that transformed ancestor, the same way the public
 * header did before this split.
 */
export function SiteChrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isAdmin = pathname?.startsWith("/admin");

  if (isAdmin) {
    return <>{children}</>;
  }

  return (
    <>
      <a href="#content" className="skip-link">
        К содержимому
      </a>
      <Header />
      <SmoothScroll>
        <div aria-hidden="true" className="h-16 shrink-0 sm:h-20" />
        <div id="content" tabIndex={-1} className="flex flex-1 flex-col">
          <PageTransition>{children}</PageTransition>
        </div>
        <Footer />
      </SmoothScroll>
    </>
  );
}
