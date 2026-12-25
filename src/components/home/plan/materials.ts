import * as THREE from "three";

/** One set per thing that can come to life on its own (a station, an agent). */
export interface LifeUniforms {
  /** 0 = ink on paper, 1 = the real object. Colour floods upward in between. */
  uLife: THREE.IUniform<number>;
  uHeight: THREE.IUniform<number>;
}

/** Shared by every material in the scene. */
export interface SharedUniforms {
  /** World x the pen has reached. */
  uDrawX: THREE.IUniform<number>;
  uResolution: THREE.IUniform<THREE.Vector2>;
  uInkWidth: THREE.IUniform<number>;
}

export const makeLife = (height: number): LifeUniforms => ({ uLife: { value: 0 }, uHeight: { value: height } });

const NOISE = /* glsl */ `
float hash3(vec3 p){ p = fract(p * .3183099 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float noise3(vec3 x){
  vec3 i = floor(x), f = fract(x); f = f * f * (3. - 2. * f);
  return mix(mix(mix(hash3(i), hash3(i + vec3(1,0,0)), f.x), mix(hash3(i + vec3(0,1,0)), hash3(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(hash3(i + vec3(0,0,1)), hash3(i + vec3(1,0,1)), f.x), mix(hash3(i + vec3(0,1,1)), hash3(i + vec3(1,1,1)), f.x), f.y), f.z);
}`;

const LIFE_PARS = /* glsl */ `
uniform float uLife, uHeight, uDrawX;
varying vec3 vWorld;
varying vec2 vData;
${NOISE}
const vec3 INK = vec3(.024, .017, .010);
const vec3 PAPER = vec3(.86, .80, .67);
float lifeMask, lifeBand, bakedAo;
`;

const LIFE_COLOR = /* glsl */ `
#include <color_fragment>
{
  float n = noise3(vWorld * 5.) - .5;
  if (vWorld.x > uDrawX + n * 1.6) discard;
  float edge = uLife * (uHeight + .8) - .35 - vWorld.y + n * .4;
  lifeMask = smoothstep(0., .07, edge);
  lifeBand = lifeMask * (1. - smoothstep(.06, .32, edge)) * (1. - step(.999, uLife));
  bakedAo = clamp(1. - vData.y, 0., 1.);
  float lum = dot(diffuseColor.rgb, vec3(.3, .59, .11));
  vec3 drawn = mix(INK, PAPER, smoothstep(.01, .05, lum));
  vec3 facet = normalize(cross(dFdx(vWorld), dFdy(vWorld)));
  float away = 1. - smoothstep(-.05, .3, dot(facet, normalize(vec3(-.55, .75, .5))));
  float line = abs(fract((vWorld.x + vWorld.y - vWorld.z) * 9.) - .5);
  drawn = mix(drawn, INK, away * smoothstep(.17, .09, line) * .5);
  diffuseColor.rgb = mix(drawn, diffuseColor.rgb, lifeMask) * mix(.45, 1., bakedAo);
}`;

function injectLife(shader: THREE.WebGLProgramParametersWithUniforms, life: LifeUniforms, shared: SharedUniforms) {
  Object.assign(shader.uniforms, life, shared);
  shader.vertexShader = shader.vertexShader
    .replace("#include <common>", "#include <common>\nvarying vec3 vWorld;\nvarying vec2 vData;")
    .replace("#include <project_vertex>", "#include <project_vertex>\nvData = uv;\nvWorld = (modelMatrix * vec4(transformed, 1.)).xyz;");
  shader.fragmentShader = shader.fragmentShader
    .replace("#include <common>", `#include <common>\n${LIFE_PARS}`)
    .replace("#include <color_fragment>", LIFE_COLOR)
    .replace("#include <roughnessmap_fragment>", "#include <roughnessmap_fragment>\nroughnessFactor = mix(.95, roughnessFactor, lifeMask);")
    .replace("#include <metalnessmap_fragment>", "#include <metalnessmap_fragment>\nmetalnessFactor *= lifeMask;")
    .replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\ntotalEmissiveRadiance = totalEmissiveRadiance * lifeMask + vec3(1., .27, .03) * lifeBand * 1.6;")
    .replace("#include <aomap_fragment>", "#include <aomap_fragment>\nreflectedLight.indirectDiffuse *= bakedAo;\nreflectedLight.indirectSpecular *= bakedAo;");
}

const SPECS: Record<string, THREE.MeshPhysicalMaterialParameters> = {
  matte: { roughness: 0.78 },
  metal: { roughness: 0.28, metalness: 1 },
  gloss: { roughness: 0.22, clearcoat: 0.6, clearcoatRoughness: 0.15 },
  glow: { roughness: 0.4, emissive: 0xffb648, emissiveIntensity: 0.9 },
  cloth: { roughness: 0.9, sheen: 0.6, sheenRoughness: 0.6 },
  screen: { roughness: 0.4 },
};

export function lifeMaterial(kind: string, life: LifeUniforms, shared: SharedUniforms, extra: THREE.MeshPhysicalMaterialParameters = {}) {
  const spec = { ...(SPECS[kind] ?? SPECS.matte), vertexColors: true, ...extra };
  const m = kind === "gloss" || kind === "cloth" ? new THREE.MeshPhysicalMaterial(spec) : new THREE.MeshStandardMaterial(spec);
  m.onBeforeCompile = (s) => injectLife(s, life, shared);
  m.customProgramCacheKey = () => "life";
  return m;
}

