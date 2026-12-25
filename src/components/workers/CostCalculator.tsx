"use client";

import { useId, useState } from "react";

const hours = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 });
const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
const DISCOVERY = 3000;

function Slider({ label, value, onChange, min, max, step, show }: { label: string; value: number; onChange: (n: number) => void; min: number; max: number; step: number; show: string }) {
  const id = useId();
  return (
    // htmlFor, because a bare label would name the <output>, the first labelable element in it
    <label className="wk-slider" htmlFor={id}>
      <span>{label}</span>
      <output>{show}</output>
      <input id={id} type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} />
    </label>
  );
}

const spell = (months: number) => {
  const weeks = Math.round(months * 4.3);
  if (weeks < 1) return "a few days";
  if (weeks < 2) return "about a week";
  if (weeks < 4) return `about ${weeks} weeks`;
  return months < 1.5 ? "about a month" : `about ${Math.round(months)} months`;
};

/** What the work costs today, from the visitor's own numbers. It makes no claim about savings. */
export function CostCalculator({ unit, volume: v0, minutes: m0 }: { unit: string; volume: number; minutes: number }) {
  const [volume, setVolume] = useState(v0);
  const [minutes, setMinutes] = useState(m0);
  const [rate, setRate] = useState(40);
  const perMonth = (volume * minutes) / 60;
  const cost = perMonth * rate;
  const share = DISCOVERY / Math.max(1, cost);
  const volumeMax = Math.max(10, v0 * 5);

  return (
    <div className="wk-calc">
      <div className="wk-calc-in">
        <Slider label={`${unit[0].toUpperCase()}${unit.slice(1)} a month`} value={volume} onChange={setVolume} min={1} max={volumeMax} step={volumeMax > 1000 ? 10 : 1} show={hours.format(volume)} />
        <Slider label="Hands-on minutes for each" value={minutes} onChange={setMinutes} min={1} max={Math.max(30, m0 * 4)} step={1} show={String(minutes)} />
        <Slider label="Cost of an hour of that person's time" value={rate} onChange={setRate} min={15} max={150} step={1} show={money.format(rate)} />
      </div>
      <div className="wk-calc-out" aria-live="polite">
        <p>
          Today this takes <b>{hours.format(perMonth)} hours</b> a month, or about <b className="accent">{money.format(cost * 12)}</b> a year.
        </p>
        <p className="wk-fine">
          The one-day Discovery costs what this work costs you in {spell(share)}.{share > 6 && " At this volume, ask us first whether it is worth it."}{" "}
          These are your numbers, multiplied. How much of it a worker can take over is what Discovery finds out.
        </p>
      </div>
    </div>
  );
}
