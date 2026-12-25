import * as THREE from "three";
import type { ActName } from "@/lib/worker-schema";
import type { Robot } from "@/components/home/plan/robot";
import { clamp01, ease, lerp, smooth, span } from "@/components/home/plan/timeline";
import { BLUE, GOLD, ORANGE, TEAL, bubble, block, board, dial, map, paper, pin, plate, shelf, tray, truck, v } from "./props";

/** Where the case is: every number runs 0..1. */
export interface Beat {
  /** the case arrives */
  intake: number;
  /** the worker's own steps, before and after the decision */
  work: number;
  /** the last step */
  deliver: number;
  time: number;
}

export interface Kit {
  /** a fresh copy of the department's small object */
  token(): THREE.Object3D;
  plane(): THREE.Object3D;
  stamp(): THREE.Object3D;
  cards: [string, string, string];
  accent: number;
}

export interface Act {
  group: THREE.Group;
  /** Places everything for this moment and says where the robot should stand and look. */
  play(b: Beat, bot: Bot): void;
}

/** Steers the robot: it walks to where it is sent and reaches for what it is given. */
export class Bot {
  readonly at = v(0, 0, 0);
  private goal = v(0, 0, 0);
  private face = 0;
  private stride = 0;
  private hands: [THREE.Vector3, THREE.Vector3] = [v(0, 0, 0), v(0, 0, 0)];
  private grip = [0, 0];
  private want: [THREE.Vector3 | null, THREE.Vector3 | null] = [null, null];
  /** extra pose on top, set by an act or the scene each frame */
  cheer = 0;
  hop = 0;
  look = v(0, 0, 0);
  watching = 0;
  shake = 0;

  constructor(readonly robot: Robot) {}

  go(x: number, z: number, y = 0) {
    this.goal.set(x, y, z);
  }
  /** Reach for a point in the scene; without a side the nearer hand goes. */
  reach(p: THREE.Vector3, side?: 0 | 1) {
    const s = side ?? (p.x >= this.at.x ? 0 : 1);
    this.want[s] = p.clone();
  }
  /** Both hands under something carried in front; returns where that thing belongs. */
  carry(height = 0.42) {
    const f = this.front(0.5, height);
    const across = v(Math.cos(this.robot.root.rotation.y), 0, -Math.sin(this.robot.root.rotation.y)).multiplyScalar(0.22);
    this.want = [f.clone().add(across), f.clone().sub(across)];
    return f;
  }
  front(reach: number, height: number) {
    const a = this.robot.root.rotation.y;
    return v(this.at.x + Math.sin(a) * reach, this.at.y + height, this.at.z + Math.cos(a) * reach);
  }
  watch(p: THREE.Vector3, k = 1) {
    this.look.copy(p);
    this.watching = k;
  }

  begin() {
    this.want = [null, null];
    this.cheer = this.hop = this.watching = this.shake = 0;
  }

