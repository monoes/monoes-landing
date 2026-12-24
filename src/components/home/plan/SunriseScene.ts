import * as THREE from "three";
import { TALL_QUERY } from "./framing";
import { makeLife, sheetMaterial, type LifeUniforms, type SharedUniforms } from "./materials";
import { Robot } from "./robot";
import { dress, loadCast, loadWood, roomLight } from "./stage";
import { drawDocument } from "./sheet";
import { clamp01, ease, lerp, smooth, span } from "./timeline";

const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const deg = Math.PI / 180;

const BLUE = 0x2b62a3;
const ORANGE = 0xd9480f;
const GOLD = 0xe0a63a;

/** Where each of the crew stands: [x, y, z, heading], bandana, and when it gets up. */
const CREW: { at: [number, number, number, number]; bandana: number; wake: number }[] = [
  { at: [0.05, 0, 1.15, 0.02], bandana: ORANGE, wake: 0 },
  { at: [-1.35, 0, 0.45, 0.22], bandana: BLUE, wake: 0.22 },
  { at: [1.45, 0, 0.55, -0.2], bandana: GOLD, wake: 0.34 },
  { at: [-1.05, 1.63, -1.35, 0.12], bandana: GOLD, wake: 0.55 },
  { at: [2.75, 0, -0.55, -0.42], bandana: BLUE, wake: 0.7 },
  { at: [0.8, 0, -1.9, -0.05], bandana: ORANGE, wake: 0.95 },
];
const [LEAD, WAVER, CHEERER, CLIMBER, PENCIL, MUG] = [0, 1, 2, 3, 4, 5];
const MUG_SCALE = 0.8;
/** Seconds for one agent to go from drawing to life. */
const WAKE = 1.15;

/** The sheet here is a smaller cut of the one in the plan below, so both openings frame alike. */
const SHEET = { w: 11.6, d: 7, x: 0.75, z: -0.35 };

export interface SunriseOptions {
  canvas: HTMLCanvasElement;
  lite: boolean;
  onReady: () => void;
}

/**
 * The hero: the crew gets up off the page in front of the rising sun. The sky and the sun are plain CSS behind a
 * transparent canvas, so the page has its picture before any of this has loaded. Scrolling lifts the camera until it
 * looks straight down at the paper at night, which is where the plan section starts.
 */
export class SunriseScene {
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(28, 1, 1, 120);
  private shared: SharedUniforms = { uDrawX: { value: 1e3 }, uResolution: { value: new THREE.Vector2(1, 1) }, uInkWidth: { value: 1.5 } };
  private crew: Robot[] = [];
  private stamp!: { hinge: THREE.Group; life: LifeUniforms };
  private mug!: THREE.Object3D;
  private pencil!: THREE.Object3D;
  private plane!: THREE.Object3D;
  private doc!: THREE.Mesh;
  private sun = new THREE.DirectionalLight(0xffa04e, 5);
  private key = new THREE.DirectionalLight(0xfff0dc, 2.6);
  private sky = new THREE.HemisphereLight(0xfff1dc, 0xb06a3a, 1.2);
  private lamp = new THREE.SpotLight(0xffd29a, 0, 0, 0.6, 0.75, 2);
  private pointer = new THREE.Vector2();
  private gaze = new THREE.Vector2();
  private target = 0;
  private progress = 0;
  private time = 0;
  /** Seconds since the crew started getting up. */
  private awake = 0;
  private last = 0;
  private raf = 0;
  private slow = 0;
  private running = false;
  private ready = false;
  private disposed = false;
  private dpr = Math.min(window.devicePixelRatio || 1, 1.75);
  private size = { w: 0, h: 0, dpr: 0 };
  private tall = false;

