import { ROUTE, SHEET_D, SHEET_W, STATIONS } from "./layout";

export interface SheetCopy {
  label: string;
  steps: { name: string; gate?: boolean }[];
  gateNote: string;
}

type Pt = [number, number];

/** Deterministic wobble so the pen line looks the same on every redraw. */
function wobble(seed: number) {
  return Math.sin(seed * 12.9898) * 0.6 + Math.sin(seed * 4.1414 + 1.3) * 0.4;
}

/**
 * Draws the plan twice: `ink` holds the pen strokes, `order` (small, blurred by filtering)
 * holds when each area is drawn, so the shader can replay the drawing.
 */
export class SheetDrawing {
  readonly ink = document.createElement("canvas");
  readonly order = document.createElement("canvas");
  private c: CanvasRenderingContext2D;
  private o: CanvasRenderingContext2D;
  private k: number;
  private ok: number;

  constructor(
    width: number,
    private font: string,
  ) {
    this.ink.width = width;
    this.ink.height = Math.round((width * SHEET_D) / SHEET_W);
    this.order.width = 1024;
    this.order.height = Math.round((1024 * SHEET_D) / SHEET_W);
    this.c = this.ink.getContext("2d")!;
    this.o = this.order.getContext("2d")!;
    this.k = width / SHEET_W;
    this.ok = 1024 / SHEET_W;
  }

  private at([x, z]: Pt, k: number): Pt {
    return [(x + SHEET_W / 2) * k, (z + SHEET_D / 2) * k];
  }

  /** t0..t1 is when the stroke is drawn, as a fraction of the drawing phase. */
  private stroke(points: Pt[], t0: number, t1: number, w = 0.045, alpha = 0.92, jitter = 0.02, dash?: number[]) {
    const { c, o } = this;
    // subdivide, so straight lines wobble and time advances along them
    const path: Pt[] = [];
    for (let i = 0; i < points.length - 1; i++) {
      const [a, b] = [points[i], points[i + 1]];
      const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.35));
      for (let j = i ? 1 : 0; j <= n; j++) {
        const s = a[0] * 3.1 + b[1] * 1.7 + j * 0.9 + i;
        path.push([a[0] + ((b[0] - a[0]) * j) / n + wobble(s) * jitter, a[1] + ((b[1] - a[1]) * j) / n + wobble(s + 9) * jitter]);
      }
    }
    c.save();
    c.strokeStyle = `rgba(0,0,0,${alpha})`;
    c.lineWidth = w * this.k;
    c.lineCap = "round";
    c.lineJoin = "round";
    if (dash) c.setLineDash(dash.map((d) => d * this.k));
    c.beginPath();
    path.forEach((p, i) => (i ? c.lineTo(...this.at(p, this.k)) : c.moveTo(...this.at(p, this.k))));
    c.stroke();
    c.restore();
    o.lineWidth = 0.42 * this.ok;
    o.lineCap = "round";
    for (let i = 0; i < path.length - 1; i++) {
      o.strokeStyle = this.time(t0 + ((t1 - t0) * i) / path.length);
      o.beginPath();
      o.moveTo(...this.at(path[i], this.ok));
      o.lineTo(...this.at(path[i + 1], this.ok));
      o.stroke();
    }
  }

  private time(t: number) {
    const v = Math.round(Math.min(1, Math.max(0, t)) * 235);
    return `rgb(${v},${v},${v})`;
  }

  private text(s: string, x: number, z: number, size: number, t0: number, t1: number, rot = 0, align: CanvasTextAlign = "left") {
    const { c, o } = this;
    c.save();
    c.font = `${size * this.k}px ${this.font}`;
    c.textAlign = align;
    c.fillStyle = "rgba(0,0,0,.92)";
    c.translate(...this.at([x, z], this.k));
    c.rotate(rot);
    c.fillText(s, 0, 0);
    const w = c.measureText(s).width / this.k;
    c.restore();
    o.save();
    o.translate(...this.at([x, z], this.ok));
    o.rotate(rot);
    const x0 = align === "center" ? -w / 2 : 0;
    const g = o.createLinearGradient(x0 * this.ok, 0, (x0 + w) * this.ok, 0);
    g.addColorStop(0, this.time(t0));
    g.addColorStop(1, this.time(t1));
    o.fillStyle = g;
    o.fillRect((x0 - 0.1) * this.ok, -size * 1.05 * this.ok, (w + 0.2) * this.ok, size * 1.45 * this.ok);
    o.restore();
    return w;
  }

  private arrow(points: Pt[], t0: number, t1: number, w = 0.035) {
    this.stroke(points, t0, t1, w);
    const [a, b] = [points[points.length - 2], points[points.length - 1]];
    const ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
    const head = (d: number): Pt => [b[0] - 0.3 * Math.cos(ang + d), b[1] - 0.3 * Math.sin(ang + d)];
    this.stroke([head(0.5), b, head(-0.5)], t1, t1 + 0.01, w);
  }

  draw(copy: SheetCopy) {
    const { c, o } = this;
    c.clearRect(0, 0, this.ink.width, this.ink.height);
    o.fillStyle = "#fff";
    o.fillRect(0, 0, this.order.width, this.order.height);
    const W = SHEET_W / 2;
    const D = SHEET_D / 2;

    // border and title block
    this.stroke([[-W + 0.6, -D + 0.6], [W - 0.6, -D + 0.6]], 0, 0.12, 0.04);
    this.stroke([[W - 0.6, -D + 0.6], [W - 0.6, D - 0.6]], 0.08, 0.18, 0.04);
    this.stroke([[-W + 0.6, -D + 0.6], [-W + 0.6, D - 0.6]], 0, 0.1, 0.04);
    this.stroke([[-W + 0.6, D - 0.6], [W - 0.6, D - 0.6]], 0.08, 0.2, 0.04);
    const tw = this.text(copy.label, -W + 1.3, -D + 2.15, 1.25, 0.08, 0.26);
    this.stroke([[-W + 1.3, -D + 2.6], [-W + 1.5 + tw, -D + 2.52]], 0.26, 0.31, 0.07);

    // the route
    const route: Pt[] = ROUTE.getSpacedPoints(110).map((p) => [p.x, p.z]);
    this.stroke(route, 0.18, 0.82, 0.05, 0.85, 0.012, [0.26, 0.2]);

    STATIONS.forEach((s, i) => {
      const t = 0.26 + i * 0.12;
      const step = copy.steps[i];
      const base = s.z + (i % 2 ? 3.5 : 4.0);
      const lx = s.x + (i % 2 ? 0 : 0.2);
      // number in a ring, then the name
      const ring: Pt[] = Array.from({ length: 23 }, (_, k) => {
        const a = -1.2 + (k / 20) * Math.PI * 2;
        const r = 0.46 + k * 0.0022;
        return [lx - 1.45 + r * Math.cos(a), base - 0.28 + r * Math.sin(a)];
      });
      this.stroke(ring, t, t + 0.05, 0.05);
      this.text(String(i + 1), lx - 1.46, base - 0.06, 0.62, t + 0.04, t + 0.06, 0, "center");
      const w = this.text(step.name, lx - 0.75, base, 0.92, t + 0.05, t + 0.12);
      if (step.gate) {
        this.stroke([[lx - 0.75, base + 0.26], [lx - 0.7 + w, base + 0.2]], t + 0.12, t + 0.14, 0.06);
        this.stroke([[lx - 0.65, base + 0.38], [lx - 0.8 + w, base + 0.33]], t + 0.14, t + 0.16, 0.05);
        this.text(copy.gateNote, lx + 0.3, base + 1.35, 0.6, 0.86, 0.94, -0.03);
        this.arrow([[lx + 0.1, base + 1.15], [lx - 0.35, base + 0.95], [lx - 0.4, base + 0.6]], 0.94, 0.97);
      }
      // footprint of the station, corner ticks only
      const fx = 1.25;
      const [z0, z1] = [s.z - 0.75, s.z + 0.75];
      for (const [sx, sz] of [[-1, z0], [1, z0], [-1, z1], [1, z1]] as Pt[]) {
        const inX = s.x + sx * (fx - 0.28);
        const inZ = sz + (sz === z0 ? 0.28 : -0.28);
        this.stroke([[inX, sz], [s.x + sx * fx, sz], [s.x + sx * fx, inZ]], t, t + 0.03, 0.03, 0.55);
      }
    });
  }
}