  end(dt: number, time: number, gaze: THREE.Vector2) {
    const { robot, at, goal } = this;
    const dx = goal.x - at.x;
    const dz = goal.z - at.z;
    const far = Math.hypot(dx, dz);
    const move = Math.min(far, dt * Math.min(2.6, 0.5 + far * 4));
    if (far > 1e-4) {
      at.x += (dx / far) * move;
      at.z += (dz / far) * move;
    }
    at.y += (goal.y - at.y) * (1 - Math.exp(-dt * 9));
    const speed = dt > 0 ? move / dt : 0;
    const walking = clamp01(speed / 0.7);
    this.stride += move * 7.5;
    // turn into the walk, but stay half open to the viewer
    const yaw = THREE.MathUtils.clamp(Math.atan2(dx, Math.max(dz, 0) + 0.35), -1.15, 1.15) * walking;
    this.face += (yaw - this.face) * (1 - Math.exp(-dt * 9));
    robot.root.position.copy(at);
    robot.root.rotation.y = this.face;

    robot.idle(time);
    const p = robot.pose;
    const swing = Math.sin(this.stride) * walking;
    p.footL.z += swing * 0.17;
    p.footR.z -= swing * 0.17;
    p.footL.y += Math.max(0, Math.cos(this.stride)) * 0.11 * walking;
    p.footR.y += Math.max(0, -Math.cos(this.stride)) * 0.11 * walking;
    p.hip.y += Math.abs(Math.cos(this.stride)) * 0.035 * walking;
    p.spine.x += 0.1 * walking;
    p.handL.z -= swing * 0.2;
    p.handR.z += swing * 0.2;

    robot.root.updateMatrixWorld(true);
    for (const s of [0, 1] as const) {
      const w = this.want[s];
      this.grip[s] += ((w ? 1 : 0) - this.grip[s]) * (1 - Math.exp(-dt * 11));
      if (w) this.hands[s].lerp(robot.root.worldToLocal(w), dt > 0 ? 1 - Math.exp(-dt * 16) : 1);
      const hand = s === 0 ? p.handL : p.handR;
      hand.lerp(this.hands[s], this.grip[s]);
    }

    // eyes: on the work when there is some, otherwise on the visitor
    const local = robot.root.worldToLocal(this.look.clone());
    const yawTo = THREE.MathUtils.clamp(Math.atan2(local.x, Math.max(0.25, local.z)), -0.85, 0.85);
    const pitch = THREE.MathUtils.clamp(-(local.y - 1.05) * 0.5, -0.4, 0.5);
    p.head.y = lerp(p.head.y * 0.4 + gaze.x * 0.5 - this.face * 0.7, yawTo, this.watching);
    p.head.x = lerp(p.head.x + gaze.y * 0.18, pitch, this.watching);
    if (this.shake) p.head.y += Math.sin(time * 15) * 0.32 * this.shake;
    robot.cheer(time, this.cheer);
    if (this.hop) robot.hop(this.hop);
    robot.apply(true);
  }
}

const arc = (a: THREE.Vector3, b: THREE.Vector3, k: number, h = 0.7) => {
  const p = a.clone().lerp(b, k);
  p.y += Math.sin(k * Math.PI) * h;
  return p;
};
/** Share of the i-th of n overlapping turns. */
const turn = (k: number, i: number, n: number, overlap = 0.25) => {
  const len = 1 / (n - (n - 1) * overlap);
  return span(k, i * len * (1 - overlap), i * len * (1 - overlap) + len);
};
const pop = (o: THREE.Object3D, k: number) => {
  o.visible = k > 0.002;
  const s = k < 1 ? 1 - (1 - k) ** 3 : 1;
  o.scale.setScalar(Math.max(0.001, s));
};
const COLORS = [ORANGE, BLUE, GOLD];

/** Three papers line up, a band of light compares them, and they become one bundle. */
function match(k: Kit): Act {
  const group = new THREE.Group();
  const papers = k.cards.map((c, i) => paper(c, i));
  papers.forEach((p) => group.add(p.mesh));
  const beam = new THREE.Mesh(new THREE.PlaneGeometry(2.5, 0.05), new THREE.MeshBasicMaterial({ color: 0xff7a2a, transparent: true, opacity: 0.85, toneMapped: false, depthWrite: false }));
  group.add(beam);
  return {
    group,
    play(b, bot) {
      const join = ease(b.work, 0.72, 1);
      papers.forEach((p, i) => {
        const inn = ease(b.intake, i * 0.2, 0.55 + i * 0.2);
        const x = lerp(-1.62 + i * 0.78, -0.86 + i * 0.05, join);
        p.mesh.position.set(lerp(-4.6, x, inn) + b.deliver * 0.25, Math.sin(inn * Math.PI) * 0.3, 0.95 + i * 0.03 * (1 - join) - join * i * 0.02);
        p.mesh.rotation.set(-0.12, 0, lerp(0.5, (i - 1) * -0.02 * (1 - join), inn));
        // the odd one out jumps while it is being checked
        if (i === 2) p.mesh.position.y += Math.abs(Math.sin(b.work * 26)) * 0.07 * span(b.work, 0.4, 0.45) * (1 - span(b.work, 0.6, 0.68));
        p.seal.scale.setScalar(Math.max(0.001, ease(b.work, 0.3 + i * 0.12, 0.42 + i * 0.12) * (1 - join * (i < 2 ? 1 : 0))));
      });
      const scan = span(b.work, 0.02, 0.7);
      beam.visible = scan > 0 && scan < 1;
      beam.position.set(-0.84, lerp(0.74, 0.1, (scan * 2) % 1), 1.1);
      const x = lerp(-1.5, 0.05, smooth(clamp01(b.work * 1.4)));
      bot.go(b.work > 0 ? (b.work < 0.72 ? x : 0.1) : -0.2, 0.32);
      if (b.work > 0 && b.work < 1) {
        const p = v(bot.at.x - 0.28, 0.72, 0.82);
        bot.reach(p, 1);
        bot.watch(v(bot.at.x - 0.25, 0.4, 1));
      } else if (b.intake > 0 && b.intake < 1) bot.watch(papers[Math.min(2, Math.floor(b.intake * 3))].mesh.position);
    },
  };
}

