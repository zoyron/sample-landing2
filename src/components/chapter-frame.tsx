import { Container } from "./ui/container";

interface ChapterFrameProps {
  id: string;
  children: React.ReactNode;
}

/** Full-viewport section shell shared by every chapter: text bottom-aligned on mobile, vertically centred beside the stage on md+. */
export function ChapterFrame({ id, children }: ChapterFrameProps) {
  return (
    <section id={id} className="relative flex min-h-[100svh] items-end pb-16 pt-[52svh] md:items-center md:py-32">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[65%] bg-gradient-to-t from-obsidian via-obsidian/85 to-transparent md:hidden"
      />
      <Container className="relative">{children}</Container>
    </section>
  );
}

export const TEXT_BLOCK_WIDTH = "max-w-2xl md:w-[44%] md:max-w-xl lg:max-w-2xl";
export const BODY_STYLE = "max-w-xl text-lg leading-relaxed text-cream-muted md:text-xl";
