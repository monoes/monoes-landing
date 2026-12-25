"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

/** Keeps the request within reach once the opening is gone, and steps aside when the offer itself is on screen. */
export function StickyAsk({ name, href }: { name: string; href: string }) {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const seen = new Map<Element, boolean>();
    const watch = [document.querySelector(".wk-hero"), document.querySelector(".wk-bench"), document.querySelector(".wk-offer"), document.querySelector(".lp-footer")].filter((e) => e !== null);
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => seen.set(e.target, e.isIntersecting));
      setShow(watch.every((e) => seen.get(e) === false));
    });
    watch.forEach((e) => io.observe(e));
    return () => io.disconnect();
  }, []);
  return (
    <div className="wk-sticky" data-show={show || undefined} inert={!show}>
      <p>
        <b>{name}</b> <span>starts with one day, $3,000, paid after delivery</span>
      </p>
      <Link className="btn btn-primary" href={href} data-cta="sticky-request">
        Request
      </Link>
    </div>
  );
}