/** Things land in a heap and get thrown into the right one of three trays. */
function sort(k: Kit): Act {
  const group = new THREE.Group();
  const trays = k.cards.map((c, i) => tray(c, [TEAL, ORANGE, BLUE][i]));
  const spot = [v(-1.72, 0, 1.05), v(-0.84, 0, 1.2), v(0.04, 0, 1.05)];
  trays.forEach((t, i) => (t.position.copy(spot[i]), group.add(t)));
  const order = [1, 0, 2, 0, 1, 2];
  const items = order.map(() => k.token());
  items.forEach((o) => group.add(o));
  const heap = (i: number) => v(0.98 + (i % 3) * 0.3 - (i > 2 ? 0.15 : 0), i > 2 ? 0.31 : 0, 0.85 + (i % 2) * 0.12);
  return {
    group,
    play(b, bot) {
      let busy = -1;
      items.forEach((o, i) => {
        const drop = span(b.intake, i * 0.11, i * 0.11 + 0.4);
        const from = heap(i);
        const throwK = turn(b.work, 5 - i, 6, 0.1);
        const n = order.slice(i + 1).filter((t) => t === order[i]).length;
        const to = spot[order[i]].clone().add(v(n ? 0.17 : -0.17, 0.04, 0));
        o.visible = drop > 0;
        o.position.copy(throwK > 0 ? arc(from, to, smooth(throwK), 0.95) : v(from.x, from.y + (1 - drop * drop) * 2.6, from.z));
        o.rotation.y = throwK * 5;
        o.scale.setScalar(lerp(1, 0.82, throwK));
        if (throwK > 0 && throwK < 1) busy = i;
      });
      trays.forEach((t, i) => (t.position.y = b.deliver > 0 ? Math.abs(Math.sin(clamp01(b.deliver * 2 - i * 0.25) * Math.PI)) * 0.14 : 0));
      bot.go(b.work > 0 && b.work < 1 ? 0.28 : 0.2, 0.3);
      if (busy >= 0) {
        const p = items[busy].position;
        bot.watch(p);
        bot.reach(v(clampNear(p.x, bot.at.x, 0.5), Math.min(p.y + 0.1, 0.95), 0.75));
      } else if (b.intake < 1) bot.watch(heap(0));
    },
  };
}
const clampNear = (x: number, c: number, r: number) => THREE.MathUtils.clamp(x, c - r, c + r);

/** A page is read under a moving bar of light; what matters lifts off and lines up. */
function read(k: Kit): Act {
  const group = new THREE.Group();
  const page = paper(k.cards[0], 0);
  page.mesh.scale.setScalar(1.5);
  const bar = new THREE.Mesh(new THREE.PlaneGeometry(1.12, 0.07), new THREE.MeshBasicMaterial({ color: 0xff8a3a, transparent: true, opacity: 0.9, toneMapped: false, depthWrite: false }));
  const rows = k.cards.map((c, i) => plate(c, 0.86, 0.24, "#fffaf0", ["#c2410c", "#2b62a3", "#8a6212"][i]));
  group.add(page.mesh, bar, ...rows);
  return {
    group,
    play(b, bot) {
      const inn = ease(b.intake, 0, 0.8);
      page.mesh.position.set(lerp(-5, -1.55, inn), 0, 0.62);
      page.mesh.rotation.set(-0.1, 0.22, lerp(0.4, 0, inn));
      page.seal.scale.setScalar(Math.max(0.001, ease(b.deliver, 0, 0.4)));
      const down = b.work < 0.5 ? b.work * 2 : 2 - b.work * 2;
      bar.visible = b.work > 0 && b.work < 1;
      bar.position.set(-1.52, lerp(1.12, 0.1, smooth(down)), 0.76);
      bar.rotation.y = 0.22;
      rows.forEach((r, i) => {
        const f = smooth(turn(b.work, i, 3, 0.1));
        r.visible = f > 0;
        r.position.copy(arc(v(-1.5, 0.85 - i * 0.25, 0.85), v(-0.42, 0.16 + (2 - i) * 0.3, 1.18), f, 0.35));
        r.scale.setScalar(lerp(0.4, 1, f));
        r.rotation.set(-0.08, 0, (1 - f) * 0.6);
      });
      bot.go(b.work > 0 ? lerp(-0.6, 0.42, smooth(b.work)) : -0.1, 0.2);
      if (b.work > 0 && b.work < 1) {
        bot.reach(v(bot.at.x - 0.42, 0.7, 0.55), 1);
        bot.watch(bar.position);
      } else if (inn < 1) bot.watch(page.mesh.position.clone().setY(0.6));
    },
  };
}

