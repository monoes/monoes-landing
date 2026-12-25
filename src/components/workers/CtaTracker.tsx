"use client";

import { useEffect } from "react";

type Gtag = (command: "event", name: string, params: Record<string, string>) => void;

/** Reports clicks on anything marked data-cta, so pages can be compared by the requests they bring. */
export function CtaTracker() {
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const el = (e.target as Element | null)?.closest<HTMLElement>("[data-cta]");
      const gtag = (window as unknown as { gtag?: Gtag }).gtag;
      if (el && gtag) gtag("event", "cta_click", { cta: el.dataset.cta!, page: location.pathname });
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);
  return null;
}
