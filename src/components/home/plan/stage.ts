import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { creaseMaterial, lifeMaterial, outlineMaterial, type LifeUniforms, type SharedUniforms } from "./materials";

/** What the sunrise hero and the paper plan have in common: the model file, the desk, the room and how things are inked. */

export interface Cast {
  get(name: string): THREE.Object3D;
  rig: THREE.Object3D;
}

let cast: Promise<Cast> | null = null;

/** Downloaded and unpacked once, however many scenes ask. */
export function loadCast(): Promise<Cast> {
  cast ??= unpack().catch((e) => {
    cast = null;
    throw e;
  });
  return cast;
}

async function unpack(): Promise<Cast> {
  const gltf = await new GLTFLoader().loadAsync("/models/paper-plan.glb");
  const get = (name: string) => {
    const o = gltf.scene.getObjectByName(name);
    if (!o) throw new Error(`paper-plan.glb has no "${name}"`);
    return o;
  };
  const rig = get("robot");
  return { get, rig };
}

export function loadWood() {
  const wood = new THREE.TextureLoader().load("/models/walnut.webp");
  wood.colorSpace = THREE.SRGBColorSpace;
  wood.wrapS = wood.wrapT = THREE.MirroredRepeatWrapping;
  wood.repeat.set(5, 5);
  wood.anisotropy = 8;
  return wood;
}

/** Soft room for reflections: a warm lamp panel, a cool window. */
export function roomLight(renderer: THREE.WebGLRenderer) {
  const room = new THREE.Scene();
  room.background = new THREE.Color(0x17100a);
  const panel = (c: number, k: number, w: number, h: number, p: THREE.Vector3) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k), side: THREE.DoubleSide }));
    m.position.copy(p);
    m.lookAt(0, 0, 0);
    room.add(m);
  };
  panel(0xffd9a8, 9, 5, 3, new THREE.Vector3(-4, 7, 2));
  panel(0xffe8cc, 5, 7, 5, new THREE.Vector3(8, 4, -5));
  panel(0xbcd0f0, 2, 8, 3, new THREE.Vector3(0, 3, 9));
  const pmrem = new THREE.PMREMGenerator(renderer);
  const { texture } = pmrem.fromScene(room, 0.03);
  pmrem.dispose();
  return texture;
}

/** Copies a prop out of the model file, with its ink outline unless it was never part of a drawing. */
export function dress(source: THREE.Object3D, life: LifeUniforms, shared: SharedUniforms, drawn = true): THREE.Object3D {
  const node = source.clone(true);
  const meshes: THREE.Mesh[] = [];
  node.traverse((o) => (o as THREE.Mesh).isMesh && meshes.push(o as THREE.Mesh));
  for (const m of meshes) {
    const kind = (m.material as THREE.Material).name;
    if (kind === "glass") {
      m.material = new THREE.MeshPhysicalMaterial({ transparent: true, opacity: 0.14, roughness: 0.04, color: 0xdfeaf2, clearcoat: 1, envMapIntensity: 2.2, depthWrite: false });
      m.userData.glass = true;
      continue;
    }
    // real things on the desk are not part of the drawing, so the pen never reveals them
    m.material = lifeMaterial(kind, life, drawn ? shared : { ...shared, uDrawX: { value: 1e3 } });
    m.castShadow = m.receiveShadow = true;
    if (!drawn) continue;
    m.add(new THREE.Mesh(m.geometry, outlineMaterial(life, shared)));
    m.add(new THREE.LineSegments(new THREE.EdgesGeometry(m.geometry, 40), creaseMaterial(life, shared)));
  }
  return node;
}