/** Messages leave as paper planes and come back as answers. */
function chase(k: Kit): Act {
  const group = new THREE.Group();
  const homes = [v(-2.05, 0, 0.5), v(-1.35, 0, 1.12), v(-0.5, 0, 1.4)];
  const posts = k.cards.map((c, i) => pin(c, COLORS[i]));
  posts.forEach((p, i) => (p.position.copy(homes[i]), group.add(p)));
  const planes = k.cards.map(() => k.plane());
  const seals = k.cards.map(() => stampedLetter(k));
  planes.forEach((p) => group.add(p));
  seals.forEach((s) => group.add(s));
  const hand = v(0.05, 1, 0.55);
  return {
    group,
    play(b, bot) {
      posts.forEach((p, i) => pop(p, ease(b.intake, i * 0.2, 0.5 + i * 0.2)));
      let busy: THREE.Vector3 | null = null;
      planes.forEach((p, i) => {
        const out = span(b.work, i * 0.18, i * 0.18 + 0.32);
        p.visible = out > 0 && out < 1;
        const to = homes[i].clone().add(v(0, 0.75, 0));
        const here = arc(hand, to, out, 0.75);
        const next = arc(hand, to, Math.min(1, out + 0.02), 0.75);
        p.position.copy(here);
        p.lookAt(next);
        p.scale.setScalar(0.62);
        if (p.visible) busy = here;
        // the answer comes back, one of them only after a second try
        const back = span(b.work, 0.42 + [0.02, 0.36, 0.16][i], 0.62 + [0.02, 0.36, 0.16][i]);
        const s = seals[i];
        s.visible = back > 0;
        s.position.copy(arc(to, v(0.62 + i * 0.05, 0.02 + i * 0.1, 0.95), smooth(back), 0.6));
        s.rotation.set(lerp(0, -Math.PI / 2, smooth(back)) , 0, back * 0.2 * (i - 1));
        if (back > 0 && back < 1) busy = s.position;
        posts[i].rotation.z = Math.sin(b.time * 16) * 0.05 * (back > 0 && back < 0.2 ? 1 : 0);
      });
      bot.go(0.15, 0.25);
      if (busy) bot.watch(busy);
      const throwing = [0, 1, 2].some((i) => b.work > i * 0.18 - 0.03 && b.work < i * 0.18 + 0.05);
      if (b.work > 0 && b.work < 0.42) bot.reach(throwing ? v(-0.28, 1.0, 0.7) : v(-0.2, 0.7, 0.6), 1);
    },
  };
}
function stampedLetter(k: Kit) {
  const g = new THREE.Group();
  const p = paper(k.cards[0], 1);
  p.seal.scale.setScalar(1);
  p.mesh.scale.setScalar(0.62);
  p.mesh.position.y = -0.25;
  g.add(p.mesh);
  return g;
}

