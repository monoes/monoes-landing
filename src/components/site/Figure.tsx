"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Plays the CSS animations inside it while it is on screen and holds them while it is not.
 * Without JavaScript, in print, or with reduced motion there is no data-play, and the figure shows its finished state.
 */
export function Figure({ className = "", label, children }: { className?: string; label: string; children: React.ReactNode }) {
  const ref = useRef<HTMLElement>(null);
  const [play, setPlay] = useState<"hold" | "run">();

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const io = new IntersectionObserver(([e]) => setPlay(e.isIntersecting ? "run" : "hold"), { threshold: 0.3 });
    io.observe(ref.current!);
    return () => io.disconnect();
  }, []);

  return (
    <figure ref={ref} className={`wp-fig ${className}`} data-play={play} aria-label={label}>
      {children}
    </figure>
  );
}
