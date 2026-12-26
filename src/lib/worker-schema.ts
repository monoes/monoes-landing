import { z } from "zod";

/** The jobs the 3D robot knows how to act out. Each worker page picks the one closest to its work. */
export const ACTS = ["match", "sort", "read", "chase", "forecast", "schedule", "watch", "route", "build", "stock", "post", "converse"] as const;
export type ActName = (typeof ACTS)[number];

const text = (min: number, max: number) => z.string().trim().min(min).max(max);

const evidence = z.object({
  /** One sentence that the linked page supports as written. */
  claim: text(30, 260),
  source: text(3, 90),
  url: z.url({ protocol: /^https$/ }),
  year: z.number().int().min(2018).max(2026),
});
const faq = z.object({ q: text(12, 130), a: text(60, 480) });
const seo = z.object({ title: text(15, 62), description: text(70, 158) });

export const workerSchema = z.object({
  /** Exactly as in capabilityCatalog. */
  name: text(5, 60),
  headline: text(18, 72),
  sub: text(60, 230),
  /** The work as it is done today, in the buyer's own words. */
  today: z.object({ title: text(15, 80), body: text(120, 460), signs: z.array(text(15, 120)).min(3).max(4) }),
  /** One illustrative case, followed from start to finish. `log` is what the worker writes down at that step. */
  caseTitle: text(15, 90),
  steps: z.array(z.object({ name: text(3, 14), body: text(40, 180), log: text(15, 96) })).length(5),
  /** Which step (0-4) waits for a person, what they are asked, and what the worker does if they say no. */
  gate: z.object({ step: z.number().int().min(1).max(4), ask: text(20, 120), rejected: text(20, 130) }),
  motion: z.object({ act: z.enum(ACTS), cards: z.array(text(2, 16)).length(3), result: text(2, 18) }),
  exceptions: z.array(z.object({ when: text(15, 100), then: text(40, 230) })).min(3).max(4),
  /** Decisions that stay with people. */
  keeps: z.array(text(15, 130)).length(3),
  /** Where this worker pays off first: the volume, variety or deadlines that make it an easy yes. */
  bestFit: text(50, 240),
  systems: z.array(text(3, 60)).min(3).max(6),
  /** Starting values for the cost calculator. The visitor changes them. */
  calc: z.object({ unit: text(3, 30), volume: z.number().int().min(1).max(100000), minutes: z.number().min(1).max(600) }),
  measures: z.array(z.object({ name: text(5, 50), why: text(30, 170) })).min(3).max(4),
  /** What one day of Discovery on this process looks at. */
  discovery: z.array(text(30, 160)).length(3),
  faqs: z.array(faq).length(3),
  evidence: z.array(evidence).max(2),
  related: z.array(text(5, 60)).length(3),
  seo,
});

export const departmentSchema = z.object({
  /** Exactly as in capabilityCatalog. */
  department: text(5, 60),
  headline: text(18, 72),
  sub: text(60, 240),
  /** What people in this department say when the work is piling up. */
  heard: z.array(text(15, 130)).length(4),
  today: z.object({ title: text(15, 80), body: text(160, 620) }),
  start: z.object({ worker: text(5, 60), why: text(60, 320) }),
  /** How the workers of this department pass work to each other. */
  relay: z.array(z.object({ from: text(5, 60), to: text(5, 60), what: text(15, 120) })).min(1).max(3),
  faqs: z.array(faq).length(4),
  evidence: z.array(evidence).min(1).max(3),
  seo,
  workers: z.array(workerSchema).min(1),
});

export type Worker = z.infer<typeof workerSchema>;
export type Department = z.infer<typeof departmentSchema>;
export type Evidence = z.infer<typeof evidence>;

export * from "./department-slugs.ts";
