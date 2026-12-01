import * as THREE from "three";
import { POINTS_FRAG } from "./shaders/points.frag";
import { POINTS_VERT } from "./shaders/points.vert";

const HIGHLIGHT = "#f5f0e8";
const STAGGER = 0.35;
const SCATTER = 0.12;

export type PointsUniforms = {
  uTime: THREE.IUniform<number>;
  uMorph: THREE.IUniform<number>;
  uStagger: THREE.IUniform<number>;
  uNoiseAmp: THREE.IUniform<number>;
  uNoiseSpeed: THREE.IUniform<number>;
  uScatter: THREE.IUniform<number>;
  uSize: THREE.IUniform<number>;
  uPixelRatio: THREE.IUniform<number>;
  uRefDistance: THREE.IUniform<number>;
  uDepth: THREE.IUniform<THREE.Vector2>;
  uColor: THREE.IUniform<THREE.Color>;
  uHighlight: THREE.IUniform<THREE.Color>;
  uOpacity: THREE.IUniform<number>;
  uSoftness: THREE.IUniform<number>;
};

export function createPointsMaterial(reducedMotion: boolean) {
  const uniforms: PointsUniforms = {
    uTime: { value: 0 },
    uMorph: { value: 0 },
    uStagger: { value: 0 },
    uNoiseAmp: { value: 0 },
    uNoiseSpeed: { value: 0 },
    uScatter: { value: 0 },
    uSize: { value: 0 },
    uPixelRatio: { value: 1 },
    uRefDistance: { value: 1 },
    uDepth: { value: new THREE.Vector2(0, 1) },
    uColor: { value: new THREE.Color() },
    uHighlight: { value: new THREE.Color(HIGHLIGHT) },
    uOpacity: { value: 1 },
    uSoftness: { value: 0 },
  };
  applyMotionPreference(uniforms, reducedMotion);

  const material = new THREE.ShaderMaterial({
    uniforms,
    vertexShader: POINTS_VERT,
    fragmentShader: POINTS_FRAG,
    transparent: true,
    depthWrite: false,
    depthTest: false,
    blending: THREE.NormalBlending,
  });
  return { material, uniforms };
}

export function applyMotionPreference(uniforms: PointsUniforms, reducedMotion: boolean) {
  uniforms.uStagger.value = reducedMotion ? 0 : STAGGER;
  uniforms.uScatter.value = reducedMotion ? 0 : SCATTER;
}
