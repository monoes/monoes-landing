import * as THREE from "three";

export const INK = "#2a2318";
export const ORANGE = 0xd9480f;
export const BLUE = 0x2b62a3;
export const GOLD = 0xe0a63a;
export const TEAL = 0x2f7f78;
const IVORY = 0xf6efdf;
const WOOD = 0xa8713f;
const WOOD_DARK = 0x6f4526;

export const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

const matte = (color: number, more: THREE.MeshStandardMaterialParameters = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.75, ...more });
const gloss = (color: number) => new THREE.MeshPhysicalMaterial({ color, roughness: 0.3, clearcoat: 0.6, clearcoatRoughness: 0.2 });

function solid(geo: THREE.BufferGeometry, mat: THREE.Material) {
  const m = new THREE.Mesh(geo, mat);
  m.castShadow = m.receiveShadow = true;
  return m;
}

/** A box with softly rounded vertical edges, sitting on y = 0. */
export function block(w: number, h: number, d: number, color: number, shiny = false) {
  const r = Math.min(w, h, d) * 0.12;
  const s = new THREE.Shape();
  const [x, y] = [w / 2 - r, h - 2 * r];
  s.moveTo(-x, 0).lineTo(x, 0).lineTo(x, y).lineTo(-x, y);
  const geo = new THREE.ExtrudeGeometry(s, { depth: d - 2 * r, bevelThickness: r, bevelSize: r, bevelSegments: 3, steps: 1 });
  geo.translate(0, r, -(d - 2 * r) / 2);
  return solid(geo, shiny ? gloss(color) : matte(color));
}

let family = "";
/** The site's own typeface, for labels painted onto textures. */
export async function loadLettering() {
  family = getComputedStyle(document.body).fontFamily || "sans-serif";
  await Promise.all([document.fonts.load(`700 40px ${family}`), document.fonts.load(`500 40px ${family}`)]).catch(() => {});
}

function paint(w: number, h: number, draw: (c: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  draw(canvas.getContext("2d")!);
  const t = new THREE.CanvasTexture(canvas);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

/** Writes one label as large as fits the width, breaking at a space when that helps. */
function lettering(c: CanvasRenderingContext2D, text: string, x: number, y: number, width: number, max: number, align: CanvasTextAlign = "center") {
  const words = text.split(" ");
  let lines = [text];
  const wide = (s: string, size: number) => {
    c.font = `700 ${size}px ${family}`;
    return c.measureText(s).width;
  };
  if (words.length > 1 && wide(text, max) > width) {
    const splits = words.slice(1).map((_, i) => [words.slice(0, i + 1).join(" "), words.slice(i + 1).join(" ")]);
    lines = splits.reduce((a, b) => (Math.max(...a.map((s) => wide(s, max))) <= Math.max(...b.map((s) => wide(s, max))) ? a : b));
  }
  const size = Math.min(lines.length > 1 ? max * 0.72 : max, ...lines.map((l) => (max * width) / wide(l, max)));
  c.font = `700 ${size}px ${family}`;
  c.textAlign = align;
  c.textBaseline = "middle";
  lines.forEach((l, i) => c.fillText(l, x, y + (i - (lines.length - 1) / 2) * size * 1.02));
}

export interface Paper {
  mesh: THREE.Group;
  /** 0 hides the seal, 1 shows it in full */
  seal: THREE.Mesh;
}

/** An upright sheet of paper with a title, 0.62 x 0.8, standing on y = 0 and facing the viewer. */
export function paper(title: string, seed = 0, ok = true): Paper {
  const map = paint(372, 480, (c) => {
    c.fillStyle = "#fbf6ea";
    c.fillRect(0, 0, 372, 480);
    c.fillStyle = seed % 3 === 0 ? "#c2410c" : seed % 3 === 1 ? "#2b62a3" : "#b07d1c";
    c.fillRect(0, 0, 372, 18);
    c.fillStyle = INK;
    lettering(c, title, 186, 92, 312, 66);
    c.globalAlpha = 0.3;
    for (let i = 0; i < 6; i++) {
      const w = 130 + ((seed * 53 + i * 71) % 90);
      c.fillRect(30, 176 + i * 42, w, 13);
      c.fillRect(278, 176 + i * 42, 64, 13);
    }
    c.globalAlpha = 0.8;
    c.fillRect(30, 430, 312, 5);
  });
  const mesh = new THREE.Group();
  const face = solid(new THREE.PlaneGeometry(0.62, 0.8).translate(0, 0.4, 0.006), matte(0xffffff, { map, roughness: 0.9 }));
  const back = solid(new THREE.BoxGeometry(0.62, 0.8, 0.01).translate(0, 0.4, 0), matte(IVORY, { roughness: 0.9 }));
  const seal = stamped(ok);
  seal.position.set(0.12, 0.2, 0.02);
  mesh.add(face, back, seal);
  return { mesh, seal };
}

/** The round mark left on approved paper. */
export function stamped(ok: boolean, size = 0.36) {
  const map = paint(200, 200, (c) => {
    c.strokeStyle = c.fillStyle = ok ? "#c2410c" : "#2b62a3";
    c.lineWidth = 12;
    c.beginPath();
    c.arc(100, 100, 86, 0, 7);
    c.stroke();
    c.lineWidth = 22;
    c.lineCap = c.lineJoin = "round";
    c.beginPath();
    if (ok) {
      c.moveTo(58, 104);
      c.lineTo(88, 134);
      c.lineTo(144, 70);
    } else {
      c.moveTo(140, 118);
      c.arc(100, 104, 40, 0.3, 4.4, true);
    }
    c.stroke();
  });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(size, size), new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false, toneMapped: false }));
  m.scale.setScalar(0.001);
  return m;
}