/** Columns grow and the worker rides the last one up. */
function forecast(k: Kit): Act {
  const group = new THREE.Group();
  const heights = [0.22, 0.34, 0.28, 0.48, 0.62, 0.8];
  const cols = heights.map((_, i) => {
    const c = block(0.42, 1, 0.42, i > 3 ? ORANGE : i % 2 ? 0xd3a469 : 0xa8713f, i > 3);
    c.position.set(-2.05 + i * 0.47, 0, 0.7);
    group.add(c);
    return c;
  });
  const labels = k.cards.map((c) => plate(c, 0.8, 0.2));
  labels.forEach((l, i) => (l.position.set(-1.82 + i * 0.94, 0.12, 1.12), (l.rotation.x = -0.25), group.add(l)));
  return {
    group,
    play(b, bot) {
      cols.forEach((c, i) => {
        const up = i < 4 ? ease(b.intake, i * 0.15, 0.5 + i * 0.15) : ease(b.work, 0.3 + (i - 4) * 0.12, 0.88 + (i - 4) * 0.12);
        const breathe = i > 3 ? Math.sin(b.time * 2 + i) * 0.03 * (1 - span(b.work, 0.9, 1)) : 0;
        c.visible = up > 0.01;
        c.scale.y = Math.max(0.01, heights[i] * up + breathe * up);
      });
      labels.forEach((l, i) => pop(l, i < 2 ? ease(b.intake, 0.4 + i * 0.2, 0.8 + i * 0.2) : ease(b.work, 0.6, 0.85)));
      const last = cols[5];
      if (b.work > 0.28) bot.go(last.position.x, last.position.z, last.visible ? last.scale.y : 0);
      else bot.go(lerp(-1.2, 0.3, b.work * 3), 0.15);
      if (b.work > 0 && b.work < 0.28) {
        bot.watch(v(bot.at.x - 0.3, 0.3, 0.9));
        bot.reach(v(bot.at.x - 0.3, 0.62, 0.62), 1);
      }
    },
  };
}

/** Jobs go up on the week board; two of them clash and swap. */
function schedule(k: Kit): Act {
  const group = new THREE.Group();
  const b0 = board();
  b0.mesh.position.set(-1.35, 0, 0.35);
  b0.mesh.rotation.y = 0.24;
  group.add(b0.mesh);
  const jobs = [[0, 0], [1, 1], [2, 0], [3, 2], [2, 2], [4, 1]].map(([c, r], i) => {
    const m = i < 3 ? plate(k.cards[i], 0.52, 0.2, "#fffaf0", ["#c2410c", "#2b62a3", "#8a6212"][i]) : block(0.32, 0.2, 0.06, [0xd3a469, TEAL, GOLD][i - 3], true);
    group.add(m);
    return { m, slot: b0.mesh.localToWorld(b0.slot(c, r)).add(v(0, i < 3 ? 0 : -0.1, 0.03)), low: i > 2 };
  });
  return {
    group,
    play(b, bot) {
      b0.mesh.updateMatrixWorld(true);
      let busy: THREE.Vector3 | null = null;
      jobs.forEach((j, i) => {
        const inn = ease(b.intake, i * 0.1, 0.45 + i * 0.1);
        const f = smooth(turn(b.work, i, 7, 0.1));
        const rest = v(0.55 + (i % 2) * 0.55, 0.13 + Math.floor(i / 2) * 0.23 - (j.low ? 0.1 : 0), 1.15 - (i % 2) * 0.1);
        j.m.visible = inn > 0;
        const place = j.slot.clone();
        // the third job first lands on the wrong day
        if (i === 2) place.x += 0.38 * Math.cos(b0.mesh.rotation.y) * (1 - ease(b.work, 0.86, 0.98));
        j.m.position.copy(f > 0 ? arc(rest, place, f, 0.45) : v(rest.x, rest.y + (1 - inn) * 2, rest.z));
        j.m.rotation.y = lerp(-0.1, 0.24, f);
        if (i === 2) j.m.rotation.z = Math.sin(b.time * 18) * 0.07 * span(b.work, 0.76, 0.8) * (1 - span(b.work, 0.88, 0.94));
        if (f > 0 && f < 1) busy = j.m.position;
      });
      if (b.work > 0.8 && b.work < 1) busy = jobs[2].m.position;
      bot.go(b.work > 0 && b.work < 1 ? 0.12 : 0.05, 0.35);
      if (busy) {
        const p = busy as THREE.Vector3;
        bot.watch(p);
        bot.reach(v(clampNear(p.x, bot.at.x, 0.48), THREE.MathUtils.clamp(p.y, 0.4, 1.05), 0.8));
      }
    },
  };
}

