"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";

interface ActiveSection {
  activeIndex: number;
  ids: readonly string[];
}

const ActiveSectionContext = createContext<ActiveSection | null>(null);

interface ProviderProps {
  ids: readonly string[];
  children: React.ReactNode;
}

/** Tracks which section crosses the viewport centre line. */
export function ActiveSectionProvider({ ids, children }: ProviderProps) {
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActiveIndex(ids.indexOf(entry.target.id));
        }
      },
      { rootMargin: "-50% 0px -50% 0px", threshold: 0 },
    );
    for (const id of ids) {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    }
    return () => observer.disconnect();
  }, [ids]);

  const value = useMemo(() => ({ activeIndex, ids }), [activeIndex, ids]);
  return <ActiveSectionContext.Provider value={value}>{children}</ActiveSectionContext.Provider>;
}

export function useActiveSection(): ActiveSection {
  const value = useContext(ActiveSectionContext);
  if (!value) throw new Error("useActiveSection must be used inside <ActiveSectionProvider>");
  return value;
}
