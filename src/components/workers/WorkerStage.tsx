"use client";

import { useEffect, useRef, useState } from "react";
import { hasWebGL2 } from "@/components/home/plan/webgl";
import type { Job, JobState, WorkScene } from "./scene/WorkScene";

export interface StageWorker {
  name: string;
  caseTitle: string;
  steps: { name: string; log: string }[];
  gate: { step: number; ask: string; rejected: string };
  motion: { act: Job["act"]; cards: string[]; result: string };
}

const jobOf = (w: StageWorker, tint: number): Job => ({
  act: w.motion.act,
  cards: w.motion.cards as Job["cards"],
  result: w.motion.result,
  gate: w.gate.step,
  tint,
});

/**
 * A worker doing one case, live. The canvas fills the nearest positioned parent; the slip shows what the worker writes
 * down and asks the visitor to decide when the case gets there. Without WebGL or with reduced motion the picture stays
 * and the slip is stepped by hand.
 */
export function WorkerStage({ set, worker, tint = 0, poster }: { set: string; worker: StageWorker; tint?: number; poster: string }) {
  const root = useRef<HTMLDivElement>(null);
  const scene = useRef<WorkScene | null>(null);
  const job = useRef(jobOf(worker, tint));
  const [state, setState] = useState<JobState>({ step: 0, waiting: false, verdict: "none" });
  const [live, setLive] = useState(false);

  useEffect(() => {
    const el = root.current;
    if (!el || !matchMedia("(prefers-reduced-motion: no-preference)").matches || !hasWebGL2()) return;
    let gone = false;
    let onScreen = false;
    let started = false;
    const canvas = document.createElement("canvas");
    canvas.className = "wk-canvas";
    canvas.setAttribute("aria-hidden", "true");

    const sync = () => scene.current?.setRunning(onScreen && !document.hidden);
    const start = async () => {
      started = true;
      try {
        const { WorkScene } = await import("./scene/WorkScene");
        if (gone) return;
        el.prepend(canvas);
        scene.current = new WorkScene({
          canvas,
          set,
          job: job.current,
          lite: matchMedia("(pointer: coarse), (max-width: 900px)").matches,
          onReady: () => setLive(true),
          onState: setState,
        });
        await scene.current.load();
        if (!gone) sync();
      } catch (error) {
        if (gone) return;
        console.error("worker scene unavailable", error);
        scene.current?.dispose();
        scene.current = null;
        canvas.remove();
        setLive(false);
      }
    };
    const near = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting) || started) return;
        near.disconnect();
        if (document.readyState === "complete") start();
        else window.addEventListener("load", start, { once: true });
      },
      { rootMargin: "60%" },
    );
    const visible = new IntersectionObserver((entries) => {
      onScreen = entries[entries.length - 1].isIntersecting;
      sync();
    });
    near.observe(el);
    visible.observe(el);

    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "mouse") scene.current?.setPointer((e.clientX / innerWidth) * 2 - 1, (e.clientY / innerHeight) * 2 - 1);
    };
    const onResize = () => scene.current?.resize();
    window.addEventListener("pointermove", onMove);
    window.addEventListener("resize", onResize);
    document.addEventListener("visibilitychange", sync);
    return () => {
      gone = true;
      near.disconnect();
      visible.disconnect();
      window.removeEventListener("load", start);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", sync);
      scene.current?.dispose();
      scene.current = null;
      canvas.remove();
    };
  }, [set]);

  // another worker of the same department takes over the desk
  useEffect(() => {
    const next = jobOf(worker, tint);
    if (JSON.stringify(next) === JSON.stringify(job.current)) return;
    job.current = next;
    setState({ step: 0, waiting: false, verdict: "none" });
    scene.current?.setJob(next);
  }, [worker, tint]);

  const { step, verdict } = state;
  const asking = step === worker.gate.step && verdict === "none";
  const go = (i: number) => {
    if (scene.current) scene.current.goTo(i);
    else setState({ step: i, waiting: false, verdict: i > worker.gate.step ? "approved" : "none" });
  };
  const answer = (ok: boolean) => {
    if (scene.current) scene.current.answer(ok);
    else setState({ step, waiting: false, verdict: ok ? "approved" : "rejected" });
  };
  const line = verdict === "rejected" ? worker.gate.rejected : verdict === "approved" && step === worker.gate.step ? (step < 4 ? "Approved. Carrying on." : "Approved. Case closed, with your name on the decision.") : worker.steps[step].log;

  return (
    <div className="wk-stage" ref={root} data-live={live || undefined}>
      {/* eslint-disable-next-line @next/next/no-img-element -- images are unoptimized here */}
      <img className="wk-poster" src={poster} alt="" width={1440} height={960} />
      <div className="wk-slip" data-asking={asking || undefined}>
        <p className="wk-slip-case">
          <span>Example case</span> {worker.caseTitle}
        </p>
        <ol className="wk-ticks">
          {worker.steps.map((s, i) => (
            <li key={s.name}>
              <button type="button" onClick={() => go(i)} aria-current={i === step ? "step" : undefined} data-done={i < step || undefined}>
                <span>{s.name}</span>
              </button>
            </li>
          ))}
        </ol>
        <div className="wk-line" aria-live="polite">
          {asking ? (
            <>
              <p>{worker.gate.ask}</p>
              <div className="wk-answers">
                <button type="button" onClick={() => answer(true)}>
                  Approve
                </button>
                <button type="button" onClick={() => answer(false)}>
                  Send back
                </button>
              </div>
            </>
          ) : (
            <p key={`${step}${verdict}`} className="wk-log">
              {line}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