  constructor(private opts: SunriseOptions) {
    this.renderer = new THREE.WebGLRenderer({ canvas: opts.canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
    this.renderer.setClearColor(0, 0);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    this.renderer.toneMapping = THREE.NeutralToneMapping;
    this.scene.environment = roomLight(this.renderer);
    this.buildLight();
    this.buildDesk();
  }

  private buildLight() {
    const { sun, key, sky, lamp, scene } = this;
    for (const l of [sun, key]) {
      l.castShadow = true;
      l.shadow.mapSize.setScalar(this.opts.lite ? 1024 : 2048);
      Object.assign(l.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7, near: 1, far: 40 });
      l.shadow.bias = -0.0008;
      l.shadow.normalBias = 0.02;
      l.shadow.radius = 5;
    }
    // low and behind them, so it rims them and throws the shadows at the viewer
    sun.position.set(3.5, 6.5, -13);
    key.position.set(-7, 9, 11);
    lamp.position.set(-2, 11, 1.5);
    lamp.target.position.set(0.3, 0, 0);
    scene.add(sun, sun.target, key, key.target, sky, lamp, lamp.target);
  }

  private buildDesk() {
    const depth = 60;
    const top = new THREE.PlaneGeometry(130, depth).rotateX(-Math.PI / 2);
    const wood = loadWood();
    wood.repeat.set(9, 4.2);
    const desk = new THREE.Mesh(top, new THREE.MeshStandardMaterial({ map: wood, roughness: 0.62, envMapIntensity: 0.35 }));
    desk.position.set(0, -0.02, depth / 2 - 7.4);
    desk.receiveShadow = true;

    const geo = new THREE.PlaneGeometry(SHEET.w, SHEET.d, 72, 44).rotateX(-Math.PI / 2);
    const p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const [x, z] = [p.getX(i), p.getZ(i)];
      const cx = Math.max(0, Math.abs(x) / (SHEET.w / 2) - 0.8) / 0.2;
      const cz = Math.max(0, Math.abs(z) / (SHEET.d / 2) - 0.72) / 0.28;
      p.setY(i, cx * cx * cz * cz * (x > 0 === z > 0 ? 0.14 : 0.3) + 0.02);
    }
    geo.computeVertexNormals();
    const blank = new THREE.DataTexture(new Uint8Array(4), 1, 1);
    blank.needsUpdate = true;
    const sheet = new THREE.Mesh(geo, sheetMaterial({ uInk: { value: blank }, uOrder: { value: blank }, uDraw: { value: 0 } }));
    sheet.position.set(SHEET.x, 0, SHEET.z);
    sheet.castShadow = sheet.receiveShadow = true;
    this.scene.add(desk, sheet);
  }

