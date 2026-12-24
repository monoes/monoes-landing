"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { hero } from "@/content/home";
import type { SunriseScene } from "./plan/SunriseScene";
import { hasWebGL2 } from "./plan/webgl";

export function Hero() {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia();

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      if (!hasWebGL2()) {
        el.dataset.static = "";
        ScrollTrigger.refresh();
        return () => delete el.dataset.static;
      }
      let scene: SunriseScene | null = null;
      let gone = false;
      let onScreen = true;
      const canvas = document.createElement("canvas");
      canvas.className = "hero-canvas";
      canvas.setAttribute("aria-hidden", "true");

      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: el,
          start: "top top",
          end: "bottom bottom",
          scrub: true,
          onUpdate: (self) => scene?.setProgress(self.progress),
        },
      });
      const q = (s: string) => el.querySelector(s);
      tl.to(q(".hero-copy"), { y: -90, autoAlpha: 0, ease: "power1.in", duration: 0.2 }, 0.03)
        .to(q(".hero-sun"), { yPercent: 70, duration: 0.45 }, 0.05)
        // through dusk, not straight to black: fading a pale sky to black turns it grey
        .to(q(".hero-night"), { opacity: 1, duration: 0.16 }, 0.05)
        .fromTo(q(".hero-night"), { backgroundColor: "#c4531b" }, { backgroundColor: "#0d0804", duration: 0.3 }, 0.1)
        .to(q(".hero-shade"), { opacity: 1, duration: 0.3 }, 0.3)
        .fromTo(q(".hero-outro"), { y: 44, autoAlpha: 0 }, { y: 0, autoAlpha: 1, ease: "power2.out", duration: 0.2 }, 0.62)
        .set({}, {}, 1);

      const sync = () => scene?.setRunning(onScreen && !document.hidden);
      const visible = new IntersectionObserver((entries) => {
        onScreen = entries[entries.length - 1].isIntersecting;
        sync();
      });
      visible.observe(el);

      // the headline and the sunrise are plain HTML and CSS; the crew joins once the page itself has loaded
      const start = async () => {
        try {
          const { SunriseScene } = await import("./plan/SunriseScene");
          if (gone) return;
          q(".hero-night")!.after(canvas);
          scene = new SunriseScene({
            canvas,
            lite: matchMedia("(pointer: coarse), (max-width: 900px)").matches,
            onReady: () => (el.dataset.ready = ""),
          });
          scene.setProgress(tl.scrollTrigger!.progress);
          await scene.load();
          if (!gone) sync();
        } catch (error) {
          if (gone) return;
          console.error("sunrise scene unavailable", error);
          scene?.dispose();
          scene = null;
          canvas.remove();
          tl.scrollTrigger?.kill();
          tl.pause(0);
          el.dataset.static = "";
          ScrollTrigger.refresh();
        }
      };
      if (document.readyState === "complete") start();
      else window.addEventListener("load", start, { once: true });

      const onMove = (e: PointerEvent) => {
        if (e.pointerType === "mouse") scene?.setPointer((e.clientX / innerWidth) * 2 - 1, (e.clientY / innerHeight) * 2 - 1);
      };
      const onResize = () => scene?.resize();
      el.addEventListener("pointermove", onMove);
      window.addEventListener("resize", onResize);
      document.addEventListener("visibilitychange", sync);

      return () => {
        gone = true;
        visible.disconnect();
        window.removeEventListener("load", start);
        el.removeEventListener("pointermove", onMove);
        window.removeEventListener("resize", onResize);
        document.removeEventListener("visibilitychange", sync);
        scene?.dispose();
        canvas.remove();
        delete el.dataset.ready;
        delete el.dataset.static;
      };
    });

    return () => mm.revert();
  }, []);

  return (
    <section ref={root} className="hero" aria-labelledby="hero-title">
      <div className="hero-stick">
        <div className="hero-sun" aria-hidden="true" />
        <div className="hero-night" aria-hidden="true" />
        {/* eslint-disable-next-line @next/next/no-img-element -- images are unoptimized here; only the static layout shows this */}
        <img className="hero-poster" src="/images/sunrise-crew.webp" alt={hero.posterAlt} width={1600} height={900} loading="lazy" />
        <div className="hero-shade" aria-hidden="true" />
        <div className="hero-copy">
          <h1 id="hero-title">
            <span className="hl hl-1">{hero.lead}</span>{" "}
            <span className="hl hl-2">
              <b>{hero.strong}</b> {hero.connector}
            </span>{" "}
            <span className="hl hl-3">
              <b className="accent">{hero.accent}</b>
            </span>
          </h1>
          <p className="hero-sub">{hero.sub}</p>
          <div className="hero-ctas">
            <a className="btn btn-primary" href={hero.primary.href} data-magnetic>
              {hero.primary.label} <span aria-hidden="true">→</span>
            </a>
            <a className="btn btn-line" href={hero.secondary.href} data-magnetic>
              {hero.secondary.label}
            </a>
          </div>
        </div>
        <div className="hero-outro">
          <p className="hero-outro-title">
            {hero.outro.lead} <b>{hero.outro.accent}</b>
          </p>
          <p>{hero.outro.sub}</p>
        </div>
      </div>
    </section>
  );
}
