"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useCallback, useEffect, useRef, useState } from "react";
import { CHAPTERS, chapterNumber } from "@/content/chapters";
import { cn } from "@/lib/utils";
import { useActiveSection } from "./active-section";

const DESKTOP_QUERY = "(min-width: 768px)";

export function MobileMenu() {
  const { activeIndex } = useActiveSection();
  const [open, setOpen] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const firstLinkRef = useRef<HTMLAnchorElement>(null);

  const close = useCallback(() => {
    setOpen(false);
    buttonRef.current?.focus();
  }, []);

  useEffect(() => {
    if (!open) return;

    const root = document.documentElement;
    root.style.overflow = "hidden";
    firstLinkRef.current?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
    };
    const desktop = window.matchMedia(DESKTOP_QUERY);
    const onBreakpoint = (event: MediaQueryListEvent) => {
      if (event.matches) setOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);
    desktop.addEventListener("change", onBreakpoint);

    return () => {
      root.style.overflow = "";
      document.removeEventListener("keydown", onKeyDown);
      desktop.removeEventListener("change", onBreakpoint);
    };
  }, [open, close]);

  return (
    <div className="md:hidden">
      <button
        ref={buttonRef}
        type="button"
        aria-label={open ? "Close menu" : "Open menu"}
        aria-expanded={open}
        aria-controls="mobile-menu"
        onClick={() => setOpen((value) => !value)}
        className="relative z-10 -mr-3 flex h-11 w-11 items-center justify-center text-cream transition-colors hover:text-amber-gold"
      >
        <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5} aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" d={open ? "M6 6l12 12M18 6L6 18" : "M4 6h16M4 12h16M4 18h16"} />
        </svg>
      </button>
      <AnimatePresence>
        {open && (
          <motion.nav
            id="mobile-menu"
            aria-label="Chapters"
            className="fixed inset-0 flex items-center bg-obsidian/95 px-6 backdrop-blur-md"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
          >
            <ul className="w-full space-y-6">
              {CHAPTERS.map((chapter, i) => (
                <li key={chapter.id}>
                  <a
                    ref={i === 0 ? firstLinkRef : undefined}
                    href={`#${chapter.id}`}
                    onClick={close}
                    aria-current={activeIndex === i ? "location" : undefined}
                    className={cn(
                      "flex items-baseline gap-4 font-serif text-3xl transition-colors hover:text-amber-gold",
                      activeIndex === i ? "text-amber-gold" : "text-cream",
                    )}
                  >
                    <span className="font-sans text-xs font-medium tabular-nums tracking-[0.15em] text-amber-gold">
                      {chapterNumber(i)}
                    </span>
                    {chapter.navLabel}
                  </a>
                </li>
              ))}
            </ul>
          </motion.nav>
        )}
      </AnimatePresence>
    </div>
  );
}
