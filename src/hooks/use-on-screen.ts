import { useEffect, useState, type RefObject } from "react";

/** True while the element is on screen. Stays false for visitors who asked for reduced motion, so nothing starts by itself. */
export function useOnScreen(ref: RefObject<HTMLElement | null>, threshold = 0.4) {
  const [on, setOn] = useState(false);
  useEffect(() => {
    if (!ref.current || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const io = new IntersectionObserver(([e]) => setOn(e.isIntersecting), { threshold });
    io.observe(ref.current);
    return () => io.disconnect();
  }, [ref, threshold]);
  return on;
}
