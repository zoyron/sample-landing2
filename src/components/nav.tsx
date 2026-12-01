"use client";

import { useMotionValueEvent, useScroll } from "framer-motion";
import { useState } from "react";
import { CHAPTERS } from "@/content/chapters";
import { cn } from "@/lib/utils";
import { useActiveSection } from "./active-section";
import { MobileMenu } from "./mobile-menu";
import { Container } from "./ui/container";

const SCROLLED_THRESHOLD = 24;

export function Nav() {
  const { activeIndex } = useActiveSection();
  const { scrollY } = useScroll();
  const [scrolled, setScrolled] = useState(false);

  useMotionValueEvent(scrollY, "change", (y) => setScrolled(y > SCROLLED_THRESHOLD));

  return (
    <header className="fixed inset-x-0 top-0 z-50">
      <div
        aria-hidden="true"
        className={cn(
          "absolute inset-0 -z-10 border-b border-cream/5 bg-obsidian/80 backdrop-blur-md transition-opacity duration-500",
          scrolled ? "opacity-100" : "opacity-0",
        )}
      />
      <Container className="flex h-16 items-center justify-between md:h-20">
        <a
          href={`#${CHAPTERS[0].id}`}
          className="relative z-10 font-serif text-xl uppercase tracking-[0.15em] text-cream transition-colors duration-300 hover:text-amber-gold"
        >
          Particle
        </a>
        <nav aria-label="Chapters" className="hidden items-center gap-10 md:flex">
          {CHAPTERS.slice(1).map((chapter, i) => (
            <a
              key={chapter.id}
              href={`#${chapter.id}`}
              className="nav-link text-sm"
              aria-current={activeIndex === i + 1 ? "location" : undefined}
            >
              {chapter.navLabel}
            </a>
          ))}
        </nav>
        <MobileMenu />
      </Container>
    </header>
  );
}