/** Three gauges. One runs into the red; the worker is there before it matters. */
function watch(k: Kit): Act {
  const group = new THREE.Group();
  const dials = k.cards.map((c) => dial(c));
  const xs = [-1.95, -1.0, -0.05];
  dials.forEach((d, i) => (d.mesh.position.set(xs[i], 0, 0.95 + (i === 1 ? 0.12 : 0)), group.add(d.mesh)));
  const red = new THREE.Color(0xd9300f);
  const calm = new THREE.Color(0x2f7f78);
  return {
    group,
    play(b, bot) {
      const alarm = ease(b.work, 0.12, 0.34) * (1 - ease(b.work, 0.62, 0.95));
      dials.forEach((d, i) => {
        pop(d.mesh, ease(b.intake, i * 0.18, 0.55 + i * 0.18));
        const hot = i === 1 ? alarm : 0;
        d.needle.rotation.z = lerp(0.75 - i * 0.2 + Math.sin(b.time * (1.3 + i * 0.4) + i) * 0.16, -1.35 + Math.sin(b.time * 23) * 0.06, hot);
        d.lamp.color.copy(calm).lerp(red, hot);
        d.lamp.emissive.copy(d.lamp.color);
        d.lamp.emissiveIntensity = 0.6 + hot * (1.4 + Math.sin(b.time * 12));
        d.mesh.rotation.z = Math.sin(b.time * 26) * 0.018 * hot;
      });
      if (b.work > 0.18 && b.work < 1) {
        bot.go(-0.52, 0.5);
        bot.watch(dials[1].mesh.position.clone().setY(0.6));
        if (b.work > 0.36) bot.reach(v(-0.78, 0.75 + Math.sin(b.time * 9) * 0.05, 0.98), 1);
      } else {
        bot.go(b.work >= 1 ? 0.45 : 0.62, 0.3);
        if (b.work < 0.18 && b.intake > 0) bot.watch(v(Math.sin(b.time * 1.1) - 1, 0.6, 1));
      }
    },
  };
}

/** A truck drives the map from pin to pin while the worker walks along and redraws the way. */
function route(k: Kit): Act {
  const group = new THREE.Group();
  const [w, d] = [3.5, 1.7];
  const path = new THREE.CatmullRomCurve3([v(-1.5, 0, 0.45), v(-0.95, 0, 0.05), v(-0.35, 0, 0.42), v(0.2, 0, 0.5), v(0.62, 0, 0.0), v(1.42, 0, 0.18)]);
  const sheet = map(path, w, d);
  const off = v(-0.72, 0.012, 1.0);
  sheet.position.copy(off);
  group.add(sheet);
  const stops = [0.02, 0.5, 0.98];
  const pins = k.cards.map((c, i) => pin(c, COLORS[i]));
  pins.forEach((p, i) => (p.position.copy(path.getPoint(stops[i])).add(off).add(v(0, 0, i === 1 ? 0.24 : -0.24)), group.add(p)));
  const car = truck(k.accent);
  const load = k.token();
  load.scale.setScalar(0.7);
  group.add(car, load);
  let turned = 0;
  return {
    group,
    play(b, bot) {
      pop(sheet, ease(b.intake, 0, 0.4));
      pins.forEach((p, i) => pop(p, ease(b.intake, 0.25 + i * 0.15, 0.6 + i * 0.15)));
      pop(car, ease(b.intake, 0.6, 1));
      const t = b.work < 0.45 ? lerp(0.02, 0.5, smooth(b.work / 0.45)) : lerp(0.5, 0.96, smooth(span(b.work, 0.58, 1)));
      const p = path.getPoint(t).add(off);
      const dir = path.getTangent(t);
      car.position.copy(p).setY(0.03 + Math.abs(Math.sin(b.time * 14)) * 0.008);
      car.rotation.y = Math.atan2(dir.x, dir.z);
      turned = t * 40;
      car.children.forEach((c) => c.name === "wheel" && (c.rotation.x = turned));
      load.visible = car.visible && b.intake > 0.95;
      load.position.copy(p).setY(0.44);
      bot.go(THREE.MathUtils.clamp(p.x + 0.15, -1.6, 0.35), 0.05);
      bot.watch(p.clone().setY(0.2));
      if (b.work > 0.42 && b.work < 0.62) bot.reach(pins[1].position.clone().add(v(0, 0.55, -0.1)));
    },
  };
}

