import type { ShapeId } from "./shapes.generated";

export interface ShapeLook {
  /** Particle colour (sRGB hex). */
  color: string;
  /** Point diameter in CSS px at the shape's centre plane. */
  size: number;
  /** 0 = crisp dot, 1 = soft glowing halo. */
  softness: number;
  /** Per-particle alpha, 0..1. */
  opacity: number;
  /** Idle drift amplitude, in units of shape radius. */
  noiseAmp: number;
  /** Idle drift speed. */
  noiseSpeed: number;
  /** Radians per second around world Y. */
  spin: number;
  /** Base Euler rotation (XYZ, radians). */
  rotation: [number, number, number];
  /** Fraction of the stage frame the shape fills (1 = touches the shorter side). */
  radius: number;
}

export const SHAPE_LOOKS: Record<ShapeId, ShapeLook> = {
  orb: { color: "#c8956c", size: 2.4, softness: 0.55, opacity: 0.75, noiseAmp: 0.05, noiseSpeed: 0.35, spin: 0.12, rotation: [0, 0, 0], radius: 0.82 },
  neuron: { color: "#b8845e", size: 2.2, softness: 0.35, opacity: 0.8, noiseAmp: 0.008, noiseSpeed: 0.3, spin: 0.08, rotation: [0, 0, 0], radius: 1.0 },
  helix: { color: "#d4a57c", size: 2.0, softness: 0.4, opacity: 0.8, noiseAmp: 0.008, noiseSpeed: 0.3, spin: 0.25, rotation: [0, 0, 2.0], radius: 1.0 },
  brain: { color: "#c8956c", size: 2.4, softness: 0.7, opacity: 0.7, noiseAmp: 0.012, noiseSpeed: 0.25, spin: 0.1, rotation: [0, 2.0, 0], radius: 0.95 },
  figure: { color: "#b08050", size: 2.2, softness: 0.5, opacity: 0.8, noiseAmp: 0.015, noiseSpeed: 0.2, spin: 0.15, rotation: [0, 0, 0], radius: 1.0 },
};
