"use client";

import { motion, useScroll } from "framer-motion";
import { CHAPTERS, chapterNumber } from "@/content/chapters";
import { useActiveSection } from "./active-section";

const NUMBER_STYLE = "font-sans text-xs font-medium tabular-nums lining-nums tracking-[0.15em]";

export function ScrollRail() {
  const { activeIndex } = useActiveSection();
  const { scrollYProgress } = useScroll();

  return (
    <div
      aria-hidden="true"
      className="fixed left-8 top-1/2 z-40 hidden -translate-y-1/2 flex-col items-center gap-3 lg:flex"
    >
      <motion.span
        key={activeIndex}
        className={`${NUMBER_STYLE} text-amber-gold`}
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        {chapterNumber(activeIndex)}
      </motion.span>
      <div className="h-40 w-px overflow-hidden bg-cream/10">
        <motion.div
          className="h-full w-full origin-top bg-gradient-to-b from-amber-gold to-amber-gold-light"
          style={{ scaleY: scrollYProgress }}
        />
      </div>
      <span className={`${NUMBER_STYLE} text-cream-muted`}>{chapterNumber(CHAPTERS.length - 1)}</span>
    </div>
  );
}