/** A small label plate, `h` high, centred on its own origin. */
export function plate(text: string, w = 0.72, h = 0.22, color = INK, ground = "#fbf6ea") {
  const map = paint(Math.round(w * 520), Math.round(h * 520), (c) => {
    const [W, H] = [c.canvas.width, c.canvas.height];
    c.fillStyle = ground;
    c.fillRect(0, 0, W, H);
    c.fillStyle = color;
    lettering(c, text, W / 2, H / 2 + 2, W * 0.88, H * 0.62);
  });
  const g = new THREE.Group();
  const board = solid(new THREE.BoxGeometry(w + 0.04, h + 0.04, 0.035), matte(WOOD));
  const face = new THREE.Mesh(new THREE.PlaneGeometry(w, h), matte(0xffffff, { map }));
  face.position.z = 0.019;
  face.receiveShadow = true;
  g.add(board, face);
  return g;
}

/** The result, on a signpost. Grows out of the desk. */
export function signpost(text: string) {
  const g = new THREE.Group();
  const post = solid(new THREE.CylinderGeometry(0.03, 0.035, 0.95, 12).translate(0, 0.47, 0), matte(WOOD_DARK));
  const foot = solid(new THREE.CylinderGeometry(0.17, 0.19, 0.06, 24).translate(0, 0.03, 0), matte(WOOD_DARK));
  const sign = plate(text, 1.12, 0.36, "#fffaf0", "#c2410c");
  sign.position.set(0, 1.02, 0.03);
  g.add(post, foot, sign);
  return g;
}

/** An open tray with a label on its front. */
export function tray(text: string, color: number) {
  const g = new THREE.Group();
  const m = gloss(color);
  const wall = (w: number, h: number, d: number, x: number, z: number) => {
    const b = solid(new THREE.BoxGeometry(w, h, d).translate(x, h / 2, z), m);
    g.add(b);
  };
  wall(0.78, 0.03, 0.56, 0, 0);
  wall(0.78, 0.26, 0.03, 0, 0.28);
  wall(0.78, 0.26, 0.03, 0, -0.28);
  wall(0.03, 0.26, 0.56, 0.39, 0);
  wall(0.03, 0.26, 0.56, -0.39, 0);
  const label = plate(text, 0.6, 0.16);
  label.position.set(0, 0.14, 0.32);
  g.add(label);
  return g;
}

export interface Dial {
  mesh: THREE.Group;
  needle: THREE.Object3D;
  lamp: THREE.MeshStandardMaterial;
}

