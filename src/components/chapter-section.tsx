import type { Chapter } from "@/content/chapters";
import { cn } from "@/lib/utils";
import { BODY_STYLE, ChapterFrame, TEXT_BLOCK_WIDTH } from "./chapter-frame";
import { Eyebrow } from "./eyebrow";
import { Reveal } from "./reveal";

interface ChapterSectionProps {
  chapter: Chapter;
  index: number;
}

export function ChapterSection({ chapter, index }: ChapterSectionProps) {
  return (
    <ChapterFrame id={chapter.id}>
      <Reveal className={cn(TEXT_BLOCK_WIDTH, "space-y-8")}>
        <Eyebrow index={index} />
        <h2 className="font-serif text-4xl font-medium leading-[1.05] tracking-tight text-cream md:text-5xl lg:text-6xl">
          {chapter.title}
        </h2>
        <div className="accent-line" />
        <p className={BODY_STYLE}>{chapter.body}</p>
      </Reveal>
    </ChapterFrame>
  );
}
