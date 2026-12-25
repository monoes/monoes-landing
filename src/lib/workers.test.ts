import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { test } from "node:test";
import { DEPARTMENT_SLUGS, departmentSchema, workerSlug, type Department } from "./worker-schema.ts";
import { capabilityCatalog } from "./workforce.ts";

// WORKERS_ONLY=<department slug> checks a single department
const only = process.env.WORKERS_ONLY;
const root = new URL("../content/workers/", import.meta.url);
const allNames = new Set(capabilityCatalog.flatMap((d) => d.agents));

const BANNED = /—|–|\b(seamless|leverag|unlock|supercharg|revolution|game.?chang|cutting.edge|state.of.the.art|effortless|empower|streamlin|elevat|robust|world.class|next.gen|holistic|synerg|delve|harness|transformative|guarantee|24\/7|never sleeps|tireless)/i;

function strings(v: unknown, path = ""): [string, string][] {
  if (typeof v === "string") return [[path, v]];
  if (v && typeof v === "object") return Object.entries(v).flatMap(([k, x]) => strings(x, path ? `${path}.${k}` : k));
  return [];
}

for (const { department, agents } of capabilityCatalog) {
  const slug = DEPARTMENT_SLUGS[department];
  if (only && slug !== only) continue;

  test(`${department}: content is complete and in style`, () => {
    const file = new URL(`${slug}.json`, root);
    assert.ok(existsSync(file), `src/content/workers/${slug}.json is missing`);
    const raw = JSON.parse(readFileSync(file, "utf8"));
    const parsed = departmentSchema.safeParse(raw);
    assert.ok(parsed.success, parsed.success ? "" : parsed.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join("\n"));
    const d: Department = parsed.data;

    assert.equal(d.department, department);
    assert.deepEqual(d.workers.map((w) => w.name), agents, "workers must be the catalog's, in its order");
    assert.ok(agents.includes(d.start.worker), "start.worker is not in this department");
    for (const r of d.relay) assert.ok(agents.includes(r.from) && agents.includes(r.to) && r.from !== r.to, `relay ${r.from} -> ${r.to}`);

    const problems: string[] = [];
    for (const [path, s] of strings(raw)) {
      if (/\.url$|evidence\.\d+\.(claim|source)$/.test(path)) continue;
      const hit = s.match(BANNED);
      if (hit) problems.push(`${path}: banned "${hit[0]}"`);
      // a percentage or multiple outside the worked example reads as a promised result
      if (/\d\s?%|\b\d+x\b/.test(s) && !/\.(steps|gate|exceptions|caseTitle|motion)\b/.test(path)) problems.push(`${path}: unsupported number "${s}"`);
    }
    for (const w of d.workers) {
      for (const r of w.related) if (!allNames.has(r) || r === w.name) problems.push(`${w.name}: related "${r}" is not another catalog worker`);
      if (new Set(w.related).size !== 3) problems.push(`${w.name}: related has repeats`);
    }
    for (const key of ["headline", "sub", "caseTitle"] as const) {
      const seen = d.workers.map((w) => w[key]);
      if (new Set(seen).size !== seen.length) problems.push(`${key} is repeated between workers`);
    }
    assert.deepEqual(problems, []);
  });
}

test("every worker has its own address", () => {
  assert.equal(new Set(Object.values(DEPARTMENT_SLUGS)).size, capabilityCatalog.length);
  for (const d of capabilityCatalog) {
    assert.ok(DEPARTMENT_SLUGS[d.department], d.department);
    assert.equal(new Set(d.agents.map(workerSlug)).size, d.agents.length);
  }
});
