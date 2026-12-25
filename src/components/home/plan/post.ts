import * as THREE from "three";

const VERT = /* glsl */ `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }`;
const DEPTH = /* glsl */ `
uniform sampler2D tDepth; uniform float uNear, uFar, uFocus, uAperture;
float coc(vec2 uv){
  float z = texture2D(tDepth, uv).x * 2. - 1.;
  float v = 2. * uNear * uFar / (uFar + uNear - z * (uFar - uNear));
  return clamp((abs(v - uFocus) / v - .10) * uAperture, 0., 1.);
}`;

/** Macro-lens depth of field plus the final grade. Renders the scene itself. */
export class Lens {
  private target: THREE.WebGLRenderTarget;
  private half: THREE.WebGLRenderTarget;
  private quad: THREE.Mesh;
  private scene = new THREE.Scene();
  private cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  readonly blur: THREE.ShaderMaterial;
  readonly grade: THREE.ShaderMaterial;
  enabled = true;

  constructor(private renderer: THREE.WebGLRenderer) {
    this.target = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4, depthTexture: new THREE.DepthTexture(4, 4) });
    this.half = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, depthBuffer: false });
    const lens = { uNear: { value: 1 }, uFar: { value: 100 }, uFocus: { value: 10 }, uAperture: { value: 2 }, tDepth: { value: this.target.depthTexture } };
    this.blur = new THREE.ShaderMaterial({
      vertexShader: VERT,
      uniforms: { ...lens, tColor: { value: this.target.texture }, uTexel: { value: new THREE.Vector2() }, uRadius: { value: 10 } },
      fragmentShader: `varying vec2 vUv; uniform sampler2D tColor; uniform vec2 uTexel; uniform float uRadius; ${DEPTH}
        void main(){
          float c0 = coc(vUv);
          vec3 sum = min(texture2D(tColor, vUv).rgb, vec3(6.)); float w = 1., cs = c0;
          float jitter = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) * 6.28;
          for (int i = 0; i < 36; i++) {
            float r = sqrt((float(i) + .5) / 36.), a = float(i) * 2.399963 + jitter;
            vec2 p = vUv + vec2(cos(a), sin(a)) * r * uRadius * uTexel;
            float c = coc(p), k = smoothstep(r - .15, r + .1, max(c, min(c0, c + .25)));
            sum += min(texture2D(tColor, p).rgb, vec3(6.)) * k; w += k; cs += c * k;
          }
          gl_FragColor = vec4(sum / w, max(c0, cs / w * .8));
        }`,
      depthTest: false,
    });
    this.grade = new THREE.ShaderMaterial({
      vertexShader: VERT,
      uniforms: { tColor: { value: this.target.texture }, tBlur: { value: this.half.texture }, uDof: { value: 1 }, uTime: { value: 0 }, uVignette: { value: 1 } },
      fragmentShader: `varying vec2 vUv; uniform sampler2D tColor, tBlur; uniform float uDof, uTime, uVignette;
        void main(){
          vec3 c = texture2D(tColor, vUv).rgb;
          vec4 b = texture2D(tBlur, vUv);
          c = mix(c, b.rgb, smoothstep(.04, .35, b.a) * uDof);
          vec2 q = vUv - .5;
          c *= mix(1., smoothstep(.95, .25, length(q * vec2(1., .9))), .55 * uVignette);
          float g = fract(sin(dot(gl_FragCoord.xy + uTime, vec2(12.9898, 78.233))) * 43758.5453) - .5;
          gl_FragColor = vec4(max(c, 0.), 1.);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
          gl_FragColor.rgb += g * .022;
        }`,
      depthTest: false,
    });
    this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.blur);
    this.quad.frustumCulled = false;
    this.scene.add(this.quad);
  }

  setSize(w: number, h: number) {
    this.target.setSize(w, h);
    this.half.setSize(Math.ceil(w / 2), Math.ceil(h / 2));
    this.blur.uniforms.uTexel.value.set(1 / w, 1 / h);
    this.blur.uniforms.uRadius.value = h * 0.013;
  }

  render(scene: THREE.Scene, camera: THREE.PerspectiveCamera, focus: number, aperture: number) {
    const { renderer: r, blur, grade } = this;
    r.setRenderTarget(this.target);
    r.render(scene, camera);
    if (this.enabled) {
      blur.uniforms.uNear.value = camera.near;
      blur.uniforms.uFar.value = camera.far;
      blur.uniforms.uFocus.value = focus;
      blur.uniforms.uAperture.value = aperture;
      this.quad.material = blur;
      r.setRenderTarget(this.half);
      r.render(this.scene, this.cam);
    }
    grade.uniforms.uDof.value = this.enabled ? 1 : 0;
    this.quad.material = grade;
    r.setRenderTarget(null);
    r.render(this.scene, this.cam);
  }

  dispose() {
    this.target.depthTexture?.dispose();
    this.target.dispose();
    this.half.dispose();
    this.blur.dispose();
    this.grade.dispose();
    this.quad.geometry.dispose();
  }
}
