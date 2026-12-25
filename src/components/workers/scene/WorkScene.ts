import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { TALL_QUERY } from "@/components/home/plan/framing";
import { type LifeUniforms, type SharedUniforms } from "@/components/home/plan/materials";
import { Robot } from "@/components/home/plan/robot";
import { dress, loadWood, roomLight } from "@/components/home/plan/stage";
import { clamp01, ease, span } from "@/components/home/plan/timeline";
import type { ActName } from "@/lib/worker-schema";
import { ACT_BUILDERS, Bot, type Act } from "./acts";
import { BLUE, GOLD, ORANGE, loadLettering, paper, signpost, stamped, v, type Paper } from "./props";

export interface Job {
  act: ActName;
  cards: [string, string, string];
  result: string;
  /** index of the step that waits for a person */
  gate: number;
  /** picks the bandana */
  tint: number;
}

export interface JobState {
  step: number;
  /** the worker is standing in front of the visitor, asking */
  waiting: boolean;
  verdict: "none" | "approved" | "rejected";
}

export interface WorkOptions {
  canvas: HTMLCanvasElement;
  /** department slug: which set of props to stand on the desk */
  set: string;
  job: Job;
  lite: boolean;
  onReady: () => void;
  onState: (s: JobState) => void;
}

const TINTS = [ORANGE, BLUE, GOLD];
const LAST = 4;
/** Where the worker stands to ask its question. */
const ASK = v(0.35, 0, 1.75);
const DEG = Math.PI / 180;

const files = new Map<string, Promise<THREE.Group>>();
function load(url: string) {
  let f = files.get(url);
  if (!f) {
    f = new GLTFLoader().loadAsync(url).then((g) => g.scene);
    f.catch(() => files.delete(url));
    files.set(url, f);
  }
  return f;
}

/** One robot at work on one case, on its department's desk. Loops, and stops at the decision until somebody answers. */
export class WorkScene {
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(26, 1, 1, 120);
  private shared: SharedUniforms = { uDrawX: { value: 1e3 }, uResolution: { value: new THREE.Vector2(1, 1) }, uInkWidth: { value: 1 } };
  private real: LifeUniforms = { uLife: { value: 1 }, uHeight: { value: 40 } };
  private sun = new THREE.DirectionalLight(0xffa04e, 3.6);
  private key = new THREE.DirectionalLight(0xfff0dc, 2.7);
  private robotSource!: THREE.Group;
  private setSource!: THREE.Group;
  private bot!: Bot;
  private act: Act | null = null;
  private ask: Paper | null = null;
  private no: THREE.Mesh | null = null;
  private sign: THREE.Group | null = null;
  private spinners: { o: THREE.Object3D; axis: "x" | "y" | "z"; swing: boolean }[] = [];
  private job: Job;
  private step = 0;
  private p = 0;
  private verdict: JobState["verdict"] = "none";
  private since = 0;
  private rest = 0;
  private time = 0;
  private last = 0;
  private raf = 0;
  private slow = 0;
  private running = false;
  private ready = false;
  private disposed = false;
  private pointer = new THREE.Vector2();
  private gaze = new THREE.Vector2();
  private dpr = Math.min(window.devicePixelRatio || 1, 1.75);
  private size = { w: 0, h: 0, dpr: 0 };
  private tall = false;