/** A round gauge on a stand. The needle turns about z, the lamp on top tells the state. */
export function dial(text: string): Dial {
  const map = paint(320, 320, (c) => {
    c.fillStyle = "#fbf6ea";
    c.fillRect(0, 0, 320, 320);
    const arc = (a: number, b: number, color: string) => {
      c.strokeStyle = color;
      c.lineWidth = 26;
      c.beginPath();
      c.arc(160, 176, 108, Math.PI * a, Math.PI * b);
      c.stroke();
    };
    arc(0.95, 1.62, "#2f7f78");
    arc(1.64, 1.8, "#e0a63a");
    arc(1.82, 2.05, "#c2410c");
    c.fillStyle = INK;
    lettering(c, text, 160, 252, 200, 44);
  });
  const mesh = new THREE.Group();
  const brass = matte(0xd0a04c, { metalness: 1, roughness: 0.3 });
  const body = solid(new THREE.CylinderGeometry(0.43, 0.43, 0.14, 48).rotateX(Math.PI / 2), brass);
  const face = new THREE.Mesh(new THREE.CircleGeometry(0.385, 48), matte(0xffffff, { map }));
  face.position.z = 0.072;
  const needle = new THREE.Group();
  needle.position.set(0, -0.04, 0.085);
  needle.add(solid(new THREE.BoxGeometry(0.03, 0.3, 0.012).translate(0, 0.12, 0), matte(0x2a2318)), solid(new THREE.CylinderGeometry(0.04, 0.04, 0.03, 20).rotateX(Math.PI / 2), brass));
  const lamp = new THREE.MeshStandardMaterial({ color: 0x2f7f78, emissive: 0x2f7f78, emissiveIntensity: 0.6, roughness: 0.3 });
  const bulb = solid(new THREE.SphereGeometry(0.075, 20, 14).translate(0, 0.49, 0), lamp);
  const head = new THREE.Group();
  head.position.y = 0.66;
  head.add(body, face, needle, bulb);
  mesh.add(head, solid(new THREE.CylinderGeometry(0.05, 0.05, 0.3, 14).translate(0, 0.15, -0.02), brass), solid(new THREE.CylinderGeometry(0.24, 0.27, 0.06, 32).translate(0, 0.03, -0.02), matte(WOOD_DARK)));
  return { mesh, needle, lamp };
}

/** A speech bubble with a label, tail to the left or right. Origin at the tip of the tail. */
export function bubble(text: string, side: -1 | 1, color: string, ink: string) {
  const [w, h, r] = [1.06, 0.44, 0.17];
  const s = new THREE.Shape();
  const [x0, x1, y0, y1] = [-w / 2, w / 2, 0.14, 0.14 + h];
  s.moveTo(x0 + r, y0).lineTo(side * 0.3 - 0.09, y0).lineTo(side * 0.38, 0).lineTo(side * 0.3 + 0.09, y0).lineTo(x1 - r, y0);
  s.absarc(x1 - r, y0 + r, r, -Math.PI / 2, 0).lineTo(x1, y1 - r).absarc(x1 - r, y1 - r, r, 0, Math.PI / 2);
  s.lineTo(x0 + r, y1).absarc(x0 + r, y1 - r, r, Math.PI / 2, Math.PI).lineTo(x0, y0 + r).absarc(x0 + r, y0 + r, r, Math.PI, Math.PI * 1.5);
  const g = new THREE.Group();
  g.add(solid(new THREE.ExtrudeGeometry(s, { depth: 0.07, bevelThickness: 0.02, bevelSize: 0.02, bevelSegments: 3 }).translate(0, 0, -0.05), gloss(new THREE.Color(color).getHex())));
  const map = paint(480, 190, (c) => {
    c.fillStyle = ink;
    lettering(c, text, 240, 96, 420, 80);
  });
  const face = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.92, h * 0.86), new THREE.MeshBasicMaterial({ map, transparent: true, toneMapped: false }));
  face.position.set(0, 0.14 + h / 2, 0.045);
  g.add(face);
  return g;
}

/** A pin with a flag, for maps. */
export function pin(text: string, color: number) {
  const g = new THREE.Group();
  g.add(solid(new THREE.CylinderGeometry(0.02, 0.012, 0.62, 10).translate(0, 0.31, 0), matte(0x8b8d92, { metalness: 1, roughness: 0.3 })));
  g.add(solid(new THREE.SphereGeometry(0.085, 20, 14).translate(0, 0.64, 0), gloss(color)));
  const label = plate(text, 0.62, 0.18);
  label.position.set(0, 0.86, 0);
  g.add(label);
  return g;
}