/** The document being processed; each stage adds what the last station did to it. */
export function drawDocument(stage: 0 | 1 | 2 | 3): HTMLCanvasElement {
  const cv = document.createElement("canvas");
  cv.width = 256;
  cv.height = 340;
  const c = cv.getContext("2d")!;
  c.fillStyle = "#fffaf0";
  c.fillRect(0, 0, 256, 340);
  c.fillStyle = "#c2410c";
  c.fillRect(26, 28, 92, 20);
  c.lineCap = "round";
  c.lineWidth = 9;
  c.strokeStyle = "rgba(42,35,24,.78)";
  const lines = [0, 2, 3, 8, 8][stage + 1];
  for (let i = 0; i < 8; i++) {
    c.globalAlpha = i < lines ? 1 : 0.13;
    c.beginPath();
    c.moveTo(30, 82 + i * 27);
    c.lineTo(30 + [190, 160, 196, 120, 180, 196, 150, 90][i], 82 + i * 27);
    c.stroke();
  }
  c.globalAlpha = 1;
  if (stage >= 1) {
    c.strokeStyle = "#8b6914";
    c.lineWidth = 13;
    c.beginPath();
    c.moveTo(176, 40);
    c.lineTo(194, 56);
    c.lineTo(226, 20);
    c.stroke();
  }
  if (stage >= 3) {
    c.translate(150, 250);
    c.rotate(-0.22);
    c.globalAlpha = 0.88;
    c.strokeStyle = c.fillStyle = "#c2410c";
    c.lineWidth = 9;
    c.beginPath();
    c.arc(0, 0, 66, 0, 7);
    c.stroke();
    c.lineWidth = 15;
    c.beginPath();
    c.moveTo(-30, 2);
    c.lineTo(-8, 25);
    c.lineTo(34, -24);
    c.stroke();
  }
  return cv;
}
