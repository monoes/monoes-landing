import * as THREE from "three";
import { clone as cloneSkinned } from "three/examples/jsm/utils/SkeletonUtils.js";
import { lifeMaterial, makeLife, outlineMaterial, type LifeUniforms, type SharedUniforms } from "./materials";

const V = THREE.Vector3;
const Q = THREE.Quaternion;

export interface Pose {
  /** hips offset from rest */
  hip: THREE.Vector3;
  hipRot: THREE.Euler;
  spine: THREE.Euler;
  head: THREE.Euler;
  /** hand targets in the agent's own space */
  handL: THREE.Vector3;
  handR: THREE.Vector3;
  footL: THREE.Vector3;
  footR: THREE.Vector3;
  tail: number;
  tailCurl: number;
  blink: number;
}

export const restPose = (): Pose => ({
  hip: new V(),
  hipRot: new THREE.Euler(),
  spine: new THREE.Euler(),
  head: new THREE.Euler(),
  handL: new V(0.36, 0.3, 0.12),
  handR: new V(-0.36, 0.3, 0.12),
  footL: new V(0.16, 0.05, 0),
  footR: new V(-0.16, 0.05, 0),
  tail: 0,
  tailCurl: 0,
  blink: 1,
});

interface BoneRest {
  bone: THREE.Object3D;
  p: THREE.Vector3;
  q: THREE.Quaternion;
  parent: string | null;
}

/** One agent: a little robot whose bandana and trim take its own colour. */
export class Robot {
  /** position and heading */
  readonly root = new THREE.Group();
  /** folds the drawing up off the page */
  readonly hinge = new THREE.Group();
  readonly life: LifeUniforms;
  readonly pose = restPose();
  private bones: Record<string, BoneRest> = {};
  private pos: Record<string, THREE.Vector3> = {};
  private rot: Record<string, THREE.Quaternion> = {};
  private hulls: THREE.Object3D[] = [];
  readonly seed: number;

  constructor(source: THREE.Object3D, bandana: number, shared: SharedUniforms, seed: number, life?: LifeUniforms) {
    this.seed = seed;
    this.life = life ?? makeLife(1.5);
    const rig = cloneSkinned(source);
    rig.position.set(0, 0, 0);
    rig.updateMatrixWorld(true);
    const meshes: THREE.SkinnedMesh[] = [];
    rig.traverse((o) => {
      if ((o as THREE.SkinnedMesh).isSkinnedMesh) meshes.push(o as THREE.SkinnedMesh);
      if ((o as THREE.Bone).isBone) {
        const p = new V();
        const q = new Q();
        o.matrixWorld.decompose(p, q, new V());
        this.bones[o.name] = { bone: o, p, q, parent: (o.parent as THREE.Bone)?.isBone ? o.parent!.name : null };
        this.pos[o.name] = p.clone();
        this.rot[o.name] = new Q();
      }
    });
    for (const mesh of meshes) {
      const kind = (mesh.material as THREE.Material).name;
      mesh.frustumCulled = false;
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      mesh.material = lifeMaterial(kind, this.life, shared, kind === "cloth" ? { color: bandana } : {});
      const hull = new THREE.SkinnedMesh(mesh.geometry, outlineMaterial(this.life, shared));
      hull.bind(mesh.skeleton, mesh.bindMatrix);
      hull.frustumCulled = false;
      mesh.parent!.add(hull);
      this.hulls.push(hull);
    }
    this.hinge.add(rig);
    this.root.add(this.hinge);
  }

  private place(name: string, parentPos: THREE.Vector3, parentRest: THREE.Vector3, parentRot: THREE.Quaternion, own?: THREE.Quaternion) {
    this.pos[name].copy(this.bones[name].p).sub(parentRest).applyQuaternion(parentRot).add(parentPos);
    this.rot[name].copy(parentRot);
    if (own) this.rot[name].multiply(own);
  }

  /** Two-bone IK from a to target; `pole` is where the joint bends toward. */
  private limb(a: string, b: string, end: THREE.Vector3, target: THREE.Vector3, pole: THREE.Vector3, base: THREE.Quaternion) {
    const A = this.pos[a];
    const l1 = this.bones[b].p.distanceTo(this.bones[a].p);
    const l2 = end.distanceTo(this.bones[b].p);
    const dir = target.clone().sub(A);
    const d = Math.min(Math.max(dir.length(), Math.abs(l1 - l2) + 0.01), (l1 + l2) * 0.995);
    dir.normalize();
    const along = (l1 * l1 - l2 * l2 + d * d) / (2 * d);
    const h = Math.sqrt(Math.max(0, l1 * l1 - along * along));
    const side = pole.clone().addScaledVector(dir, -pole.dot(dir)).normalize();
    const mid = A.clone().addScaledVector(dir, along).addScaledVector(side, h);
    const tip = A.clone().addScaledVector(dir, d);
    const aim = (name: string, restTo: THREE.Vector3, from: THREE.Vector3, to: THREE.Vector3) => {
      const rest = restTo.clone().sub(this.bones[name].p).normalize().applyQuaternion(base);
      this.rot[name].setFromUnitVectors(rest, to.clone().sub(from).normalize()).multiply(base);
    };
    aim(a, this.bones[b].p, A, mid);
    this.pos[b].copy(mid);
    aim(b, end, mid, tip);
  }