/** Inverted hull with constant screen width: the pen outline of anything not yet alive. */
export function outlineMaterial(life: LifeUniforms, shared: SharedUniforms) {
  const m = new THREE.MeshBasicMaterial({ color: 0x2a2318, side: THREE.BackSide });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, life, shared);
    s.vertexShader = s.vertexShader
      .replace("#include <common>", "#include <common>\nuniform vec2 uResolution;\nuniform float uInkWidth, uLife, uHeight;\nvarying vec3 vWorld;")
      .replace(
        "#include <project_vertex>",
        `#include <project_vertex>
        vWorld = (modelMatrix * vec4(transformed, 1.)).xyz;
        #ifdef USE_SKINNING
          vec3 vn = normalMatrix * objectNormal;
        #else
          vec3 vn = normalMatrix * normal;
        #endif
        vec2 dir = vn.xy / max(length(vn), 1e-5);
        dir /= max(length(dir), .35);
        gl_Position.xy += dir * uInkWidth * 2. * gl_Position.w / uResolution;`,
      );
    s.fragmentShader = s.fragmentShader
      .replace("#include <common>", `#include <common>\nuniform float uLife, uHeight, uDrawX;\nvarying vec3 vWorld;\n${NOISE}`)
      .replace(
        "#include <color_fragment>",
        `float n = noise3(vWorld * 5.) - .5;
        if (vWorld.x > uDrawX + n * 1.6) discard;
        if (uLife * (uHeight + .8) - .35 - vWorld.y + n * .4 > 0.) discard;`,
      );
  };
  m.customProgramCacheKey = () => "life-outline";
  return m;
}

/** Interior pen lines of a prop. */
export function creaseMaterial(life: LifeUniforms, shared: SharedUniforms) {
  const m = new THREE.LineBasicMaterial({ color: 0x2a2318, transparent: true, opacity: 0.6 });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, life, shared);
    s.vertexShader = s.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vWorld;")
      .replace("#include <project_vertex>", "#include <project_vertex>\nvWorld = (modelMatrix * vec4(transformed, 1.)).xyz;\ngl_Position.z -= .0004 * gl_Position.w;");
    s.fragmentShader = s.fragmentShader
      .replace("#include <common>", `#include <common>\nuniform float uLife, uHeight, uDrawX;\nvarying vec3 vWorld;\n${NOISE}`)
      .replace(
        "#include <color_fragment>",
        `float n = noise3(vWorld * 5.) - .5;
        if (vWorld.x > uDrawX + n * 1.6) discard;
        if (uLife * (uHeight + .8) - .35 - vWorld.y + n * .4 > 0.) discard;`,
      );
  };
  m.customProgramCacheKey = () => "life-crease";
  return m;
}

export interface SheetUniforms {
  uInk: THREE.IUniform<THREE.Texture>;
  uOrder: THREE.IUniform<THREE.Texture>;
  uDraw: THREE.IUniform<number>;
}

export function sheetMaterial(u: SheetUniforms) {
  const m = new THREE.MeshStandardMaterial({ color: 0xf4ecd9, roughness: 0.93, side: THREE.DoubleSide });
  m.defines = { USE_UV: "" };
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec2 vSheet;\nvarying vec3 vWorld;")
      .replace("#include <project_vertex>", "#include <project_vertex>\nvSheet = uv;\nvWorld = position;");
    s.fragmentShader = s.fragmentShader
      .replace("#include <common>", `#include <common>\nuniform sampler2D uInk, uOrder;\nuniform float uDraw;\nvarying vec2 vSheet;\nvarying vec3 vWorld;\n${NOISE}
        float rule(vec2 p, float step_, float w){ vec2 g = abs(fract(p / step_ + .5) - .5) * step_; vec2 a = fwidth(p); vec2 l = 1. - smoothstep(vec2(w), vec2(w) + a * 1.2, g); return max(l.x, l.y) * min(1., w * 2.5 / max(a.x, a.y)); }`)
      .replace(
        "#include <color_fragment>",
        `{
          float fibre = noise3(vec3(vWorld.x * 26., vWorld.z * 7., 1.)) * .5 + noise3(vec3(vWorld.xz * 60., 4.)) * .5;
          float cloud = noise3(vec3(vWorld.xz * .35, 2.));
          diffuseColor.rgb *= .93 + .07 * fibre + .05 * (cloud - .5);
          float grid = rule(vWorld.xz, .5, .004) * .10 + rule(vWorld.xz, 2.5, .009) * .16;
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.50, .33, .12), grid);
          float order = texture2D(uOrder, vSheet).r;
          float ink = texture2D(uInk, vSheet).a * smoothstep(0., .02, uDraw * 1.02 - order);
          ink *= .84 + .2 * fibre;
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.026, .019, .013), clamp(ink, 0., 1.));
        }`,
      );
  };
  return m;
}

/** The part of the route already travelled, brushed over the dashed plan. */
export function trailMaterial(uProgress: THREE.IUniform<number>) {
  const m = new THREE.MeshStandardMaterial({ color: 0xc2410c, roughness: 0.6, side: THREE.DoubleSide, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
  m.defines = { USE_UV: "" };
  m.onBeforeCompile = (s) => {
    s.uniforms.uProgress = uProgress;
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec2 vS;").replace("#include <project_vertex>", "#include <project_vertex>\nvS = uv;");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>\nuniform float uProgress;\nvarying vec2 vS;\n${NOISE}`).replace(
      "#include <color_fragment>",
      `if (vS.x > uProgress) discard;
      float rag = noise3(vec3(vS.x * 260., vS.y * 4., 0.)) * .28;
      float body = smoothstep(0., .1, .5 - abs(vS.y - .5) - rag);
      diffuseColor.a = body * (.80 + .2 * noise3(vec3(vS.x * 700., vS.y * 9., 3.)));`,
    );
  };
  return m;
}
