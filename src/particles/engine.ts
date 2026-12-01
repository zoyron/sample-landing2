import * as THREE from "three";
import { loadShape } from "./load-shape";
import { applyMotionPreference, createPointsMaterial } from "./material";
import { ease, locate, measureAnchors, morphAmount } from "./scroll-map";
import type { EngineOptions, ShapeSpec } from "./types";

const FOV = 35;
const CAMERA_Z = 6;
const DESKTOP_DPR_CAP = 1.5;
const LOW_POWER_DPR_CAP = 1.25;
const SCROLL_DAMPING = 10;
const MAX_DT = 0.05;
const LOW_POWER_CORES = 4;

const { lerp } = THREE.MathUtils;

export class ParticleEngine {
  private readonly renderer: THREE.WebGLRenderer;
  private readonly camera: THREE.PerspectiveCamera;
  private readonly scene = new THREE.Scene();
  private readonly geometry = new THREE.BufferGeometry();
  private readonly material: THREE.ShaderMaterial;
  private readonly uniforms: ReturnType<typeof createPointsMaterial>["uniforms"];
  private readonly points: THREE.Points;
  private readonly clock = new THREE.Clock();
  private readonly abort = new AbortController();
  private readonly observers: ResizeObserver[] = [];
  private readonly shapeAttrs: (THREE.BufferAttribute | null)[];
  private readonly colors: THREE.Color[];

  private anchors: number[] = [];
  private baseRadiusWorld = 1;
  private reducedMotion: boolean;
  private time = 0;
  private spinAngle = 0;
  private smoothY: number | null = null;
  private pair: [number, number] = [-1, -1];
  private ready = false;
  private disposed = false;

