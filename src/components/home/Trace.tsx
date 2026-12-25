"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { trace, type TraceCase } from "@/content/home";
import { draftingHand } from "@/lib/fonts";
import type { PlanScene } from "./plan/PlanScene";
import { RISE_END, STEPS_END, stepAnchor, timelineAt } from "./plan/timeline";
import { hasWebGL2 } from "./plan/webgl";

const sheetCopy = (c: TraceCase) => ({ label: c.label, steps: c.steps, gateNote: trace.gateNote });

/** Why the section is not live 3D, in the visitor's words, and what a tap can do about it. */
const STILL = {
  motion: { why: "Your device asks websites for less motion, so this is a still picture.", button: "Play the animation" },
  failed: { why: "This browser could not run the live 3D, so this is a recording of it.", button: "Try the live 3D" },
  webgl: { why: "3D graphics are turned off in this browser, so this is a recording.", button: null },
};

export function Trace() {
  const root = useRef<HTMLElement>(null);
  const scene = useRef<PlanScene | null>(null);
  const [activeId, setActiveId] = useState(trace.defaultId);
  const active = trace.cases.find((c) => c.id === activeId) ?? trace.cases[0];
  const activeRef = useRef(active);
  const [still, setStill] = useState<keyof typeof STILL | null>(null);
  /** Times the visitor asked for the animation. Asking outranks the device's motion setting. */
  const [asked, setAsked] = useState(0);
  /** What went wrong, shown small: on a phone nobody can open a console to tell us. */
  const [fault, setFault] = useState("");
  const crashed = useRef(false);
  const scrollTrigger = useRef<ScrollTrigger | null>(null);

  useEffect(() => {
    activeRef.current = active;
    scene.current?.setCopy(sheetCopy(active));
  }, [active]);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    gsap.registerPlugin(ScrollTrigger);
    const steps = Array.from(el.querySelectorAll<HTMLElement>(".step"));
    const rail = Array.from(el.querySelectorAll<HTMLElement>(".trace-rail button"));

    const show = (p: number) => {
      const s = timelineAt(p);
      el.dataset.phase = s.phase;
      steps.forEach((li, i) => {
        li.classList.toggle("active", i <= s.step);
        li.classList.toggle("current", i === s.step);
      });
      const run = ((p - RISE_END) / (STEPS_END - RISE_END)) * rail.length;
      rail.forEach((b, i) => {
        b.style.setProperty("--fill", String(Math.min(1, Math.max(0, run - i))));
        if (i === s.step && s.phase === "steps") b.setAttribute("aria-current", "step");
        else b.removeAttribute("aria-current");
      });
    };

    const holdStill = (why: keyof typeof STILL) => {
      el.dataset.static = why;
      steps.forEach((li) => li.classList.add("active"));
      setStill(why);
      ScrollTrigger.refresh();
    };

    const mm = gsap.matchMedia();

    mm.add({ calm: "(prefers-reduced-motion: reduce)", lively: "(prefers-reduced-motion: no-preference)" }, (context) => {
      setStill(null);
      const why = context.conditions?.calm && !asked ? "motion" : !hasWebGL2() ? "webgl" : null;
      if (why) {
        holdStill(why);
        return () => delete el.dataset.static;
      }
      let gone = false;
      let onScreen = false;
      show(0);

      const st = ScrollTrigger.create({
        trigger: el,
        start: "top top",
        end: "bottom bottom",
        onUpdate: (self) => {
          show(self.progress);
          scene.current?.setProgress(self.progress);
        },
      });
      scrollTrigger.current = st;
      if (asked) {
        // the section just became several screens tall: start at its top
        ScrollTrigger.refresh();
        window.scrollTo({ top: st.start, behavior: "instant" });
      }

      const sync = () => scene.current?.setRunning(onScreen && !document.hidden);
      const visible = new IntersectionObserver((entries) => {
        onScreen = entries[entries.length - 1].isIntersecting;
        sync();
      });
      visible.observe(el);

      // the scene is built a few seconds in, or as soon as the section gets close
      let loading = false;
      let losses = 0;
      let retry = 0;
      const drop = (canvas: HTMLCanvasElement) => {
        canvas.remove();
        scene.current?.dispose();
        scene.current = null;
        delete el.dataset.ready;
      };
      const load = async () => {
        if (loading || gone) return;
        loading = true;
        near.disconnect();
        const canvas = document.createElement("canvas");
        const fail = (error: unknown) => {
          if (gone || !loading) return;
          console.error("paper plan scene unavailable", error);
          crashed.current = true;
          setFault(error instanceof Error ? error.message : String(error));
          drop(canvas);
          holdStill("failed");
        };
        // phones take graphics memory back when they run short; build the scene again, but not forever
        canvas.addEventListener("webglcontextlost", (e) => {
          if (gone || !canvas.isConnected) return;
          crashed.current = true;
          if (++losses > 2) return fail(`graphics context lost ${losses} times ${(e as WebGLContextEvent).statusMessage}`);
          drop(canvas);
          retry = window.setTimeout(() => {
            loading = false;
            near.observe(el);
          }, 600);
        });
        canvas.className = "trace-canvas";
        canvas.setAttribute("aria-hidden", "true");
        try {
          const font = draftingHand.style.fontFamily;
          const [{ PlanScene }] = await Promise.all([import("./plan/PlanScene"), document.fonts.load(`40px ${font}`).catch(() => null)]);
          if (gone) return;
          el.querySelector(".trace-stick")!.prepend(canvas);
          const plan = new PlanScene({
            canvas,
            font,
            copy: sheetCopy(activeRef.current),
            lite: matchMedia("(pointer: coarse), (max-width: 900px)").matches,
            safe: crashed.current,
            onReady: () => (el.dataset.ready = ""),
            onFail: fail,
          });
          scene.current = plan;
          plan.setProgress(st.progress);
          sync();
        } catch (error) {
          fail(error);
        }
      };
      const near = new IntersectionObserver((entries) => entries.some((e) => e.isIntersecting) && load(), { rootMargin: "60% 0px" });
      near.observe(el);
      // usually already set up by then: the hero's entrance is over, and nobody is mid-scroll to feel the work
      const early = window.setTimeout(load, 3500);

      const onMove = (e: PointerEvent) => {
        if (e.pointerType === "mouse") scene.current?.setPointer((e.clientX / innerWidth) * 2 - 1, (e.clientY / innerHeight) * 2 - 1);
      };
      const onResize = () => scene.current?.resize();
      el.addEventListener("pointermove", onMove);
      window.addEventListener("resize", onResize);
      document.addEventListener("visibilitychange", sync);

      return () => {
        gone = true;
        window.clearTimeout(early);
        window.clearTimeout(retry);
        near.disconnect();
        visible.disconnect();
        el.removeEventListener("pointermove", onMove);
        window.removeEventListener("resize", onResize);
        document.removeEventListener("visibilitychange", sync);
        st.kill();
        scrollTrigger.current = null;
        scene.current?.dispose();
        scene.current = null;
        el.querySelector(".trace-canvas")?.remove();
        delete el.dataset.ready;
        delete el.dataset.static;
      };
    });

    return () => mm.revert();
  }, [asked]);

  const jump = (i: number) => {
    const st = scrollTrigger.current;
    if (st) window.scrollTo({ top: st.start + (st.end - st.start) * stepAnchor(i), behavior: "smooth" });
  };

  return (
    <section ref={root} className="trace" data-phase="plan" aria-labelledby="trace-title">
      <div className="trace-stick">
        <div className="trace-scrim" aria-hidden="true" />
        <div className="trace-inner wrap">
          <p className="kicker">{trace.kicker}</p>
          <div className="trace-tabs" role="tablist" aria-label="Example processes">
            {trace.cases.map((c) => (
              <button
                key={c.id}
                type="button"
                role="tab"
                id={`trace-tab-${c.id}`}
                aria-selected={c.id === activeId}
                aria-controls="trace-panel"
                onClick={(e) => {
                  setActiveId(c.id);
                  e.currentTarget.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
                }}
              >
                {c.label}
              </button>
            ))}
          </div>
          <div id="trace-panel" role="tabpanel" aria-labelledby={`trace-tab-${activeId}`}>
            <h2 id="trace-title" key={activeId} className="trace-swap">
              <span>{active.title[0]}</span> <b>{active.title[1]}</b>
            </h2>
            <p className="trace-note">{active.note}</p>
          </div>
          {still && still !== "motion" ? (
            <video className="trace-poster" src="/videos/paper-plan.mp4" aria-label={trace.posterAlt} width={800} height={600} autoPlay muted loop playsInline controls />
          ) : (
            // eslint-disable-next-line @next/next/no-img-element -- images are unoptimized here; only the static layout shows this
            <img className="trace-poster" src="/images/paper-plan.jpg" alt={trace.posterAlt} width={1600} height={900} loading="lazy" />
          )}
          {still && (
            <div className="trace-still">
              {STILL[still].button && (
                <button type="button" className="btn btn-primary" onClick={() => setAsked((n) => n + 1)}>
                  {STILL[still].button}
                </button>
              )}
              <p>
                {STILL[still].why}
                {still === "failed" && fault && <small>Reason: {fault}</small>}
              </p>
            </div>
          )}
          <ol className="trace-track">
            {active.steps.map((s, i) => (
              <li key={i} className="step">
                <div key={activeId} className="trace-swap">
                  <h3>{s.name}</h3>
                  <p>{s.body}</p>
                  {s.gate && <span className="gate-tag">{trace.gateNote}</span>}
                </div>
              </li>
            ))}
          </ol>
          <div className="trace-rail" role="group" aria-label="Jump to a step">
            {active.steps.map((s, i) => (
              <button key={i} type="button" onClick={() => jump(i)}>
                {s.name}
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
