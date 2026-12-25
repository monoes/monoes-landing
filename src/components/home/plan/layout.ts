import { CatmullRomCurve3, Vector3 } from "three";

/** World units: an agent is about 1.5 tall, the sheet is 27 x 16. x right, z toward the reader. */
export const SHEET_W = 27;
export const SHEET_D = 16;

export interface StationSpot {
  x: number;
  z: number;
  yaw: number;
}

export const STATIONS: StationSpot[] = [
  { x: -9.4, z: -2.6, yaw: 0.12 },
  { x: -4.7, z: 1.0, yaw: 0 },
  { x: 0.2, z: -2.7, yaw: -1.9 },
  { x: 5.0, z: 0.7, yaw: 0 },
  { x: 9.6, z: -2.9, yaw: 0 },
];

/** Where the courier stops, one per station. */
export const STOPS: [number, number][] = [
  [-10.2, -1.15],
  [-5.6, 2.4],
  [-0.9, -1.0],
  [3.35, 1.45],
  [8.0, -1.5],
];

const pts = [[-12.2, 1.3], [-11.5, 0.2], ...STOPS.slice(0, 1), [-8.4, -0.2], ...STOPS.slice(1, 4), [4.95, 1.0], [5.15, 0.0], [6.0, -1.2], STOPS[4]].map(([x, z]) => new Vector3(x, 0, z));
export const ROUTE = new CatmullRomCurve3(pts, false, "centripetal");
ROUTE.arcLengthDivisions = 600;
export const ROUTE_LENGTH = ROUTE.getLength();

/** Arc-length fraction (0..1) of each stop. */
export const STOP_U = STOPS.map(([x, z]) => {
  const target = new Vector3(x, 0, z);
  let best = 0;
  let bestD = Infinity;
  for (let i = 0; i <= 1200; i++) {
    const d = ROUTE.getPointAt(i / 1200).distanceToSquared(target);
    if (d < bestD) {
      bestD = d;
      best = i / 1200;
    }
  }
  return best;
});