/** The map the route act drives over: a sheet on the desk with a dashed road. */
export function map(path: THREE.CatmullRomCurve3, w: number, d: number) {
  const tex = paint(1024, Math.round((1024 * d) / w), (c) => {
    const [W, H] = [c.canvas.width, c.canvas.height];
    c.fillStyle = "#f4ecd9";
    c.fillRect(0, 0, W, H);
    c.fillStyle = "#dfe3c4";
    for (const [x, y, r] of [[160, 90, 110], [520, 330, 130], [900, 110, 120], [330, 300, 60]]) {
      c.beginPath();
      c.ellipse(x, y, r, r * 0.55, 0.3, 0, 7);
      c.fill();
    }
    const at = (t: number) => {
      const p = path.getPoint(t);
      return [(p.x / w + 0.5) * W, (p.z / d + 0.5) * H] as const;
    };
    const trace = () => {
      c.beginPath();
      for (let i = 0; i <= 80; i++) c.lineTo(...at(i / 80));
      c.stroke();
    };
    c.lineCap = "round";
    c.strokeStyle = "#cdbd9b";
    c.lineWidth = 62;
    trace();
    c.strokeStyle = "#c2410c";
    c.lineWidth = 9;
    c.setLineDash([26, 26]);
    trace();
  });
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, 0.02, d), [matte(IVORY), matte(IVORY), matte(0xffffff, { map: tex, roughness: 0.92 }), matte(IVORY), matte(IVORY), matte(IVORY)]);
  m.receiveShadow = true;
  return m;
}

/** A little delivery truck, heading +z. */
export function truck(color: number) {
  const g = new THREE.Group();
  const cargo = block(0.34, 0.32, 0.46, IVORY, true);
  cargo.position.set(0, 0.09, -0.1);
  const cab = block(0.32, 0.25, 0.22, color, true);
  cab.position.set(0, 0.09, 0.26);
  const glass = solid(new THREE.BoxGeometry(0.25, 0.1, 0.02), gloss(0x1c1712));
  glass.position.set(0, 0.25, 0.37);
  g.add(cargo, cab, glass);
  for (const [x, z] of [[0.16, 0.22], [-0.16, 0.22], [0.16, -0.2], [-0.16, -0.2]]) {
    const w = solid(new THREE.CylinderGeometry(0.085, 0.085, 0.07, 20).rotateZ(Math.PI / 2), matte(0x2a2318));
    w.position.set(x, 0.085, z);
    w.name = "wheel";
    g.add(w);
  }
  return g;
}

/** Two shelves with four places each; `slots` are where things stand. */
export function shelf() {
  const g = new THREE.Group();
  const slots: THREE.Vector3[] = [];
  const wood = matte(WOOD);
  for (const y of [0.1, 0.72, 1.34]) g.add(solid(new THREE.BoxGeometry(2.1, 0.06, 0.5).translate(0, y, 0), wood));
  for (const x of [-1.05, 1.05]) g.add(solid(new THREE.BoxGeometry(0.07, 1.4, 0.5).translate(x, 0.7, 0), matte(WOOD_DARK)));
  for (const y of [0.75, 0.13]) for (let i = 0; i < 4; i++) slots.push(v(-0.75 + i * 0.5, y, 0.02));
  return { mesh: g, slots };
}

/** An upright planning board, 5 columns by 3 rows. */
export function board() {
  const g = new THREE.Group();
  const [w, h] = [1.9, 1.15];
  g.add(solid(new THREE.BoxGeometry(w + 0.12, h + 0.12, 0.06).translate(0, 0.98, -0.04), matte(WOOD_DARK)));
  const map = paint(760, 460, (c) => {
    c.fillStyle = "#fbf6ea";
    c.fillRect(0, 0, 760, 460);
    c.strokeStyle = "#d8cbb0";
    c.lineWidth = 4;
    for (let i = 1; i < 5; i++) c.strokeRect(i * 152, -5, 0.1, 470);
    for (let i = 1; i < 3; i++) c.strokeRect(-5, 52 + i * 136, 770, 0.1);
    c.fillStyle = "#c2410c";
    c.fillRect(0, 0, 760, 44);
  });
  const face = new THREE.Mesh(new THREE.PlaneGeometry(w, h).translate(0, 0.98, -0.005), matte(0xffffff, { map }));
  face.receiveShadow = true;
  g.add(face);
  for (const x of [-0.75, 0.75]) g.add(solid(new THREE.BoxGeometry(0.07, 0.5, 0.3).translate(x, 0.2, -0.05), matte(WOOD_DARK)));
  const slot = (col: number, row: number) => v(-0.76 + col * 0.38, 1.27 - row * 0.34, 0.03);
  return { mesh: g, slot };
}
