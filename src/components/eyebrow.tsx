import { chapterNumber } from "@/content/chapters";

export function Eyebrow({ index }: { index: number }) {
  return (
    <div className="flex items-center gap-4">
      <div className="h-px w-12 bg-amber-gold/50" />
      <p className="text-xs font-medium uppercase tracking-[0.25em] text-amber-gold">Chapter {chapterNumber(index)}</p>
    </div>
  );
}