  constructor(
    private readonly host: HTMLElement,
    private readonly options: EngineOptions,
  ) {
    this.reducedMotion = options.reducedMotion;
    const lowPower =
      window.matchMedia("(max-width: 767px)").matches || (navigator.hardwareConcurrency ?? 8) <= LOW_POWER_CORES;
    const drawCount = lowPower ? Math.floor(options.pointCount * 0.5) : options.pointCount;

    this.renderer = new THREE.WebGLRenderer({ antialias: false, alpha: true, powerPreference: "high-performance" });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, lowPower ? LOW_POWER_DPR_CAP : DESKTOP_DPR_CAP));
    this.renderer.setClearColor(0x000000, 0);
    const canvas = this.renderer.domElement;
    canvas.style.display = "block";
    canvas.style.width = "100%";
    canvas.style.height = "100%";
    host.appendChild(canvas);

    this.camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 100);
    this.camera.position.z = CAMERA_Z;

    const random = new Float32Array(options.pointCount * 4);
    for (let i = 0; i < random.length; i += 4) {
      random[i] = Math.random() * 2 - 1;
      random[i + 1] = Math.random() * 2 - 1;
      random[i + 2] = Math.random() * 2 - 1;
      random[i + 3] = Math.random();
    }
    this.geometry.setAttribute("aRandom", new THREE.BufferAttribute(random, 4));
    this.geometry.setDrawRange(0, drawCount);

    const { material, uniforms } = createPointsMaterial(this.reducedMotion);
    this.material = material;
    this.uniforms = uniforms;
    this.points = new THREE.Points(this.geometry, this.material);
    this.points.frustumCulled = false;
    this.points.visible = false;
    this.scene.add(this.points);

    this.shapeAttrs = options.shapes.map(() => null);
    this.colors = options.shapes.map((shape) => new THREE.Color(shape.color));

    this.layout();
    this.measure();
    this.observe(host, this.layout);
    this.observe(options.frame, this.layout);
    this.observe(document.documentElement, this.measure);
    window.addEventListener("resize", this.measure);
    void document.fonts.ready.then(this.measure);

    options.shapes.forEach((shape, index) => void this.load(shape, index));
    this.renderer.setAnimationLoop(this.tick);
  }

  setReducedMotion(value: boolean) {
    this.reducedMotion = value;
    applyMotionPreference(this.uniforms, value);
  }

  dispose() {
    if (this.disposed) return;
    this.disposed = true;
    this.renderer.setAnimationLoop(null);
    this.abort.abort();
    this.observers.forEach((observer) => observer.disconnect());
    window.removeEventListener("resize", this.measure);
    this.geometry.dispose();
    this.material.dispose();
    this.renderer.dispose();
    this.renderer.forceContextLoss();
    this.renderer.domElement.remove();
  }

  private observe(target: Element, callback: () => void) {
    const observer = new ResizeObserver(callback);
    observer.observe(target);
    this.observers.push(observer);
  }

  private async load(shape: ShapeSpec, index: number) {
    try {
      const positions = await loadShape(shape.url, this.options.pointCount, this.abort.signal);
      this.shapeAttrs[index] = new THREE.BufferAttribute(positions, 3);
    } catch (error) {
      if (this.disposed) return;
      console.error(error);
    }
  }

  private readonly measure = () => {
    if (this.disposed) return;
    this.anchors = measureAnchors(this.options.sectionIds);
  };

  /** Sizes the canvas and places the world origin at the centre of the stage frame. */
  private readonly layout = () => {
    if (this.disposed) return;
    const w = this.host.clientWidth;
    const h = this.host.clientHeight;
    if (w === 0 || h === 0) return;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;

    const rect = this.options.frame.getBoundingClientRect();
    this.camera.setViewOffset(
      w,
      h,
      w / 2 - (rect.left + rect.width / 2),
      h / 2 - (rect.top + rect.height / 2),
      w,
      h,
    );
    this.camera.updateProjectionMatrix();

    const pxPerUnit = h / (2 * CAMERA_Z * Math.tan(THREE.MathUtils.degToRad(FOV / 2)));
    this.baseRadiusWorld = (0.5 * Math.min(rect.width, rect.height)) / pxPerUnit;
    this.uniforms.uPixelRatio.value = this.renderer.getPixelRatio();
  };

  /** Nearest loaded shape to `index`, searching downwards first; -1 if none has loaded. */
  private resolveLoaded(index: number) {
    for (let i = index; i >= 0; i--) if (this.shapeAttrs[i]) return i;
    for (let i = index + 1; i < this.shapeAttrs.length; i++) if (this.shapeAttrs[i]) return i;
    return -1;
  }

  private bindPair(a: number, b: number) {
    if (this.pair[0] === a && this.pair[1] === b) return;
    const from = this.shapeAttrs[a];
    const to = this.shapeAttrs[b];
    if (!from || !to) return;
    this.geometry.setAttribute("aFrom", from);
    this.geometry.setAttribute("aTo", to);
    this.geometry.setAttribute("position", from);
    this.pair = [a, b];
  }

  private readonly tick = () => {
    const dt = Math.min(this.clock.getDelta(), MAX_DT);
    if (!this.reducedMotion) this.time += dt;

    const scrollY = window.scrollY;
    this.smoothY =
      this.smoothY === null || this.reducedMotion
        ? scrollY
        : this.smoothY + (scrollY - this.smoothY) * (1 - Math.exp(-SCROLL_DAMPING * dt));

    const { from, to, progress } = locate(this.anchors, this.smoothY);
    const morph = morphAmount(progress);
    const e = ease(morph);

    const a = this.resolveLoaded(from);
    const b = this.resolveLoaded(to);
    this.points.visible = a !== -1 && b !== -1;
    if (this.points.visible) {
      this.bindPair(a, b);
      this.applyLook(this.options.shapes[from], this.options.shapes[to], from, to, morph, e, dt);
    }

    this.renderer.render(this.scene, this.camera);
    if (this.points.visible && !this.ready) {
      this.ready = true;
      this.options.onReady();
    }
  };

  private applyLook(
    shapeFrom: ShapeSpec,
    shapeTo: ShapeSpec,
    from: number,
    to: number,
    morph: number,
    e: number,
    dt: number,
  ) {
    const u = this.uniforms;
    u.uTime.value = this.time;
    u.uMorph.value = morph;
    u.uSize.value = lerp(shapeFrom.size, shapeTo.size, e);
    u.uSoftness.value = lerp(shapeFrom.softness, shapeTo.softness, e);
    u.uOpacity.value = lerp(shapeFrom.opacity, shapeTo.opacity, e);
    u.uNoiseAmp.value = this.reducedMotion ? 0 : lerp(shapeFrom.noiseAmp, shapeTo.noiseAmp, e);
    u.uNoiseSpeed.value = lerp(shapeFrom.noiseSpeed, shapeTo.noiseSpeed, e);
    u.uColor.value.lerpColors(this.colors[from], this.colors[to], e);

    this.spinAngle += (this.reducedMotion ? 0 : lerp(shapeFrom.spin, shapeTo.spin, e)) * dt;
    this.points.rotation.set(
      lerp(shapeFrom.rotation[0], shapeTo.rotation[0], e),
      lerp(shapeFrom.rotation[1], shapeTo.rotation[1], e) + this.spinAngle,
      lerp(shapeFrom.rotation[2], shapeTo.rotation[2], e),
    );

    const scale = this.baseRadiusWorld * lerp(shapeFrom.radius, shapeTo.radius, e);
    this.points.scale.setScalar(scale);
    u.uDepth.value.set(CAMERA_Z - scale, CAMERA_Z + scale);
    u.uRefDistance.value = CAMERA_Z;
  }
}
