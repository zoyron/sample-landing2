import { ChapterSection } from "@/components/chapter-section";
import { Hero } from "@/components/hero";
import { Nav } from "@/components/nav";
import { ParticleStage } from "@/components/particle-stage";
import { Providers } from "@/components/providers";
import { ScrollRail } from "@/components/scroll-rail";
import { SiteFooter } from "@/components/site-footer";
import { CHAPTERS } from "@/content/chapters";

const SECTION_IDS = CHAPTERS.map((chapter) => chapter.id);

export default function Home() {
  return (
    <Providers sectionIds={SECTION_IDS}>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-sm focus:bg-amber-gold focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-obsidian"
      >
        Skip to content
      </a>
      <ParticleStage />
      <Nav />
      <ScrollRail />
      <main id="main" className="relative z-10">
        <Hero chapter={CHAPTERS[0]} nextId={CHAPTERS[1].id} />
        {CHAPTERS.slice(1).map((chapter, i) => (
          <ChapterSection key={chapter.id} chapter={chapter} index={i + 1} />
        ))}
      </main>
      <SiteFooter />
    </Providers>
  );
}
