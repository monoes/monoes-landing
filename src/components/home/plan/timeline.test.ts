import test from "node:test";
import assert from "node:assert/strict";
import { DRAW_END, RISE_END, STEPS_END, STEP_COUNT, stepAnchor, timelineAt } from "./timeline.ts";

test("starts as an undrawn plan and ends finished", () => {
  assert.deepEqual(timelineAt(0), { phase: "plan", draw: 0, rise: 0, step: -1, walk: 0, work: 0, finale: 0 });
  const end = timelineAt(1);
  assert.equal(end.phase, "done");
  assert.equal(end.step, STEP_COUNT - 1);
  assert.equal(end.work, 1);
  assert.equal(end.finale, 1);
});

test("drawing completes before anything stands up, and standing up before step one", () => {
  assert.equal(timelineAt(DRAW_END).draw, 1);
  assert.equal(timelineAt(DRAW_END).rise, 0);
  assert.equal(timelineAt(RISE_END - 0.001).step, -1);
  assert.equal(timelineAt(RISE_END).step, 0);
});

test("the approval step is not skipped: every step runs in order", () => {
  const seen: number[] = [];
  for (let p = RISE_END; p < STEPS_END; p += 0.002) {
    const { step } = timelineAt(p);
    if (seen.at(-1) !== step) seen.push(step);
  }
  assert.deepEqual(seen, [0, 1, 2, 3, 4]);
});

test("jumping to a step lands inside that step's work", () => {
  for (let i = 0; i < STEP_COUNT; i++) {
    const s = timelineAt(stepAnchor(i));
    assert.equal(s.step, i);
    assert.ok(s.work > 0.3 && s.work < 0.6);
  }
});

test("out-of-range progress is clamped", () => {
  assert.deepEqual(timelineAt(-2), timelineAt(0));
  assert.deepEqual(timelineAt(3), timelineAt(1));
});
