import * as THREE from "three";
import { TALL_QUERY } from "./framing";
import { ROUTE, ROUTE_LENGTH, SHEET_D, SHEET_W, STATIONS, STOP_U } from "./layout";
import { makeLife, sheetMaterial, trailMaterial, type LifeUniforms, type SharedUniforms } from "./materials";
import { Robot } from "./robot";
import { Lens } from "./post";
import { dress, loadCast, loadWood, roomLight } from "./stage";
import { drawDocument, SheetDrawing, type SheetCopy } from "./sheet";
import { clamp01, ease, lerp, smooth, span, timelineAt, type TimelineState } from "./timeline";

const V = THREE.Vector3;
type V3 = THREE.Vector3;
const v = (x: number, y: number, z: number) => new V(x, y, z);

const BLUE = 0x2f5f93;
const ORANGE = 0xc2410c;
const GOLD = 0xc8973f;

export interface PlanSceneOptions {
  canvas: HTMLCanvasElement;
  font: string;
  copy: SheetCopy;
  lite: boolean;
  /** After a crash: no shadows, no smoothing, fewer pixels. */
  safe?: boolean;
  onReady: () => void;
  onFail: (error: unknown) => void;
}

interface Station {
  place: THREE.Group;
  hinge: THREE.Group;
  life: LifeUniforms;
  parts: Record<string, THREE.Object3D>;
}

interface Shot {
  focus: [number, number, number];
  dist: number;
  el: number;
  az: number;
}

const deg = Math.PI / 180;
const TOP: Shot = { focus: [0.2, 0, -0.6], dist: 45, el: 89.5, az: 0 };
const RISEN: Shot = { focus: [-1.6, 0.2, 0], dist: 29, el: 36, az: -12 };
const STEP_SHOTS: Shot[] = [
  { focus: [-9.3, 0.95, -1.8], dist: 9.4, el: 18, az: 12 },
  { focus: [-5.15, 0.8, 1.2], dist: 9.4, el: 25, az: 14 },
  { focus: [-0.45, 0.85, -2.1], dist: 8.9, el: 20, az: 26 },
  { focus: [4.75, 1.25, 1.0], dist: 11, el: 17, az: -7 },
  { focus: [9.2, 1.1, -2.4], dist: 9.8, el: 19, az: -12 },
];
const FINALE: Shot = { focus: [0, 0.3, 0.2], dist: 34, el: 27, az: -7 };

/** Upright phones and tablets get their own framing: `wide` × `high` is what has to fit between the tabs and the text. */
interface TallShot extends Omit<Shot, "dist"> {
  wide: number;
  high: number;
}
const TALL_TOP: TallShot = { focus: [-6.6, 0, -0.4], wide: 13.5, high: 13, el: 89.5, az: 0 };
/** How far the opening shot slides right, following the pen. */
const TALL_PAN = 12.6;
const TALL_RISEN: TallShot = { focus: [0, 0.2, -0.4], wide: 26.5, high: 13, el: 54, az: -8 };
const TALL_STEPS: TallShot[] = [
  { focus: [-9.3, 1.05, -1.8], wide: 4.6, high: 3.6, el: 18, az: 10 },
  { focus: [-5.0, 0.8, 1.2], wide: 4.0, high: 3.2, el: 25, az: 14 },
  { focus: [-0.2, 0.85, -2.1], wide: 4.0, high: 3.2, el: 20, az: 26 },
  { focus: [5.1, 0.95, 1.0], wide: 5.1, high: 3.2, el: 19, az: -7 },
  { focus: [9.3, 1.15, -2.4], wide: 4.6, high: 3.7, el: 19, az: -12 },
];
const TALL_FINALE: TallShot = { focus: [0.1, 0.3, -0.6], wide: 24.5, high: 12, el: 50, az: -6 };
/** Pixels taken by the header and tabs above the action, and by the step text below it. */
const TALL_ABOVE = 138;
const TALL_BELOW = 290;

/** Stand-in poses, relative to the station: [x, y, z, heading]. */
const WORKER_SPOTS: [number, number, number, number][] = [
  [1.3, 0, 0.55, -0.7],
  [-1.02, 0, -0.62, 0.55],
  [-0.18, 0, 0.72, Math.PI],
  [1.55, 0, 0.15, -0.55],
  [0.5, 0.66, 0.05, 1.15],
];

/** From the ramp, once around the station, then out over the sheet. */
const FLIGHT = [v(11.3, 1.9, -2.4), v(11.0, 2.0, -4.6), v(8.4, 2.1, -5.2), v(6.4, 2.0, -3.2), v(4.5, 2.7, -1), v(-1, 2.9, 0.5), v(-6, 3.4, -1.5)];

function mixShot(a: Shot, b: Shot, t: number): Shot {
  return {
    focus: [0, 1, 2].map((i) => lerp(a.focus[i], b.focus[i], t)) as Shot["focus"],
    dist: lerp(a.dist, b.dist, t),
    el: lerp(a.el, b.el, t),
    az: lerp(a.az, b.az, t),
  };
}

export class PlanScene {
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(28, 1, 1, 260);
  /** Not on phones: they never use the blur, and some cannot render to the float buffer it needs. */
  private lens: Lens | null = null;
  private shared: SharedUniforms = {
    uDrawX: { value: -SHEET_W },
    uResolution: { value: new THREE.Vector2(1, 1) },
    uInkWidth: { value: 2 },
  };
  private drawing: SheetDrawing;
  private inkTex: THREE.CanvasTexture;
  private orderTex: THREE.CanvasTexture;
  private uDraw = { value: 0 };
  private uTrail = { value: 0 };
  private lamp = new THREE.SpotLight(0xffdfb8, 900, 60, 0.52, 0.85, 2);
  private sun = new THREE.DirectionalLight(0x8fb0e0, 0.4);
  /** soft bounce from the camera side, so faces never go black */
  private fill = new THREE.DirectionalLight(0xffeedd, 0.8);
  private sky = new THREE.HemisphereLight(0x9db4d8, 0x4a2f1a, 0.3);
  private stations: Station[] = [];
  private workers: Robot[] = [];
  private courier!: Robot;
  private doc!: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshStandardMaterial>;
  private docTex: THREE.CanvasTexture[] = [];
  private plane!: THREE.Object3D;
  private stamp!: THREE.Object3D;
  private dust!: THREE.Mesh<THREE.RingGeometry, THREE.MeshBasicMaterial>;
  private motes!: THREE.Points<THREE.BufferGeometry, THREE.PointsMaterial>;
  private screen!: { ctx: CanvasRenderingContext2D; tex: THREE.CanvasTexture; shown: number };
  private target = 0;
  private progress = 0;
  private redraw = 1;
  private pointer = new THREE.Vector2();
  private pointerEased = new THREE.Vector2();
  private walkPhase = 0;
  private stride = 0;
  private lastU = 0;
  private time = 0;
  private last = 0;
  private raf = 0;
  private running = false;
  private ready = false;
  private disposed = false;
  private slow = 0;
  private dpr: number;
  private size = { w: 1, h: 1 };
  private lampAt = v(0, 0, 0);