/** Parts arrive and are put together, the last one on top. */
function build(k: Kit): Act {
  const group = new THREE.Group();
  const base = v(-1.05, 0, 0.95);
  const parts = k.cards.map((c, i) => {
    const g = new THREE.Group();
    const size = [1.0, 0.84, 0.68][i];
    g.add(block(size, 0.36, 0.5, [0xa8713f, BLUE, ORANGE][i], i > 0));
    const label = plate(c, size * 0.78, 0.17);
    label.position.set(0, 0.18, 0.26);
    g.add(label);
    group.add(g);
    return g;
  });
  const top = k.token();
  group.add(top);
  const start = [v(-2.0, 0, 1.3), v(0.75, 0, 1.25), v(1.35, 0, 0.75)];
  return {
    group,
    play(b, bot) {
      let busy: THREE.Vector3 | null = null;
      parts.forEach((p, i) => {
        const inn = span(b.intake, i * 0.2, i * 0.2 + 0.5);
        const f = smooth(turn(b.work, i, 4, 0.05));
        const to = base.clone().add(v(0, i * 0.36, 0));
        p.visible = inn > 0;
        p.position.copy(f > 0 ? arc(start[i], to, f, 0.75) : start[i].clone().add(v(0, (1 - inn * inn) * 2.6, 0)));
        p.rotation.y = lerp([0.3, -0.35, 0.4][i], 0, f);
        if (f > 0 && f < 1) busy = p.position;
      });
      const f = smooth(turn(b.work, 3, 4, 0.05));
      top.visible = b.work > 0.7;
      top.position.copy(arc(v(0.1, 0.5, 0.8), base.clone().add(v(0, 1.08, 0)), f, 0.5));
      top.rotation.y = b.deliver * 6;
      if (f > 0 && f < 1) busy = top.position;
      bot.go(b.work > 0 && b.work < 1 ? -0.12 : 0.1, 0.35);
      if (busy) {
        const p = busy as THREE.Vector3;
        bot.watch(p);
        bot.reach(v(clampNear(p.x, bot.at.x, 0.5), THREE.MathUtils.clamp(p.y + 0.1, 0.35, 1.05), 0.82));
      }
    },
  };
}

/** The shelf is counted; gaps are found and filled. */
function stock(k: Kit): Act {
  const group = new THREE.Group();
  const s = shelf();
  s.mesh.position.set(-1.3, 0, 0.1);
  s.mesh.rotation.y = 0.16;
  group.add(s.mesh);
  s.mesh.updateMatrixWorld(true);
  const slots = s.slots.map((p) => s.mesh.localToWorld(p.clone()));
  const gaps = [2, 5];
  const items = slots.map(() => k.token());
  items.forEach((o) => group.add(o));
  const labels = k.cards.map((c) => plate(c, 0.6, 0.16));
  labels.forEach((l, i) => (l.position.copy(s.mesh.localToWorld(v(-0.68 + i * 0.68, 1.37, 0.27))), (l.rotation.y = 0.16), group.add(l)));
  const pile = [v(0.75, 0, 1.15), v(1.15, 0, 1.0)];
  return {
    group,
    play(b, bot) {
      const count = span(b.work, 0, 0.4) * slots.length;
      let busy: THREE.Vector3 | null = null;
      items.forEach((o, i) => {
        const g = gaps.indexOf(i);
        o.scale.setScalar(0.95);
        if (g < 0) {
          const inn = ease(b.intake, i * 0.05, 0.5 + i * 0.05);
          pop(o, inn);
          o.position.copy(slots[i]);
          const hit = 1 - Math.min(1, Math.abs(count - i - 0.5) * 1.4);
          if (b.work > 0 && b.work < 0.42 && hit > 0) o.position.y += hit * 0.09;
          return;
        }
        const f = smooth(span(b.work, 0.45 + g * 0.27, 0.7 + g * 0.27));
        pop(o, ease(b.work, 0.36, 0.44));
        o.position.copy(arc(pile[g], slots[i], f, 0.5));
        if (f > 0 && f < 1) busy = o.position;
      });
      if (b.work > 0 && b.work < 0.42) {
        const p = slots[Math.min(7, Math.floor(count))];
        bot.go(clampNear(p.x + 0.35, -0.6, 0.9), 0.78);
        bot.watch(v(p.x, p.y, 1.1));
        bot.reach(v(bot.at.x - 0.42, clamp01(p.y) * 0.6 + 0.35, 0.72), 1);
      } else if (busy) {
        const p = busy as THREE.Vector3;
        bot.go(0.05, 0.75);
        bot.watch(v(p.x, p.y, 1.2));
        bot.reach(v(clampNear(p.x, bot.at.x, 0.5), THREE.MathUtils.clamp(p.y, 0.4, 1), 0.95));
      } else bot.go(0.25, 0.45);
    },
  };
}