  constructor(private opts: WorkOptions) {
    this.job = opts.job;
    this.renderer = new THREE.WebGLRenderer({ canvas: opts.canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
    this.renderer.setClearColor(0, 0);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    this.renderer.toneMapping = THREE.NeutralToneMapping;
    this.scene.environment = roomLight(this.renderer);
    this.scene.environmentIntensity = 0.75;
    const { sun, key, scene } = this;
    for (const l of [sun, key]) {
      l.castShadow = true;
      l.shadow.mapSize.setScalar(opts.lite ? 1024 : 2048);
      Object.assign(l.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5, near: 1, far: 40 });
      l.shadow.bias = -0.0008;
      l.shadow.normalBias = 0.02;
      l.shadow.radius = 5;
    }
    sun.position.set(-7, 6, -10);
    key.position.set(-5, 9, 11);
    scene.add(sun, sun.target, key, key.target, new THREE.HemisphereLight(0xfff1dc, 0xb06a3a, 0.95));

    const depth = 60;
    const wood = loadWood();
    wood.repeat.set(9, 4.2);
    const desk = new THREE.Mesh(new THREE.PlaneGeometry(130, depth).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: wood, roughness: 0.62, envMapIntensity: 0.35 }));
    desk.position.set(0, 0, depth / 2 - 6.5);
    desk.receiveShadow = true;
    scene.add(desk);
  }

  async load() {
    const [robot, set] = await Promise.all([load("/models/robot.glb"), load(`/models/sets/${this.opts.set}.glb`), loadLettering()]);
    if (this.disposed) return;
    this.robotSource = robot;
    this.setSource = set;
    for (const node of [...set.children]) {
      if (node.name === "token") continue;
      const o = dress(node, this.real, this.shared, false);
      const home = new THREE.Group();
      home.add(o);
      if (node.name !== "back") {
        home.position.set(2.0, 0, 0.1);
        home.rotation.y = -0.3;
      }
      this.scene.add(home);
      // Blender's axes: y points away from the viewer, z up
      const spin = node.name.match(/^spin_([xyz])/)?.[1];
      if (spin) this.spinners.push({ o, axis: spin === "x" ? "x" : spin === "y" ? "z" : "y", swing: /beam|arm|swing/.test(node.name) });
    }
    this.cast();
    this.resize();
    await this.renderer.compileAsync(this.scene, this.camera);
    if (this.disposed) return;
    this.ready = true;
    this.update(0);
    this.renderer.render(this.scene, this.camera);
    this.opts.onReady();
    this.tell();
  }

  /** Puts on the performance for the current job. */
  private cast() {
    const { job, scene } = this;
    if (this.bot) scene.remove(this.bot.robot.root);
    for (const o of [this.act?.group, this.ask?.mesh, this.sign]) if (o) this.drop(o);
    const rig = this.robotSource.getObjectByName("robot")!;
    this.bot = new Bot(new Robot(rig, TINTS[job.tint % 3], this.shared, 1.7 + job.tint, this.real));
    this.bot.at.set(0.4, 0, 0.2);
    scene.add(this.bot.robot.root);

    const copy = (from: THREE.Group, name: string) => () => dress(from.getObjectByName(name)!, this.real, this.shared, false);
    this.act = ACT_BUILDERS[job.act]({
      token: copy(this.setSource, "token"),
      stamp: copy(this.robotSource, "stamp"),
      plane: () => {
        const o = copy(this.robotSource, "plane")();
        o.traverse((m) => (m as THREE.Mesh).isMesh && (((m as THREE.Mesh).material as THREE.Material).side = THREE.DoubleSide));
        const g = new THREE.Group();
        g.add(o);
        return g;
      },
      cards: job.cards,
      accent: TINTS[job.tint % 3],
    });
    this.ask = paper("Your call", 0);
    this.no = stamped(false);
    this.no.position.copy(this.ask.seal.position);
    this.ask.mesh.add(this.no);
    this.sign = signpost(job.result);
    this.sign.position.set(1.08, 0, 1.3);
    this.sign.rotation.y = -0.16;
    scene.add(this.act.group, this.ask.mesh, this.sign);
    this.restart();
  }

  private drop(o: THREE.Object3D) {
    this.scene.remove(o);
    o.traverse((c) => {
      const m = c as THREE.Mesh;
      if (!m.isMesh) return;
      for (const mat of [m.material].flat()) {
        (mat as THREE.MeshStandardMaterial).map?.dispose();
        mat.dispose();
      }
    });
  }

  private restart() {
    this.step = 0;
    this.p = 0;
    this.verdict = "none";
    this.since = this.rest = 0;
    this.tell();
  }

  private tell() {
    this.opts.onState({ step: this.step, waiting: this.waiting, verdict: this.verdict });
  }
  private get waiting() {
    return this.step === this.job.gate && this.verdict === "none";
  }

  setJob(job: Job) {
    this.job = job;
    if (this.ready) this.cast();
  }

  /** Jump to a step, as if the ones before had just been done. */
  goTo(step: number) {
    this.step = step;
    this.p = 0;
    this.rest = 0;
    this.verdict = step > this.job.gate ? "approved" : "none";
    this.since = this.verdict === "approved" ? 9 : 0;
    this.tell();
  }

  answer(ok: boolean) {
    if (!this.waiting) return;
    this.verdict = ok ? "approved" : "rejected";
    this.since = 0;
    this.tell();
  }

  setPointer(x: number, y: number) {
    this.pointer.set(x, y);
  }

  resize() {
    const { canvas } = this.opts;
    const [w, h] = [canvas.clientWidth || 1, canvas.clientHeight || 1];
    if (w === this.size.w && h === this.size.h && this.dpr === this.size.dpr) return;
    this.size = { w, h, dpr: this.dpr };
    this.tall = matchMedia(TALL_QUERY).matches;
    this.renderer.setPixelRatio(this.dpr);
    this.renderer.setSize(w, h, false);
    this.shared.uResolution.value.set(w * this.dpr, h * this.dpr);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    if (this.ready && !this.running) this.renderer.render(this.scene, this.camera);
  }

  setRunning(on: boolean) {
    if (on === this.running || this.disposed) return;
    this.running = on;
    cancelAnimationFrame(this.raf);
    if (!on) return;
    this.last = performance.now();
    this.raf = requestAnimationFrame(this.frame);
  }

  private frame = (now: number) => {
    if (!this.running) return;
    this.raf = requestAnimationFrame(this.frame);
    const raw = (now - this.last) / 1000;
    this.last = now;
    if (!this.ready) return;
    this.adapt(raw);
    this.update(Math.min(raw, 0.05));
    this.renderer.render(this.scene, this.camera);
  };

  /** Trades resolution for frame rate on devices that cannot keep up. */
  private adapt(raw: number) {
    if (raw > 2) return; // back from another tab
    this.slow = Math.max(0, this.slow + (raw > 0.1 ? 10 : raw > 0.026 ? 1 : -1.5));
    if (this.slow < 45 || this.dpr <= 0.8) return;
    this.slow = 0;
    this.dpr = Math.max(0.8, this.dpr * 0.78);
    this.resize();
  }

  /** The worker's own steps: everything but the arrival, the decision and the last one. */
  private get workSteps() {
    const { gate } = this.job;
    const list = [1, 2, 3].filter((i) => i !== gate);
    return gate === LAST ? [1, 2, 3] : list;
  }

  private advance(dt: number) {
    const { job } = this;
    this.since += dt;
    if (this.step === job.gate) {
      if (this.verdict === "none") return;
      if (this.verdict === "rejected") {
        if (this.since > 6) this.restart();
        return;
      }
      if (this.since < 1.5) return;
      if (job.gate !== LAST) return this.next();
    }
    const long = this.step === 0 ? 2.8 : this.step === LAST ? 1.6 : 6.6 / this.workSteps.length;
    this.p = Math.min(1, this.p + dt / long);
    if (this.p < 1) return;
    if (this.step < LAST) return this.next();
    this.rest += dt;
    if (this.rest > 3.4) this.restart();
  }
  private next() {
    this.step++;
    this.p = 0;
    this.tell();
  }

  private update(dt: number) {
    this.time += dt;
    this.advance(dt);
    const { bot, job, step, p, time: t } = this;
    this.gaze.lerp(this.pointer, 1 - Math.exp(-dt * 5));
    const steps = this.workSteps;
    const work = clamp01((steps.filter((s) => s < step).length + (steps.includes(step) ? p : 0)) / steps.length);
    const atGate = step === job.gate;
    const deliver = step === LAST && (!atGate || this.verdict === "approved") ? p : 0;
    const leaving = ease(this.rest, 2.9, 3.4);

    bot.begin();
    this.act!.play({ intake: step > 0 ? 1 : p, work, deliver, time: t }, bot);
    this.act!.group.scale.setScalar(Math.max(0.001, 1 - leaving));

    // the question: up to the front, sheet held out to whoever is watching
    const ask = this.ask!;
    const asking = atGate && !(job.gate === LAST && deliver > 0);
    ask.mesh.visible = asking;
    if (asking) {
      bot.go(ASK.x, ASK.z);
      bot.watching = 0;
      ask.mesh.position.copy(bot.carry(0.42)).add(v(0, -0.3, 0.06));
      ask.mesh.rotation.set(-0.1, bot.robot.root.rotation.y, Math.sin(t * 1.6) * 0.02);
      ask.mesh.scale.setScalar(0.82);
      const hit = 1 - (1 - span(this.since, 0.05, 0.35)) ** 4;
      ask.seal.scale.setScalar(this.verdict === "approved" ? Math.max(0.001, hit) : 0.001);
      this.no!.scale.setScalar(this.verdict === "rejected" ? Math.max(0.001, hit) : 0.001);
      if (this.verdict === "approved") bot.hop = Math.abs(Math.sin(span(this.since, 0.3, 1.3) * Math.PI * 2));
      if (this.verdict === "rejected") bot.shake = 1 - span(this.since, 0.9, 1.4);
    }

    const up = 1 - (1 - span(deliver, 0.15, 0.6)) ** 3;
    this.sign!.visible = up > 0;
    this.sign!.scale.set(1, Math.max(0.001, up * (1 - leaving)), 1);
    if (deliver > 0) {
      if (job.act !== "forecast") bot.go(-0.02, 1.1);
      bot.cheer = ease(deliver, 0.2, 0.6) * (1 - ease(this.rest, 1.8, 2.6));
      bot.watching = 0;
    }
    bot.end(dt, t, this.gaze);

    for (const s of this.spinners) s.o.rotation[s.axis] = s.swing ? Math.sin(t * 1.1) * 0.13 : t * 0.7;
    this.moveCamera();
  }

  private moveCamera() {
    const { w, h } = this.size;
    const { camera, tall, gaze } = this;
    const aspect = w / h;
    const perUnit = 2 * Math.tan((camera.fov / 2) * DEG);
    // the share of the canvas the action may take up
    const [sw, sh] = tall ? [1.1, 0.86] : [0.55, 0.74];
    const dist = Math.max(5.3 / (sw * aspect), 3.0 / sh) / perUnit;
    const f = v(-0.12, 0.82, 0.4);
    const el = (11 - gaze.y * 1.4) * DEG;
    const az = (2 + gaze.x * 3.2 + Math.sin(this.time * 0.18) * 1.2) * DEG;
    camera.position.set(f.x + dist * Math.sin(az) * Math.cos(el), f.y + dist * Math.sin(el), f.z + dist * Math.cos(az) * Math.cos(el));
    camera.lookAt(f);
    if (tall) camera.setViewOffset(w, h, 0, -h * 0.02, w, h);
    else camera.setViewOffset(w, h, -w * 0.215, -h * 0.04, w, h);
  }

  dispose() {
    this.setRunning(false);
    this.disposed = true;
    this.scene.traverse((o) => {
      const m = o as THREE.Mesh;
      for (const mat of m.material ? [m.material].flat() : []) {
        (mat as THREE.MeshStandardMaterial).map?.dispose();
        mat.dispose();
      }
    });
    this.scene.environment?.dispose();
    for (const l of [this.sun, this.key]) l.shadow.dispose();
    this.renderer.dispose();
  }
}

