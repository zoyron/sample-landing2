"use client";

import { useEffect, useRef, useState } from "react";
import { CHAPTERS } from "@/content/chapters";
import { SHAPE_LOOKS } from "@/content/shape-looks";
import { SHAPE_POINT_COUNT, SHAPE_URLS } from "@/content/shapes.generated";
import { isWebGLAvailable } from "@/particles/webgl";
import { cn } from "@/lib/utils";

const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

export function ParticleStage() {
  const hostRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const host = hostRef.current;
    const frame = frameRef.current;
    if (!host || !frame || !isWebGLAvailable()) return;

    let disposed = false;
    let dispose = () => {};

    void import("@/particles/engine").then(({ ParticleEngine }) => {
      if (disposed) return;
      const motion = window.matchMedia(REDUCED_MOTION_QUERY);
      const engine = new ParticleEngine(host, {
        shapes: CHAPTERS.map((chapter) => ({ url: SHAPE_URLS[chapter.shape], ...SHAPE_LOOKS[chapter.shape] })),
        sectionIds: CHAPTERS.map((chapter) => chapter.id),
        frame,
        pointCount: SHAPE_POINT_COUNT,
        reducedMotion: motion.matches,
        onReady: () => setReady(true),
      });
      const onMotionChange = (event: MediaQueryListEvent) => engine.setReducedMotion(event.matches);
      motion.addEventListener("change", onMotionChange);
      dispose = () => {
        motion.removeEventListener("change", onMotionChange);
        engine.dispose();
      };
    });

    return () => {
      disposed = true;
      dispose();
    };
  }, []);

  return (
    <>
      <div
        ref={hostRef}
        aria-hidden="true"
        className={cn(
          "pointer-events-none fixed inset-0 z-0 transition-opacity duration-[1200ms] ease-out",
          ready ? "opacity-100" : "opacity-0",
        )}
      />
      <div
        ref={frameRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-16 h-[42svh] md:inset-x-auto md:bottom-[6vh] md:left-[52%] md:right-[3%] md:top-24 md:h-auto"
      />
    </>
  );
}