/** Records come in, get the stamp, and go on the file. */
function post(k: Kit): Act {
  const group = new THREE.Group();
  const papers = k.cards.map((c, i) => paper(c, i));
  papers.forEach((p) => group.add(p.mesh));
  const stamp = k.stamp();
  stamp.scale.setScalar(0.42);
  group.add(stamp);
  const mark = v(-0.55, 0.03, 1.12);
  return {
    group,
    play(b, bot) {
      let hit = 0;
      papers.forEach((p, i) => {
        const inn = ease(b.intake, i * 0.2, 0.55 + i * 0.2);
        const f = span(b.work, i / 3, (i + 1) / 3);
        const slide = ease(f, 0, 0.25);
        const away = ease(f, 0.72, 1);
        const wait = v(-2.0 + i * 0.12, 0.02 + (2 - i) * 0.02, 0.75 + i * 0.12);
        const done = v(0.78 + i * 0.05, 0.02 + i * 0.03, 1.05 - i * 0.04);
        p.mesh.position.copy(wait).lerp(mark, slide).lerp(done, away);
        p.mesh.position.x -= (1 - inn) * 3.5;
        // lying down, tipped toward the viewer
        p.mesh.rotation.set(-1.02, 0, lerp(0.12 * (1 - i), 0.05 * (i - 1), slide));
        p.seal.scale.setScalar(f > 0.5 ? 1 : 0.001);
        if (f > 0.25 && f < 0.72) hit = Math.sin(span(f, 0.28, 0.7) * Math.PI);
      });
      const busy = b.work > 0 && b.work < 1;
      const lift = busy ? lerp(0.62, 0.2, smooth(hit)) : 0;
      stamp.position.set(busy ? mark.x + 0.1 : -0.35, busy ? lift : 0, busy ? 1.1 : 0.72);
      bot.go(busy ? -0.98 : 0.05, busy ? 0.75 : 0.35);
      if (busy) {
        const grip = stamp.position.clone().add(v(0, 0.42, -0.1));
        bot.reach(grip, 0);
        bot.watch(v(mark.x, 0.35, 1.5));
      }
    },
  };
}

/** Question, answer, question, answer. */
function converse(k: Kit): Act {
  const group = new THREE.Group();
  const says = [
    { b: bubble(k.cards[0], -1, "#fbf6ea", "#2a2318"), at: v(-1.75, 0.95, 0.6) },
    { b: bubble(k.cards[1], 1, "#d9480f", "#fffaf0"), at: v(-0.95, 1.42, 0.35) },
    { b: bubble(k.cards[2], -1, "#fbf6ea", "#2a2318"), at: v(-1.95, 0.22, 0.95) },
  ];
  says.forEach((s) => (s.b.position.copy(s.at), group.add(s.b)));
  return {
    group,
    play(b, bot) {
      const ks = [ease(b.intake, 0.1, 0.6), ease(b.work, 0.05, 0.3), ease(b.work, 0.5, 0.75)];
      says.forEach((s, i) => {
        pop(s.b, ks[i]);
        s.b.position.y = s.at.y + Math.sin(b.time * 1.4 + i * 1.7) * 0.03;
        s.b.rotation.z = Math.sin(b.time * 1.1 + i) * 0.015;
      });
      bot.go(0.05, 0.55);
      const talking = b.work > 0.03 && b.work < 0.42;
      const listening = (b.intake > 0 && b.intake < 1) || (b.work > 0.48 && b.work < 0.9);
      if (talking) {
        bot.reach(v(-0.42, 0.95 + Math.sin(b.time * 7) * 0.08, 0.85), 1);
        bot.reach(v(0.46, 0.6 + Math.cos(b.time * 6) * 0.08, 0.95), 0);
      }
      if (listening) bot.watch(says[b.work > 0.4 ? 2 : 0].b.position);
      if (b.work > 0.8 && b.work < 0.97) bot.hop = Math.abs(Math.sin(b.work * 40)) * 0.35;
    },
  };
}

export const ACT_BUILDERS: Record<ActName, (k: Kit) => Act> = { match, sort, read, chase, forecast, schedule, watch, route, build, stock, post, converse };
