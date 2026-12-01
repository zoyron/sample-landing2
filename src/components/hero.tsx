import type { Chapter } from "@/content/chapters";
import { BODY_STYLE, ChapterFrame, TEXT_BLOCK_WIDTH } from "./chapter-frame";
import { Eyebrow } from "./eyebrow";
import { cn } from "@/lib/utils";

interface HeroProps {
  chapter: Chapter;
  nextId: string;
}

const ENTRANCE = "motion-safe:animate-fade-up";

export function Hero({ chapter, nextId }: HeroProps) {
  return (
    <ChapterFrame id={chapter.id}>
      <div className={cn(TEXT_BLOCK_WIDTH, "space-y-8 md:space-y-10")}>
        <div className={cn(ENTRANCE, "[animation-delay:80ms]")}>
          <Eyebrow index={0} />
        </div>
        <h1
          className={cn(
            ENTRANCE,
            "font-serif text-[clamp(2.75rem,8vw,6rem)] font-medium leading-[0.95] tracking-tight text-cream [animation-delay:160ms]",
          )}
        >
          {chapter.title}
        </h1>
        <p className={cn(ENTRANCE, BODY_STYLE, "[animation-delay:240ms]")}>{chapter.body}</p>
        <div className={cn(ENTRANCE, "pt-4 [animation-delay:320ms]")}>
          <a href={`#${nextId}`} className="cta-amber group">
            <span>Begin the journey</span>
            <svg
              className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
              aria-hidden="true"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M17 8l4 4m0 0l-4 4m4-4H3" />
            </svg>
          </a>
        </div>
      </div>
    </ChapterFrame>
  );
}
