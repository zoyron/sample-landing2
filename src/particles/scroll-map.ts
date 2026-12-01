export interface Segment {
  from: number;
  to: number;
  /** 0..1 position between the two anchors. */
  progress: number;
}

/** scrollY at which each section's centre aligns with the viewport centre. Non-decreasing. */
export function measureAnchors(sectionIds: string[]): number[] {
  const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
  const anchors: number[] = [];
  for (const id of sectionIds) {
    const el = document.getElementById(id);
    if (!el) throw new Error(`Section "${id}" not found in the document`);
    const rect = el.getBoundingClientRect();
    const top = rect.top + window.scrollY;
    const anchor = Math.min(Math.max(top + rect.height / 2 - window.innerHeight / 2, 0), maxScroll);
    anchors.push(Math.max(anchor, anchors[anchors.length - 1] ?? 0));
  }
  return anchors;
}

const clamp01 = (t: number) => Math.min(Math.max(t, 0), 1);

/** Finds the pair of adjacent anchors that scroll position `y` lies between. */
export function locate(anchors: number[], y: number): Segment {
  const n = anchors.length;
  if (n <= 1) return { from: 0, to: 0, progress: 0 };

  let i = 0;
  while (i + 1 < n && anchors[i + 1] <= y) i++;

  if (i >= n - 1) return { from: n - 2, to: n - 1, progress: 1 };
  const span = anchors[i + 1] - anchors[i];
  return { from: i, to: i + 1, progress: span <= 0 ? 1 : clamp01((y - anchors[i]) / span) };
}
