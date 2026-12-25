"use client";

import Link from "next/link";
import { useState } from "react";
import { WorkerStage, type StageWorker } from "./WorkerStage";

/** One desk, several workers: pick who to watch. */
export function DepartmentStage({ set, poster, workers }: { set: string; poster: string; workers: (StageWorker & { href: string; tint: number })[] }) {
  const [active, setActive] = useState(0);
  const w = workers[active];
  return (
    <>
      <div className="wk-pick">
        <h2>
          Watch one <b>at work.</b>
        </h2>
        <ul>
          {workers.map((x, i) => (
            <li key={x.name}>
              <button type="button" aria-pressed={i === active} onClick={() => setActive(i)}>
                {x.name.replace(/ Agent$/, "")}
              </button>
            </li>
          ))}
        </ul>
        <Link href={w.href} className="wk-more">
          Read about the {w.name} →
        </Link>
      </div>
      <WorkerStage set={set} worker={w} tint={w.tint} poster={poster} />
    </>
  );
}