  async load() {
    const { get, rig } = await loadCast();
    if (this.disposed) return;
    const { scene, shared } = this;
    const real: LifeUniforms = { uLife: { value: 1 }, uHeight: { value: 30 } };

    this.crew = CREW.map(({ at: [x, y, z, yaw], bandana }, i) => {
      const m = new Robot(rig, bandana, shared, i * 1.9 + 0.6, makeLife(i === CLIMBER ? 3.4 : i === MUG ? 3.2 : 1.7));
      m.root.position.set(x, 0.03, z);
      m.root.rotation.y = yaw;
      if (y) m.hinge.children[0].position.y = y;
      scene.add(m.root);
      return m;
    });

    // the stamp folds away together with whoever stands on it
    const stampLife = this.crew[CLIMBER].life;
    this.stamp = { hinge: this.crew[CLIMBER].hinge, life: stampLife };
    const stamp = dress(get("stamp"), stampLife, shared);
    stamp.scale.setScalar(1.15);
    stamp.position.set(0, 0, 0);
    this.stamp.hinge.add(stamp);

    const prop = (name: string) => {
      const o = dress(get(name), real, shared, false);
      scene.add(o);
      return o;
    };
    const mug = (this.mug = prop("mug"));
    mug.position.set(CREW[MUG].at[0], 0, CREW[MUG].at[2]);
    mug.rotation.y = -0.35;
    mug.scale.setScalar(MUG_SCALE);
    this.pencil = prop("pencil");
    this.pencil.scale.setScalar(0.31);
    this.plane = prop("plane");
    this.plane.scale.setScalar(1.1);
    this.plane.traverse((o) => {
      const m = o as THREE.Mesh;
      if (m.isMesh) (m.material as THREE.Material).side = THREE.DoubleSide;
    });

    const tex = new THREE.CanvasTexture(drawDocument(3));
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    this.doc = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.66), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.85, side: THREE.DoubleSide }));
    this.doc.castShadow = true;
    scene.add(this.doc);

    this.resize();
    await this.renderer.compileAsync(scene, this.camera);
    if (this.disposed) return;
    this.ready = true;
    this.progress = this.target;
    this.update(0);
    this.renderer.render(scene, this.camera);
    this.opts.onReady();
  }

  setProgress(p: number) {
    this.target = clamp01(p);
  }

  /** Pointer in -1..1 across the hero; the crew looks at it. */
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
    this.shared.uInkWidth.value = 1.4 * this.dpr;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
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
    const dt = Math.min(raw, 0.05);
    this.awake += dt;
    this.progress += (this.target - this.progress) * (1 - Math.exp(-dt * 8));
    this.update(dt);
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

  private update(dt: number) {
    this.time += dt;
    const p = this.progress;
    this.gaze.lerp(this.pointer, 1 - Math.exp(-dt * 5));
    this.moveCrew(p);
    this.moveProps(p);
    this.moveLight(ease(p, 0.12, 0.62));
    this.moveCamera(p);
  }

  private moveCrew(p: number) {
    const t = this.time;
    this.crew.forEach((m, i) => {
      const woke = span(this.awake, 0.15 + CREW[i].wake, 0.15 + CREW[i].wake + WAKE);
      const delay = i * 0.022;
      // up: the drawing stands, then colour floods it. Down: colour drains, then it lies back into the page.
      const up = ease(woke, 0, 0.62) * (1 - ease(p, 0.5 + delay, 0.72 + delay));
      const life = ease(woke, 0.4, 1) * (1 - ease(p, 0.34 + delay, 0.54 + delay));
      m.life.uLife.value = life;
      if (i === MUG) {
        // this one ducks into the mug instead
        m.root.position.y = lerp(-1.1, 1.24, ease(woke, 0.2, 1) * (1 - ease(p, 0.2, 0.36)));
        m.life.uLife.value = 1;
        m.root.position.x = this.mug.position.x;
        m.root.visible = m.root.position.y > -1;
      } else {
        m.hinge.rotation.x = (-Math.PI / 2) * (1 - up);
        m.hinge.scale.z = lerp(0.02, 1, up);
      }

      m.idle(t);
      const pose = m.pose;
      if (life < 0.5 && i !== MUG) {
        pose.blink = 1;
        pose.head.set(0, 0, 0);
        pose.spine.set(0, 0, 0);
      }
      const look = life * (1 - ease(p, 0.05, 0.3));
      const yaw = this.gaze.x * 0.55 - CREW[i].at[0] * 0.09 - CREW[i].at[3] * 0.6;
      pose.head.y = lerp(pose.head.y, pose.head.y * 0.5 + yaw, look);
      pose.head.x += (this.gaze.y * 0.22 - 0.02) * look;
      // everyone looks up as the camera climbs over them
      pose.head.x -= 0.45 * life * ease(p, 0.08, 0.34);

      // each lands with a small hop
      const land = span(woke, 0.72, 1);
      if (land > 0 && land < 1) m.hop(Math.sin(land * Math.PI) * 1.2);

      if (i === LEAD) {
        pose.handL.lerp(v(0.24, 0.44, 0.47), life);
        pose.handR.lerp(v(-0.24, 0.44, 0.47), life);
      }
      if (i === WAVER) pose.handR.lerp(v(-0.56 + Math.sin(t * 5.2) * 0.13, 0.98, 0.16), life * this.beat(t, 6.5, 0.45));
      if (i === CHEERER) m.cheer(t, life * this.beat(t + 3, 8, 0.32));
      if (i === CLIMBER) {
        // arms out for balance
        pose.handL.lerp(v(0.62, 0.62 + Math.sin(t * 1.9) * 0.09, 0.05), life);
        pose.handR.lerp(v(-0.62, 0.62 - Math.sin(t * 1.9) * 0.09, 0.05), life);
        pose.spine.z += Math.sin(t * 1.9) * 0.06 * life;
        pose.footL.x = 0.12;
        pose.footR.x = -0.12;
      }
      if (i === PENCIL) pose.handR.lerp(v(-0.42, 0.66, 0.34), life);
      if (i === MUG) {
        const peek = Math.sin(t * 0.8) * 0.03;
        pose.hip.y += peek;
        pose.handL.set(0.46, 0.8, 0.62);
        pose.handR.set(-0.46, 0.8, 0.62);
      }
      m.apply(true);
    });
  }

  /** 0..1 pulse that is on for `share` of every `every` seconds. */
  private beat(t: number, every: number, share: number) {
    const u = (t % every) / every / share;
    return u < 1 ? smooth(clamp01(u * 5)) * smooth(clamp01((1 - u) * 5)) : 0;
  }

  private moveProps(p: number) {
    const { crew, doc, pencil, plane, mug } = this;
    // out of the way before the drawings lie down
    const aside = ease(p, 0.26, 0.56);
    mug.position.set(lerp(CREW[MUG].at[0], 6.1, aside), 0, lerp(CREW[MUG].at[2], -3.1, aside));
    crew[CLIMBER].root.position.set(CREW[CLIMBER].at[0] - 1.9 * aside, 0.03, CREW[CLIMBER].at[2] + 1.1 * aside);
    const lead = crew[LEAD];
    lead.root.updateMatrixWorld(true);
    doc.position.copy(lead.root.localToWorld(v(0, 0.42, 0.52)));
    doc.rotation.set(-0.42, CREW[LEAD].at[3], 0);
    const shown = lead.life.uLife.value;
    doc.visible = shown > 0.55;
    doc.scale.setScalar(Math.max(0.001, ease(shown, 0.55, 1)));

    // held upright like a flagpole, then laid down on the page
    const holder = crew[PENCIL];
    holder.root.updateMatrixWorld(true);
    const held = ease(holder.life.uLife.value, 0.25, 0.8);
    pencil.position.copy(v(3.1, 0.1, 2.3)).lerp(holder.root.localToWorld(v(-0.5, 1.45, 0.36)), held);
    pencil.rotation.set(0, lerp(0.12, 0, held), lerp(0, -Math.PI / 2 + 0.07, held));

    // the plane keeps circling in front of the sun
    const a = this.time * 0.5;
    const at = (k: number) => v(1.5 + 2.7 * Math.sin(k), 3.75 + Math.sin(k * 2) * 0.35, -2.6 + 2.2 * Math.cos(k));
    const dir = at(a + 0.02).sub(at(a)).normalize();
    plane.position.copy(at(a));
    plane.position.y += ease(p, 0, 0.25) * 6;
    plane.rotation.set(-Math.asin(dir.y), Math.atan2(dir.x, dir.z), -0.45, "YXZ");
    plane.visible = p < 0.25 && this.awake > 1.6;
  }

  private moveLight(night: number) {
    this.sun.intensity = 4 * (1 - night);
    this.key.intensity = 2.7 * (1 - night);
    this.sky.intensity = lerp(0.95, 0.05, night);
    this.sky.color.set(0xfff1dc).lerp(new THREE.Color(0x9db4d8), night);
    this.lamp.intensity = 620 * night;
    this.scene.environmentIntensity = lerp(0.75, 0.24, night);
  }

  private moveCamera(p: number) {
    const { w, h } = this.size;
    const aspect = w / h;
    const perUnit = 2 * Math.tan((this.camera.fov / 2) * deg);
    const { tall } = this;
    // [share of the width, share of the height] the crew may take up
    const [sw, sh] = tall ? [0.98, 0.46] : [0.57, 0.7];
    const day = Math.max(5.6 / (sw * aspect), 3.7 / sh) / perUnit;
    const top = tall ? Math.max(9.5 / aspect, 7.6 / 0.5) / perUnit : (SHEET.w * 1.12) / Math.min(aspect, 1.9) / 0.62 / perUnit;
    const k = ease(p, 0.06, 0.66);
    const f = v(lerp(0.55, SHEET.x, k), lerp(1.45, 0, k), lerp(0, SHEET.z, k));
    const el = lerp(3.2 - this.gaze.y * 1.2, 89.5, k) * deg;
    const az = (lerp(-3, 0, k) + this.gaze.x * 3 * (1 - k)) * deg;
    const dist = Math.exp(lerp(Math.log(day), Math.log(top), k));
    this.camera.position.set(f.x + dist * Math.sin(az) * Math.cos(el), f.y + dist * Math.sin(el), f.z + dist * Math.cos(az) * Math.cos(el));
    this.camera.lookAt(f);
    if (tall) this.camera.setViewOffset(w, h, 0, h * lerp(-0.27, 0.09, k), w, h);
    else this.camera.setViewOffset(w, h, -w * lerp(0.2, 0.175, k), -h * lerp(0.19, 0.02, k), w, h);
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
    for (const l of [this.sun, this.key]) l.shadow.dispose();
    this.renderer.dispose();
  }
}