  /** Breathing, looking about, blinking: the base every other pose is mixed onto. */
  idle(time: number, look = 0) {
    const t = time + this.seed * 3.7;
    const p = this.pose;
    const b = Math.sin(t * 2.1);
    p.hip.set(0, b * 0.006, 0);
    p.hipRot.set(0, 0, 0);
    p.spine.set(0.02 + b * 0.012, 0, Math.sin(t * 0.7) * 0.02);
    p.head.set(-0.03 - b * 0.01, look + Math.sin(t * 0.43) * 0.16, Math.sin(t * 0.6) * 0.05);
    p.handL.set(0.37, 0.31 + b * 0.008, 0.12);
    p.handR.set(-0.37, 0.31 + b * 0.008, 0.12);
    p.footL.set(0.16, 0.05, 0);
    p.footR.set(-0.16, 0.05, 0);
    p.tail = Math.sin(t * 1.3);
    p.tailCurl = Math.sin(t * 0.8) * 0.6;
    const blink = (t * 0.31) % 1;
    p.blink = blink < 0.035 ? 0.12 : 1;
  }

  hop(k: number) {
    this.pose.hip.y += k * 0.2;
    this.pose.footL.y += k * 0.2;
    this.pose.footR.y += k * 0.2;
  }

  cheer(time: number, k: number) {
    if (k <= 0) return;
    const beat = Math.abs(Math.sin(time * 4.4 + this.seed * 2));
    const wave = Math.sin(time * 8 + this.seed);
    this.pose.handL.lerp(new V(0.5 + wave * 0.05, 0.98 + beat * 0.04, 0.12), k);
    this.pose.handR.lerp(new V(-0.5 + wave * 0.05, 0.98 + beat * 0.04, 0.12), k);
    this.pose.head.x = THREE.MathUtils.lerp(this.pose.head.x, -0.2, k);
    this.hop(k * beat * 0.7);
  }

  /** Solves the pose into the skeleton. */
  apply(alive: boolean) {
    const { pose: P, bones: B, pos, rot } = this;
    for (const h of this.hulls) h.visible = this.life.uLife.value < 1;
    if (!B.hips || !alive) return;
    pos.hips.copy(B.hips.p).add(P.hip);
    rot.hips.setFromEuler(P.hipRot);
    this.place("spine", pos.hips, B.hips.p, rot.hips, new Q().setFromEuler(P.spine));
    this.place("head", pos.spine, B.spine.p, rot.spine, new Q().setFromEuler(P.head));
    for (const s of ["L", "R"] as const) {
      const sx = s === "L" ? 1 : -1;
      this.place("eye" + s, pos.head, B.head.p, rot.head);
      this.place("armA" + s, pos.spine, B.spine.p, rot.spine);
      this.limb("armA" + s, "armB" + s, new V(sx * 0.7, 0.3, 0.01), P[`hand${s}`], new V(sx * 0.8, -0.5, -0.55), rot.spine);
      this.place("legA" + s, pos.hips, B.hips.p, rot.hips);
      this.limb("legA" + s, "legB" + s, new V(sx * 0.16, 0.05, 0), P[`foot${s}`], new V(sx * 0.2, 0, 1), rot.hips);
    }
    let parent = "hips";
    for (let i = 0; i < 5; i++) {
      const name = `tail${i}`;
      const own = new Q().setFromEuler(new THREE.Euler(P.tailCurl * 0.16, P.tail * (0.1 + i * 0.07), P.tail * 0.05));
      this.place(name, pos[parent], B[parent].p, rot[parent], own);
      parent = name;
    }
    for (const [name, r] of Object.entries(B)) {
      const world = rot[name].clone().multiply(r.q);
      if (!r.parent) {
        // hips hang off the armature object, whose own transform is identity
        r.bone.position.copy(pos[name]);
        r.bone.quaternion.copy(world);
        continue;
      }
      const inv = rot[r.parent].clone().multiply(B[r.parent].q).invert();
      r.bone.position.copy(pos[name]).sub(pos[r.parent]).applyQuaternion(inv);
      r.bone.quaternion.copy(inv).multiply(world);
      if (name.startsWith("eye")) r.bone.scale.y = P.blink;
    }
  }
}
