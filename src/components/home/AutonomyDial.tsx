"use client";

import { useEffect, useRef, useState } from "react";
import { dialLevels, hire } from "@/content/home";
import { useOnScreen } from "@/hooks/use-on-screen";

export function AutonomyDial() {
  const [level, setLevel] = useState(hire.dialDefault);
  const current = dialLevels[level];
  const ref = useRef<HTMLDivElement>(null);
  const [touched, setTouched] = useState(false);
  const onScreen = useOnScreen(ref);

  // Climbs to full autonomy by itself, until the visitor picks a level
  useEffect(() => {
    if (!onScreen || touched || level === dialLevels.length - 1) return;
    const id = setTimeout(() => setLevel(level + 1), 2600);
    return () => clearTimeout(id);
  }, [onScreen, touched, level]);

  return (
    <div className="dial" ref={ref}>
      <div className="dial-scale" role="radiogroup" aria-label="Autonomy level">
        {dialLevels.map((l) => (
          <button
            key={l.level}
            type="button"
            role="radio"
            aria-checked={l.level === level}
            className={l.level <= level ? "lit" : ""}
            onClick={() => {
              setTouched(true);
              setLevel(l.level);
            }}
          >
            <span>{l.level}</span>
          </button>
        ))}
        <i className="dial-line" style={{ "--lv": level / (dialLevels.length - 1) } as React.CSSProperties} />
      </div>
      <div className="dial-read" aria-live={touched ? "polite" : "off"}>
        <p className="dial-name">
          Level {current.level} · {current.name}
        </p>
        <p>{current.description}</p>
      </div>
    </div>
  );
}
