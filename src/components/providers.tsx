"use client";

import { MotionConfig } from "framer-motion";
import { ActiveSectionProvider } from "./active-section";

interface ProvidersProps {
  sectionIds: readonly string[];
  children: React.ReactNode;
}

export function Providers({ sectionIds, children }: ProvidersProps) {
  return (
    <MotionConfig reducedMotion="user">
      <ActiveSectionProvider ids={sectionIds}>{children}</ActiveSectionProvider>
    </MotionConfig>
  );
}
