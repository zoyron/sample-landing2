import { NOISE } from "./noise";

export const POINTS_VERT = /* glsl */ `
uniform float uTime;
uniform float uMorph;          // 0..1 transition progress between aFrom and aTo (pre-stagger)
uniform float uStagger;        // 0..0.6 - how spread out particle start times are
uniform float uNoiseAmp;       // idle drift (object space, shape radius = 1)
uniform float uNoiseSpeed;
uniform float uScatter;        // extra drift at mid-transition
uniform float uSize;           // CSS px at reference distance
uniform float uPixelRatio;
uniform float uRefDistance;    // camera distance to origin
uniform vec2  uDepth;          // (near, far) view distance of the shape's bounding sphere

attribute vec3 aFrom;
attribute vec3 aTo;
attribute vec4 aRandom;        // xyz in [-1,1], w in [0,1]

varying float vShade;

${NOISE}

void main() {
  float start = aRandom.w * uStagger;
  float t = smoothstep(start, start + (1.0 - uStagger), uMorph);
  vec3 pos = mix(aFrom, aTo, t);

  float amp = uNoiseAmp + uScatter * sin(3.14159265 * t);
  if (amp > 0.0001) {
    float tt = uTime * uNoiseSpeed;
    vec3 p = pos * 1.5 + aRandom.xyz * 0.35;
    vec3 drift = vec3(
      snoise(p + vec3(tt, 0.0, 0.0)),
      snoise(p.yzx + vec3(0.0, tt, 0.0)),
      snoise(p.zxy + vec3(0.0, 0.0, tt))
    );
    pos += drift * amp;
  }

  vec4 mv = modelViewMatrix * vec4(pos, 1.0);
  gl_Position = projectionMatrix * mv;
  float dist = -mv.z;
  vShade = 1.0 - smoothstep(uDepth.x, uDepth.y, dist);     // front = 1, back = 0
  float sizeJitter = 0.75 + 0.5 * fract(aRandom.w * 7.13);
  gl_PointSize = uSize * uPixelRatio * (uRefDistance / dist) * sizeJitter;
}
`;
