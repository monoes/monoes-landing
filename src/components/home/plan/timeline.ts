/** Scroll choreography for the paper-plan scene. Pure: progress in, phase numbers out. */

export const STEP_COUNT = 5;
/** The process is inked on the sheet until here… */
export const DRAW_END = 0.1;
/** …then the drawings stand up until here… */
export const RISE_END = 0.2;
/** …then the five steps run, and the sun comes up over what is left. */
export const STEPS_END = 0.9;
/** Share of each step spent walking to the station. */
export const WALK_SHARE = 0.4;

const STEP_LEN = (STEPS_END - RISE_END) / STEP_COUNT;

export const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
/** 0..1 position of x between a and b, clamped. */
export const span = (x: number, a: number, b: number) => clamp01((x - a) / (b - a));
export const smooth = (t: number) => t * t * (3 - 2 * t);
export const ease = (x: number, a: number, b: number) => smooth(span(x, a, b));

export type ScenePhase = "plan" | "steps" | "done";

export interface TimelineState {
  phase: ScenePhase;
  draw: number;
  rise: number;
  /** Step being executed, -1 before the first one starts. */
  step: number;
  walk: number;
  work: number;
  finale: number;
}

export function timelineAt(progress: number): TimelineState {
  const p = clamp01(progress);
  const raw = (p - RISE_END) / STEP_LEN;
  const step = raw < 0 ? -1 : Math.min(STEP_COUNT - 1, Math.floor(raw + 1e-9));
  const local = step < 0 ? 0 : clamp01(raw - step);
  return {
    phase: step < 0 ? "plan" : p >= STEPS_END ? "done" : "steps",
    draw: span(p, 0, DRAW_END),
    rise: span(p, DRAW_END, RISE_END),
    step,
    walk: step < 0 ? 0 : clamp01(local / WALK_SHARE),
    work: step < 0 ? 0 : span(local, WALK_SHARE, 1),
    finale: span(p, STEPS_END, 1),
  };
}

/** Progress at which a step's work is well under way: where "jump to step" lands. */
export const stepAnchor = (i: number) => RISE_END + (i + WALK_SHARE + (1 - WALK_SHARE) * 0.45) * STEP_LEN;
