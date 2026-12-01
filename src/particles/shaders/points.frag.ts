export const POINTS_FRAG = /* glsl */ `
uniform vec3 uColor;
uniform vec3 uHighlight;
uniform float uOpacity;
uniform float uSoftness;
varying float vShade;

void main() {
  float d = length(gl_PointCoord - 0.5) * 2.0;   // 0 centre ... 1 edge
  if (d > 1.0) discard;
  float core = 1.0 - smoothstep(0.0, mix(0.55, 1.0, uSoftness), d);
  float halo = (1.0 - d) * (1.0 - d) * uSoftness;
  float alpha = clamp(core + halo * 0.5, 0.0, 1.0) * uOpacity * mix(0.45, 1.0, vShade);
  vec3 color = mix(uColor, uHighlight, core * 0.35 * vShade);
  gl_FragColor = vec4(color, alpha);
  #include <colorspace_fragment>
}
`;
