import type { ShapeLook } from "@/content/shape-looks";

export interface ShapeSpec extends ShapeLook {
  url: string;
}

export interface EngineOptions {
  /** One per section, in the same order as `sectionIds`. */
  shapes: ShapeSpec[];
  sectionIds: string[];
  /** Element whose viewport rect defines where and how big the shape is drawn. */
  frame: HTMLElement;
  pointCount: number;
  reducedMotion: boolean;
  /** Called once, on the first frame rendered with real particles. */
  onReady: () => void;
}