  constructor(private opts: PlanSceneOptions) {
    const { canvas, lite } = opts;
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: lite && !opts.safe, powerPreference: opts.safe ? "default" : "high-performance" });
    this.renderer.shadowMap.enabled = !opts.safe;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    this.renderer.toneMapping = THREE.NeutralToneMapping;
    this.renderer.toneMappingExposure = 1;
    this.dpr = Math.min(window.devicePixelRatio || 1, opts.safe ? 1 : 1.5);
    if (!lite) this.lens = new Lens(this.renderer);
    this.scene.background = new THREE.Color(0x0d0804);
    this.scene.fog = new THREE.Fog(0x0d0804, 34, 80);

    this.drawing = new SheetDrawing(opts.safe ? 1024 : lite ? 2048 : 4096, opts.font);
    this.drawing.draw(opts.copy);
    this.inkTex = new THREE.CanvasTexture(this.drawing.ink);
    this.inkTex.anisotropy = this.renderer.capabilities.getMaxAnisotropy();
    this.orderTex = new THREE.CanvasTexture(this.drawing.order);
    this.buildLight(lite);
    this.buildSheet();
    this.load().catch((e) => {
      if (!this.disposed) opts.onFail(e);
    });
  }

  // ------------------------------------------------------------------ setup

  private buildLight(lite: boolean) {
    const { lamp, sun, sky, scene } = this;
    lamp.castShadow = true;
    lamp.shadow.mapSize.setScalar(lite ? 1024 : 2048);
    lamp.shadow.camera.near = 4;
    lamp.shadow.camera.far = 40;
    lamp.shadow.bias = -0.0006;
    lamp.shadow.normalBias = 0.02;
    lamp.shadow.radius = 5;
    sun.castShadow = !lite;
    sun.shadow.mapSize.setScalar(2048);
    Object.assign(sun.shadow.camera, { left: -18, right: 18, top: 14, bottom: -14, near: 1, far: 70 });
    sun.shadow.bias = -0.0008;
    sun.shadow.normalBias = 0.03;
    sun.shadow.radius = 4;
    scene.add(lamp, lamp.target, sun, sun.target, sky, this.fill, this.fill.target);

    // window bars, seen only as shadow once the sun is up
    const bars = new THREE.Group();
    const mat = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false });
    for (let i = -3; i <= 3; i++) {
      const a = new THREE.Mesh(new THREE.BoxGeometry(i % 2 ? 0.35 : 1.1, 40, 0.1), mat);
      a.position.x = i * 4.6 + 1.5;
      const b = new THREE.Mesh(new THREE.BoxGeometry(50, 0.35, 0.1), mat);
      b.position.y = i * 4.4;
      bars.add(a, b);
    }
    bars.traverse((o) => (o.castShadow = true));
    bars.position.z = -34;
    sun.userData.bars = bars;
    scene.add(bars);

    scene.environment = roomLight(this.renderer);
  }

  private buildSheet() {
    const geo = new THREE.PlaneGeometry(SHEET_W, SHEET_D, 108, 64).rotateX(-Math.PI / 2);
    const p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const [x, z] = [p.getX(i), p.getZ(i)];
      const cx = Math.max(0, Math.abs(x) / (SHEET_W / 2) - 0.8) / 0.2;
      const cz = Math.max(0, Math.abs(z) / (SHEET_D / 2) - 0.72) / 0.28;
      const curl = cx * cx * cz * cz * (x > 0 === z > 0 ? 1.5 : 0.55);
      const crease = (d: number) => -0.05 * Math.exp(-(d * d) / 0.05);
      p.setY(i, curl + Math.min(crease(x + SHEET_W / 6), crease(x - SHEET_W / 6), crease(z)) + 0.05);
    }
    geo.computeVertexNormals();
    const sheet = new THREE.Mesh(geo, sheetMaterial({ uInk: { value: this.inkTex }, uOrder: { value: this.orderTex }, uDraw: this.uDraw }));
    sheet.receiveShadow = true;
    sheet.castShadow = true;

    const n = 320;
    const pos = new Float32Array((n + 1) * 6);
    const uv = new Float32Array((n + 1) * 4);
    const idx: number[] = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n;
      const c = ROUTE.getPointAt(u);
      const t = ROUTE.getTangentAt(u);
      const w = 0.1;
      pos.set([c.x - t.z * w, 0.062, c.z + t.x * w, c.x + t.z * w, 0.062, c.z - t.x * w], i * 6);
      uv.set([u, 0, u, 1], i * 4);
      if (i < n) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
    }
    const strip = new THREE.BufferGeometry();
    strip.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    strip.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
    strip.setIndex(idx);
    strip.computeVertexNormals();
    const trail = new THREE.Mesh(strip, trailMaterial(this.uTrail));
    trail.receiveShadow = true;

    const wood = loadWood();
    const desk = new THREE.Mesh(new THREE.PlaneGeometry(130, 130).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: wood, roughness: 0.5, envMapIntensity: 0.5 }));
    desk.position.y = -0.02;
    desk.receiveShadow = true;
    this.scene.add(sheet, trail, desk);
  }

  private async load() {
    const { get, rig } = await loadCast();
    if (this.disposed) return;
    const { scene, shared } = this;

    const nodes = [["st1"], ["st2", "st2_mag", "st2_lens"], ["st3", "st3_screen", "st3_stool"], ["st4", "st4_arm"], ["st5", "st5_flag"]];
    const colors = [BLUE, GOLD, BLUE, GOLD, BLUE];
    STATIONS.forEach((s, i) => {
      const place = new THREE.Group();
      place.position.set(s.x, 0.06, s.z);
      const hinge = new THREE.Group();
      place.add(hinge);
      const life = makeLife(i === 4 ? 2.3 : 2);
      const parts: Station["parts"] = {};
      for (const name of nodes[i]) hinge.add((parts[name] = dress(get(name), life, shared)));
      this.stations.push({ place, hinge, life, parts });
      scene.add(place);

      const m = new Robot(rig, colors[i], shared, i * 1.7 + 1, life);
      const [x, y, z, yaw] = WORKER_SPOTS[i];
      m.root.position.set(x, y, z);
      m.root.rotation.y = yaw;
      hinge.add(m.root);
      this.workers.push(m);
    });
    this.stations[2].parts.st3_stool.position.set(-0.18, 0, 0.72);

    this.courier = new Robot(rig, ORANGE, shared, 0);
    scene.add(this.courier.root);

    // laptop screen
    const cv = document.createElement("canvas");
    cv.width = 256;
    cv.height = 160;
    this.screen = { ctx: cv.getContext("2d")!, tex: new THREE.CanvasTexture(cv), shown: -1 };
    this.screen.tex.colorSpace = THREE.SRGBColorSpace;
    const glow = new THREE.Mesh(new THREE.PlaneGeometry(0.58, 0.355), new THREE.MeshBasicMaterial({ map: this.screen.tex, toneMapped: true }));
    glow.position.set(-0.18, 0.838, -0.2525);
    glow.rotation.x = -0.2;
    const light = new THREE.PointLight(0xffd7a0, 0, 2.4, 2);
    light.position.set(-0.18, 0.95, 0.1);
    this.stations[2].hinge.add(glow, light);
    Object.assign(this.stations[2].parts, { glow, light });

    // the document
    this.docTex = ([0, 1, 2, 3] as const).map((n) => {
      const t = new THREE.CanvasTexture(drawDocument(n));
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = 4;
      return t;
    });
    const sheet = new THREE.PlaneGeometry(0.5, 0.66, 8, 8);
    const sp = sheet.attributes.position;
    for (let i = 0; i < sp.count; i++) sp.setZ(i, 0.05 * Math.cos(sp.getX(i) * 4) - 0.045);
    sheet.computeVertexNormals();
    this.doc = new THREE.Mesh(sheet, new THREE.MeshStandardMaterial({ map: this.docTex[0], roughness: 0.85, side: THREE.DoubleSide }));
    this.doc.castShadow = true;
    this.doc.receiveShadow = true;

    const alive: LifeUniforms = { uLife: { value: 1 }, uHeight: { value: 30 } };
    this.plane = dress(get("plane"), alive, shared, false);
    this.plane.traverse((o) => {
      const m = o as THREE.Mesh;
      if (m.isMesh) (m.material as THREE.Material).side = THREE.DoubleSide;
    });
    this.stamp = dress(get("stamp"), alive, shared, false);
    this.stamp.scale.setScalar(1.15);
    this.dust = new THREE.Mesh(new THREE.RingGeometry(0.72, 1, 48).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xf3dfbb, transparent: true, depthWrite: false }));
    scene.add(this.doc, this.plane, this.stamp, this.dust);

    // human-scale things on the desk
    const prop = (name: string, x: number, z: number, ry: number, k = 1, y = -0.02) => {
      const o = dress(get(name), alive, shared, false);
      o.position.set(x, y, z);
      o.rotation.y = ry;
      o.scale.setScalar(k);
      scene.add(o);
    };
    prop("pencil", 6.6, 7.0, 0.1, 1.05, 0.07);
    prop("mug", 16.9, -6.6, -0.7, 1.45);
    prop("ruler", -4.5, -9.7, 0.03, 1.25);
    prop("clip", 13.0, 3.6, -1.45, 1.1, 0.12);

    const count = this.opts.lite ? 70 : 220;
    const mp = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) mp.set([(Math.random() - 0.5) * 30, Math.random() * 7 + 0.3, (Math.random() - 0.5) * 18], i * 3);
    const mg = new THREE.BufferGeometry();
    mg.setAttribute("position", new THREE.BufferAttribute(mp, 3));
    const dot = document.createElement("canvas");
    dot.width = dot.height = 32;
    const dc = dot.getContext("2d")!;
    const gr = dc.createRadialGradient(16, 16, 0, 16, 16, 16);
    gr.addColorStop(0, "#fff");
    gr.addColorStop(1, "rgba(255,255,255,0)");
    dc.fillStyle = gr;
    dc.fillRect(0, 0, 32, 32);
    this.motes = new THREE.Points(
      mg,
      new THREE.PointsMaterial({ map: new THREE.CanvasTexture(dot), size: 0.055, color: 0xffdca8, transparent: true, opacity: 0.3, depthWrite: false, blending: THREE.AdditiveBlending }),
    );
    scene.add(this.motes);

    await this.warmUp();
    if (this.disposed) return;
    this.ready = true;
    this.progress = this.target;
    this.lastU = this.routeU(timelineAt(this.progress));
    this.resize();
    this.update(0);
    this.draw();
    this.opts.onReady();
  }

  /** Compiles every shader up front, including those of things that appear later, so scrolling never hitches. */
  private async warmUp() {
    const hidden: THREE.Object3D[] = [];
    this.scene.traverse((o) => {
      if (!o.visible) hidden.push(o);
      o.visible = true;
    });
    this.resize();
    await this.renderer.compileAsync(this.scene, this.camera);
    if (this.disposed) return;
    this.draw();
    hidden.forEach((o) => (o.visible = false));
  }

  // -------------------------------------------------------------- public API

  setProgress(p: number) {
    this.target = clamp01(p);
  }

  setCopy(copy: SheetCopy) {
    this.drawing.draw(copy);
    this.inkTex.needsUpdate = true;
    this.orderTex.needsUpdate = true;
    this.redraw = 0;
  }

  setPointer(x: number, y: number) {
    this.pointer.set(x, y);
  }

  resize() {
    const { canvas } = this.opts;
    const w = canvas.clientWidth || 1;
    const h = canvas.clientHeight || 1;
    // phones fire resize whenever the address bar slides; the canvas itself has not changed
    if (w === this.size.w && h === this.size.h && this.dpr === this.sizedAt) return;
    this.sizedAt = this.dpr;
    this.size = { w, h };
    this.tall = matchMedia(TALL_QUERY).matches;
    this.low = !this.tall && h <= 560;
    this.shots = this.tall ? this.tallShots() : { top: TOP, risen: RISEN, steps: STEP_SHOTS, finale: FINALE };
    this.renderer.setPixelRatio(this.dpr);
    this.renderer.setSize(w, h, false);
    const W = Math.round(w * this.dpr);
    const H = Math.round(h * this.dpr);
    this.lens?.setSize(W, H);
    this.shared.uResolution.value.set(W, H);
    this.shared.uInkWidth.value = 1.5 * this.dpr;
    this.camera.aspect = w / h;
    this.framed = -1;
    this.camera.updateProjectionMatrix();
  }

  private framed = -1;
  private sizedAt = 0;
  private tall = false;
  /** A phone on its side: the tabs take a quarter of the height, so sit lower and further back. */
  private low = false;
  private shots = { top: TOP, risen: RISEN, steps: STEP_SHOTS, finale: FINALE };

  private tallShots() {
    const { w, h } = this.size;
    const perUnit = 2 * Math.tan((this.camera.fov / 2) * deg);
    const stage = Math.max(0.25, (h - TALL_ABOVE - TALL_BELOW) / h);
    const fit = ({ wide, high, ...shot }: TallShot): Shot => ({ ...shot, dist: Math.max(wide / (w / h), high / stage) / perUnit });
    return { top: fit(TALL_TOP), risen: fit(TALL_RISEN), steps: TALL_STEPS.map(fit), finale: fit(TALL_FINALE) };
  }

  /** Keeps the action clear of the text: right of it on wide screens, above it on tall ones, below it at the end. */
  private frameFor(finale: number) {
    const k = ease(finale, 0, 0.85);
    if (k === this.framed) return;
    this.framed = k;
    const { w, h } = this.size;
    if (!this.tall) this.camera.setViewOffset(w, h, -w * lerp(0.175, 0, k), -h * lerp(this.low ? 0.13 : 0.02, 0.13, k), w, h);
    else this.camera.setViewOffset(w, h, 0, (TALL_BELOW - TALL_ABOVE) / 2, w, h);
  }

  setRunning(on: boolean) {
    if (on === this.running || this.disposed) return;
    this.running = on;
    cancelAnimationFrame(this.raf);
    if (on) {
      this.last = performance.now();
      this.raf = requestAnimationFrame(this.frame);
    }
  }

  dispose() {
    this.setRunning(false);
    this.disposed = true;
    this.scene.traverse((o) => {
      const m = o as THREE.Mesh;
      m.geometry?.dispose();
      for (const mat of m.material ? [m.material].flat() : []) {
        (mat as THREE.MeshStandardMaterial).map?.dispose();
        mat.dispose();
      }
    });
    this.scene.environment?.dispose();
    this.inkTex.dispose();
    this.orderTex.dispose();
    this.docTex.forEach((t) => t.dispose());
    this.lamp.shadow.dispose();
    this.sun.shadow.dispose();
    this.lens?.dispose();
    this.renderer.dispose();
  }

  // ------------------------------------------------------------------- loop

  private frame = (now: number) => {
    if (!this.running) return;
    this.raf = requestAnimationFrame(this.frame);
    const raw = (now - this.last) / 1000;
    this.last = now;
    if (!this.ready) return;
    const dt = Math.min(raw, 0.05);
    this.adapt(raw);
    this.progress += (this.target - this.progress) * (1 - Math.exp(-dt * 7));
    if (Math.abs(this.target - this.progress) < 1e-5) this.progress = this.target;
    this.update(dt);
    this.draw();
  };

  /** Drops depth of field, then resolution, if the device cannot keep up. */
  private adapt(raw: number) {
    if (raw > 2) return; // back from another tab
    this.slow = Math.max(0, this.slow + (raw > 0.1 ? 10 : raw > 0.026 ? 1 : -1.5));
    if (this.slow < 45) return;
    this.slow = 0;
    if (this.dpr > 1.25) this.dpr = Math.max(1.25, this.dpr * 0.78);
    else if (this.lens?.enabled) this.lens.enabled = false;
    else if (this.dpr > 0.8) this.dpr = 0.8;
    else return;
    this.resize();
  }

  private routeU(s: TimelineState) {
    if (s.step < 0) return 0;
    const from = s.step ? STOP_U[s.step - 1] : 0;
    return lerp(from, STOP_U[s.step], smooth(s.walk));
  }

  private update(dt: number) {
    this.time += dt;
    const s = timelineAt(this.progress);
    this.redraw = Math.min(1, this.redraw + dt / 1.5);
    const drawn = Math.min(s.draw, smooth(this.redraw));
    this.uDraw.value = drawn;
    this.shared.uDrawX.value = lerp(-15.5, 16.5, ease(s.draw, 0.12, 1));

    this.moveStations(s);
    this.moveCourier(s, dt);
    this.moveWorkers(s);
    this.moveDocument(s);
    this.courier.apply(true);
    this.workers.forEach((w) => w.apply(true));
    this.moveLight(s, dt);
    this.moveCamera(s, dt);

    const mp = this.motes.geometry.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < mp.count; i++) {
      mp.setX(i, mp.getX(i) + Math.sin(this.time * 0.3 + i) * dt * 0.09);
      let y = mp.getY(i) + dt * (0.03 + 0.05 * Math.sin(i * 7.1));
      if (y > 7.5) y = 0.3;
      else if (y < 0.2) y = 7.4;
      mp.setY(i, y);
    }
    mp.needsUpdate = true;
  }

  /** How far through its own act station i is, 0..1 (done = 1). */
  private act(s: TimelineState, i: number) {
    return s.step > i ? 1 : s.step === i ? s.work : 0;
  }

  private lifeOf(s: TimelineState, i: number) {
    if (s.step > i) return 1;
    return s.step === i ? ease(s.walk, 0.45, 1.0) : 0;
  }

  private moveStations(s: TimelineState) {
    this.stations.forEach((st, i) => {
      const up = ease(s.rise, i * 0.1, 0.56 + i * 0.11);
      st.hinge.rotation.x = -Math.PI / 2 * (1 - up);
      st.hinge.scale.z = lerp(0.02, 1, up);
      st.place.rotation.y = STATIONS[i].yaw * ease(s.rise, 0.25 + i * 0.08, 0.68 + i * 0.08);
      st.life.uLife.value = this.lifeOf(s, i);
      st.place.traverse((o) => {
        if (o.userData.glass) o.visible = st.life.uLife.value > 0.8;
      });
    });
    const t = this.time;
    const [, s2, s3, s4, s5] = this.stations;

    const look = this.act(s, 1);
    const swing = -1.25 + 1.25 * ease(look, 0.16, 0.34) - 0.9 * ease(look, 0.8, 0.95);
    const hover = look > 0.3 && look < 0.82 ? Math.sin(t * 1.1) * 0.05 : 0;
    s2.parts.st2_mag.rotation.y = s2.parts.st2_lens.rotation.y = (swing + hover) * ease(s.rise, 0.5, 1);

    const typed = this.act(s, 2);
    this.paintScreen(s3.life.uLife.value > 0.9 ? typed : -1);
    s3.parts.glow.visible = s3.life.uLife.value > 0.9;
    (s3.parts.light as THREE.PointLight).intensity = s3.parts.glow.visible ? 1.5 * (0.95 + 0.05 * Math.sin(t * 9)) : 0;

    const gate = this.act(s, 3);
    s4.parts.st4_arm.rotation.z = 1.25 * ease(gate, 0.8, 0.98);

    this.waveFlag(s5.parts.st5_flag as THREE.Mesh, s5.life.uLife.value);

    // the stamp: human-sized, comes from outside the frame
    const drop = ease(gate, 0.12, 0.34);
    const slam = Math.pow(span(gate, 0.42, 0.5), 3);
    const lift = ease(gate, 0.6, 0.8);
    const rest = 0.215;
    let y = lerp(12, 2.5, drop);
    y = lerp(y, rest, slam);
    y = lerp(y, 13, lift);
    const wait = drop * (1 - slam) * (1 - lift);
    this.stamp.position.set(5 + (1 - drop) * 2.4 + lift * 2, y + Math.sin(t * 1.6) * 0.06 * wait, 1.05 - (1 - drop) * 1.5);
    this.stamp.rotation.set(-0.12 * wait, 0, -0.35 * (1 - drop) - 0.1 * wait - 0.4 * lift);
    this.stamp.visible = gate > 0.005 && gate < 0.82;

    const puff = span(gate, 0.495, 0.62);
    this.dust.visible = puff > 0 && puff < 1;
    this.dust.position.set(5, 0.16 - puff * 0.06, 1.05);
    this.dust.scale.setScalar(0.62 + (1 - (1 - puff) ** 3) * 1.5);
    this.dust.material.opacity = (1 - puff) ** 2 * 0.6;
  }

  private paintScreen(u: number) {
    const line = u < 0 ? -2 : Math.floor(ease(u, 0.22, 0.75) * 40);
    if (line === this.screen.shown) return;
    this.screen.shown = line;
    const { ctx: c, tex } = this.screen;
    c.fillStyle = "#2a1c10";
    c.fillRect(0, 0, 256, 160);
    c.fillStyle = "#e0571f";
    c.fillRect(16, 14, 60, 10);
    for (let i = 0; i < Math.max(0, line); i++) {
      const row = Math.floor(i / 5);
      const x = 16 + (i % 5) * 45;
      c.fillStyle = i === line - 1 ? "#fff3da" : ["#e9c58d", "#f3e3c4", "#c8a97e"][(i * 7) % 3];
      c.fillRect(x, 38 + row * 14, 26 + ((i * 13) % 15), 6);
    }
    tex.needsUpdate = true;
  }

  private waveFlag(flag: THREE.Mesh, k: number) {
    const p = flag.geometry.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i);
      p.setZ(i, k * x * 0.22 * Math.sin(x * 9 - this.time * 4.2) + k * x * 0.05 * Math.sin(this.time * 2.3));
    }
    p.needsUpdate = true;
    flag.geometry.computeVertexNormals();
  }

  /** Point both hands at a world position, if it is close enough to hold. */
  private hold(m: Robot, at: V3, k = 1, spread = 0.2) {
    const c = m.hinge.worldToLocal(at.clone());
    if (k <= 0) return;
    for (const [hand, sx] of [[m.pose.handL, 1], [m.pose.handR, -1]] as const) hand.lerp(v(c.x + sx * spread, c.y - 0.06, c.z - 0.03), k);
  }

  private moveCourier(s: TimelineState, dt: number) {
    const c = this.courier;
    const u = this.routeU(s);
    const at = ROUTE.getPointAt(u);
    const tan = ROUTE.getTangentAt(u);
    const moved = (u - this.lastU) * ROUTE_LENGTH;
    this.lastU = u;
    this.walkPhase += moved * 5.4;
    const speed = dt > 0 ? Math.min(1, Math.abs(moved) / dt / 0.7) : 0;
    this.stride += (speed - this.stride) * (1 - Math.exp(-dt * 10));

    const up = ease(s.rise, 0, 0.6);
    c.hinge.rotation.x = (-Math.PI / 2) * (1 - up);
    c.hinge.scale.z = lerp(0.02, 1, up);
    c.life.uLife.value = ease(s.rise, 0.7, 1);

    // step up onto the approval pad on the way through the gate
    const pad = 1 - smooth(span(Math.hypot(at.x - 5, at.z - 1.05), 0.5, 0.85));
    c.root.position.set(at.x, 0.06 + pad * 0.13, at.z);

    const heading = Math.atan2(tan.x, tan.z);
    const facing = [0.1, 0.35, 0.55, 0.5, 0.75][Math.max(0, s.step)];
    const st = STATIONS[Math.max(0, s.step)];
    const toward = Math.atan2(st.x - at.x, st.z - at.z);
    const settle = s.step < 0 ? 0 : ease(s.walk, 0.82, 1);
    const turn = (a: number, b: number, k: number) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * k;
    let yaw = turn(heading, turn(toward, 0, facing), settle);
    yaw = turn(0, yaw, up);
    yaw = turn(yaw, 0.1, s.finale);
    c.root.rotation.y = yaw;

    c.idle(this.time);
    const g = this.stride;
    const f = this.walkPhase;
    const p = c.pose;
    const lift = (x: number) => Math.max(0, Math.cos(x)) * 0.1 * g;
    p.footL.set(0.14, 0.05 + lift(f), Math.sin(f) * 0.17 * g);
    p.footR.set(-0.14, 0.05 + lift(f + Math.PI), Math.sin(f + Math.PI) * 0.17 * g);
    p.hip.y += Math.abs(Math.cos(f)) * 0.035 * g - 0.012 * g;
    p.hipRot.set(0.06 * g, Math.sin(f) * 0.12 * g, Math.sin(f) * 0.07 * g);
    p.head.z += -Math.sin(f) * 0.07 * g;
    p.tail += Math.sin(f) * 0.9 * g;
    p.handL.lerp(v(0.36, 0.34, -Math.sin(f) * 0.2 + 0.05), g);
    p.handR.lerp(v(-0.36, 0.34, Math.sin(f) * 0.2 + 0.05), g);

    if (s.step === 3) {
      // watch the stamp come down, flinch, then relax
      const awe = ease(s.work, 0.1, 0.3) * (1 - ease(s.work, 0.62, 0.8));
      p.head.x -= 0.5 * awe;
      p.head.y *= 1 - awe;
      const hit = span(s.work, 0.49, 0.6);
      if (hit > 0 && hit < 1) c.hop(Math.sin(hit * Math.PI) * 1.1);
    }
    if (s.step === 4) p.head.x -= 0.25 * ease(s.work, 0.7, 0.85);
    c.cheer(this.time, ease(s.finale, 0.05, 0.3));
  }

  private moveWorkers(s: TimelineState) {
    const t = this.time;
    this.workers.forEach((w, i) => {
      const alive = this.lifeOf(s, i);
      const u = this.act(s, i);
      w.idle(this.time);
      const p = w.pose;
      const busy = alive * (1 - ease(s.finale, 0, 0.2));
      if (alive < 0.5) {
        // drawings hold still
        p.blink = 1;
        p.head.set(0, 0, 0);
        p.spine.set(0, 0, 0);
        p.tail = 0.4;
      }
      if (i === 0) {
        // sort the mail between hand-overs
        const reach = busy * (u > 0.8 || u < 0.04 ? 1 : 0);
        const r = (Math.sin(t * 1.7) + 1) / 2;
        p.handR.lerp(v(-0.42, 0.45 + r * 0.4, 0.42), reach);
        p.head.y += 0.35 * reach;
      }
      if (i === 1) {
        const lean = busy * ease(u, 0.2, 0.36) * (1 - ease(u, 0.78, 0.9));
        p.spine.x += 0.2 * lean;
        p.head.x += 0.16 * lean;
        p.head.y = lerp(p.head.y, 0.3 + Math.sin(t * 1.2) * 0.14, lean);
        p.handL.lerp(v(0.32, 0.62, 0.42), busy);
        p.handR.lerp(v(-0.26, 0.62, 0.42), busy);
        const nod = u > 0.62 && u < 0.76 ? Math.sin(t * 9) * 0.09 : 0;
        p.head.x += nod;
      }
      if (i === 2) {
        // seated; types whenever there is something to type
        p.hip.y += 0.1;
        p.hip.z = 0.0;
        p.footL.set(0.15, 0.2, 0.2);
        p.footR.set(-0.15, 0.2, 0.2);
        const typing = busy * ease(u, 0.2, 0.26) * (1 - ease(u, 0.78, 0.84));
        const k = (o: number) => Math.max(0, Math.sin(t * 15 + o)) * 0.055;
        p.handL.lerp(v(0.13 + Math.sin(t * 3.1) * 0.05, 0.69 + k(0), 0.5), busy);
        p.handR.lerp(v(-0.13 + Math.sin(t * 2.7) * 0.05, 0.69 + k(2.4), 0.5), busy);
        if (typing < 0.5) p.handL.y = p.handR.y = 0.69;
        p.spine.x += 0.16 * busy;
        p.head.x += Math.sin(t * 7.5) * 0.025 * typing;
        p.head.y = lerp(p.head.y, Math.sin(t * 1.6) * 0.1, typing);
      }
      if (i === 3) {
        const awe = ease(u, 0.1, 0.3) * (1 - ease(u, 0.62, 0.8));
        p.head.x -= 0.45 * awe;
        p.head.y = lerp(p.head.y, -0.25, awe);
        const hit = span(u, 0.49, 0.6);
        if (hit > 0 && hit < 1) w.hop(Math.sin(hit * Math.PI) * 1.3);
        // wave the courier through
        const wave = busy * ease(u, 0.82, 0.92);
        p.handR.lerp(v(-0.42 + Math.sin(t * 5) * 0.14, 0.72, 0.3), wave);
      }
      if (i === 4) {
        const wind = ease(u, 0.52, 0.66) * (1 - ease(u, 0.7, 0.75));
        const throwK = ease(u, 0.7, 0.75) * (1 - ease(u, 0.86, 1));
        p.spine.y = -0.55 * wind + 0.4 * throwK;
        p.spine.x += -0.12 * wind + 0.25 * throwK;
        p.handR.lerp(v(-0.42, 0.95, -0.2), wind);
        p.handR.lerp(v(-0.12, 0.85, 0.55), throwK);
        p.head.x -= 0.28 * ease(u, 0.76, 0.9);
      }
      w.cheer(this.time, alive * ease(s.finale, 0.08 + i * 0.03, 0.34 + i * 0.03));
    });
  }

  private moveDocument(s: TimelineState) {
    const { doc, courier, workers, stations } = this;
    stations.forEach((st) => st.place.updateMatrixWorld(true));
    courier.root.updateMatrixWorld(true);
    type Spot = { p: V3; q: THREE.Quaternion };
    const spot = (o: THREE.Object3D, p: V3, rx: number, ry = 0): Spot => {
      const q = o.getWorldQuaternion(new THREE.Quaternion());
      return { p: o.localToWorld(p.clone()), q: q.multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, 0, "YXZ"))) };
    };
    const carry = spot(courier.root, v(0, 0.6 + Math.abs(Math.cos(this.walkPhase)) * 0.03 * this.stride, 0.46), -0.28);
    const carried = (i: number) => spot(workers[i].root, v(0, 0.6, 0.46), -0.28);
    const go = (a: Spot, b: Spot, k: number, arc: number): Spot => {
      const e = smooth(k);
      const p = a.p.clone().lerp(b.p, e);
      p.y += Math.sin(e * Math.PI) * arc;
      return { p, q: a.q.clone().slerp(b.q, e) };
    };

    let at = carry;
    let stage = Math.max(0, s.step);
    const u = s.work;
    const step = s.step;
    let courierHolds = step > 0 ? 1 : 0;
    if (step <= 0) {
      stage = 0;
      const slot = spot(stations[0].hinge, v(0, 0.92, 0.36), 0);
      const w = carried(0);
      at = u < 0.42 ? go(slot, w, span(u, 0.05, 0.36), 0.12) : go(w, carry, span(u, 0.46, 0.78), 0.3);
      courierHolds = ease(u, 0.6, 0.76);
      this.hold(workers[0], at.p, ease(u, 0.04, 0.16) * (1 - ease(u, 0.62, 0.74)));
    } else if (step === 1) {
      const board = spot(stations[1].hinge, v(-0.18, 0.68, 0.05), -Math.PI / 2);
      at = u < 0.5 ? go(carry, board, span(u, 0.0, 0.2), 0.55) : go(board, carry, span(u, 0.8, 1), 0.55);
      courierHolds = u < 0.5 ? 1 - ease(u, 0.08, 0.18) : ease(u, 0.86, 0.96);
      stage = u > 0.66 ? 1 : 0;
    } else if (step === 2) {
      const side = spot(stations[2].hinge, v(0.38, 0.625, 0.12), -Math.PI / 2, -0.25);
      at = u < 0.5 ? go(carry, side, span(u, 0.0, 0.2), 0.6) : go(side, carry, span(u, 0.8, 1), 0.6);
      courierHolds = u < 0.5 ? 1 - ease(u, 0.08, 0.18) : ease(u, 0.86, 0.96);
      stage = u > 0.76 ? 2 : 1;
    } else if (step === 3) {
      const pad = spot(stations[3].hinge, v(0, 0.155, 0.35), -Math.PI / 2, 0.2);
      at = u < 0.5 ? go(carry, pad, span(u, 0.0, 0.12), 0.5) : go(pad, carry, span(u, 0.78, 0.98), 0.5);
      courierHolds = u < 0.5 ? 1 - ease(u, 0.04, 0.1) : ease(u, 0.84, 0.94);
      stage = u > 0.5 ? 3 : 2;
    } else if (step === 4) {
      const w = carried(4);
      at = go(carry, w, span(u, 0.0, 0.28), 0.7);
      courierHolds = 1 - ease(u, 0.08, 0.2);
      stage = 3;
      this.hold(workers[4], at.p, ease(u, 0.16, 0.28) * (1 - ease(u, 0.52, 0.6)));
    }
    this.hold(courier, at.p, courierHolds * (1 - ease(s.finale, 0, 0.1)));

    doc.position.copy(at.p);
    doc.quaternion.copy(at.q);
    const map = this.docTex[Math.min(3, stage)];
    if (doc.material.map !== map) doc.material.map = map;
    const fold = step === 4 ? ease(u, 0.34, 0.46) : 0;
    doc.scale.set(1 - fold, 1 - fold * 0.5, 1);
    if (fold) doc.rotateY(fold * 5);
    doc.visible = this.stations[0].life.uLife.value > 0.95 && fold < 0.98;

    // …and out it goes, as a paper plane
    const { plane } = this;
    plane.visible = step === 4 && u > 0.38;
    if (!plane.visible) return;
    const hand = workers[4].root.localToWorld(v(-0.1, 0.72, 0.5));
    const back = workers[4].root.localToWorld(v(-0.42, 1.0, -0.15));
    const fwd = workers[4].root.localToWorld(v(0, 0.95, 0.7));
    const wind = ease(u, 0.52, 0.66);
    const flight = span(u, 0.71, 1) * 0.55 + s.finale * 0.45;
    plane.scale.setScalar(Math.max(0.001, ease(u, 0.38, 0.48) * 1.35));
    if (flight <= 0) {
      plane.position.copy(hand).lerp(back, wind).lerp(fwd, ease(u, 0.68, 0.715));
      plane.rotation.set(-0.25 * wind, WORKER_SPOTS[4][3], 0, "YXZ");
      return;
    }
    const path = new THREE.CatmullRomCurve3([fwd, ...FLIGHT], false, "centripetal");
    const f = Math.min(0.999, flight);
    // once the sun is up it keeps circling over the finished plan
    const orbit = (t: number) => v(9 * Math.sin(t), 3.5 + Math.sin(t * 2) * 0.4, -1 + 4.2 * Math.cos(t));
    const t = this.time * 0.42;
    const k = ease(s.finale, 0.25, 1);
    const dir = path.getTangentAt(f).lerp(orbit(t + 0.02).sub(orbit(t)).normalize(), k).normalize();
    const next = path.getTangentAt(Math.min(1, f + 0.04)).lerp(orbit(t + 0.3).sub(orbit(t + 0.28)).normalize(), k);
    plane.position.copy(path.getPointAt(f)).lerp(orbit(t), k);
    const yaw = Math.atan2(dir.x, dir.z);
    const veer = Math.atan2(next.x, next.z) - yaw;
    plane.rotation.set(-Math.asin(dir.y), yaw, -Math.atan2(Math.sin(veer), Math.cos(veer)) * 1.6 + Math.sin(this.time * 1.7) * 0.06, "YXZ");
  }

  private moveLight(s: TimelineState, dt: number) {
    const { lamp, sun, sky, lampAt } = this;
    const dawn = smooth(clamp01(s.step < 4 ? 0 : ease(s.work, 0.55, 1) * 0.3 + s.finale * 0.8));
    const wide = 1 - ease(s.rise, 0.3, 1) * (1 - s.finale);
    // the lamp pool follows the work
    const goal = s.step < 0 ? v(-1, 0, 0) : this.courier.root.position.clone().lerp(this.stations[s.step].place.position, 0.55);
    goal.lerp(v(0, 0, 0), wide);
    lampAt.lerp(goal, dt ? 1 - Math.exp(-dt * 3.5) : 1);
    lamp.position.set(lampAt.x - 5.5, 13 + wide * 6, lampAt.z + 3.5 - wide * 3);
    lamp.target.position.copy(lampAt);
    lamp.angle = lerp(0.44, 0.74, wide);
    lamp.intensity = lerp(1000, 2500, wide) * (1 - dawn * 0.88);

    const a = lerp(0, 1, dawn);
    sun.color.set(0x86a8e0).lerp(new THREE.Color(0xffc07a), smooth(clamp01(dawn * 1.6)));
    sun.intensity = lerp(0.2, this.opts.lite ? 3.6 : 6.2, a);
    // moonlight is too faint for its shadows to show, so skip that pass until dawn
    sun.shadow.intensity = smooth(clamp01(a * 6));
    sun.shadow.autoUpdate = a > 0;
    const dir = v(lerp(10, 13, a), lerp(14, 8.2, a), lerp(-12, -14, a)).normalize();
    sun.position.copy(dir).multiplyScalar(36);
    sun.target.position.set(0, 0, 0);
    const bars = sun.userData.bars as THREE.Group;
    bars.position.copy(dir).multiplyScalar(30);
    bars.lookAt(0, 0, 0);
    sky.intensity = lerp(0.22, 1.5, a);
    sky.color.set(0x9db4d8).lerp(new THREE.Color(0xdfe6f5), a);
    this.scene.environmentIntensity = lerp(0.3, 0.62, a);
    const bg = this.scene.background as THREE.Color;
    bg.set(0x0d0804).lerp(new THREE.Color(0x6b3f1d), a);
    this.scene.fog!.color.copy(bg);
    this.motes.material.opacity = lerp(0.35, 0.8, a);
    this.renderer.toneMappingExposure = lerp(1, 1.08, a);
    if (this.lens) this.lens.grade.uniforms.uVignette.value = lerp(1, 0.55, a);
  }

  private moveCamera(s: TimelineState, dt: number) {
    const { tall } = this;
    const { top, risen, steps, finale } = this.shots;
    let shot: Shot;
    if (s.step < 0) {
      shot = mixShot(top, risen, ease(s.rise, 0.0, 1));
      // the sheet is wider than a phone, so follow the pen across it
      if (tall) shot.focus[0] += TALL_PAN * ease(s.draw, 0.25, 1) * (1 - ease(s.rise, 0, 1));
    } else {
      const from = s.step ? steps[s.step - 1] : risen;
      shot = mixShot(from, steps[s.step], ease(s.walk, 0.05, 1));
      // creep in while the work happens
      shot.dist *= 1 - 0.07 * smooth(s.work);
      shot.az += 5 * (s.work - 0.5) * (s.step % 2 ? -1 : 1) * ease(s.walk, 0.6, 1);
      shot = mixShot(shot, finale, ease(s.finale, 0, 0.85));
    }
    const dist = tall ? shot.dist : shot.dist * Math.max(1, 1.5 / this.camera.aspect) * (this.low ? 1.2 : 1);

    this.pointerEased.lerp(this.pointer, 1 - Math.exp(-dt * 4));
    const flat = 1 - ease(shot.el, 60, 89);
    const az = (shot.az + this.pointerEased.x * 5 * flat) * deg;
    const el = Math.min(89.5, shot.el - this.pointerEased.y * 3 * flat) * deg;
    const f = v(...shot.focus);
    this.camera.position.set(f.x + dist * Math.sin(az) * Math.cos(el), f.y + dist * Math.sin(el), f.z + dist * Math.cos(az) * Math.cos(el));

    if (s.step === 3 && s.work > 0.5 && s.work < 0.66) {
      const k = (1 - span(s.work, 0.5, 0.66)) ** 2 * 0.09;
      this.camera.position.y += Math.sin(s.work * 900) * k;
      this.camera.position.x += Math.cos(s.work * 700) * k * 0.6;
    }
    this.camera.lookAt(f);
    this.fill.position.copy(this.camera.position).add(v(2, 3, 0));
    this.fill.target.position.copy(f);
    this.fill.intensity = lerp(0.25, 0.95, flat);
    this.frameFor(s.finale);
    this.uTrail.value = this.routeU(s);
    this.focus = dist;
    const fog = this.scene.fog as THREE.Fog;
    fog.near = dist + 8;
    fog.far = dist * 1.4 + 42;
    this.aperture = lerp(0.6, 2.6, 1 - (tall ? ease(shot.dist, 20, 50) : ease(shot.dist, 11, 26))) * flat;
  }

  private focus = 10;
  private aperture = 2;

  private draw() {
    if (!this.lens) return this.renderer.render(this.scene, this.camera);
    this.lens.grade.uniforms.uTime.value = (this.time * 60) % 100;
    this.lens.render(this.scene, this.camera, this.focus, this.aperture);
  }
}
