import type { ShapeId } from "./shapes.generated";

export interface Chapter {
  /** DOM id and anchor target. */
  id: string;
  /** Short label for navigation. */
  navLabel: string;
  title: string;
  body: string;
  shape: ShapeId;
}

export const CHAPTERS: readonly Chapter[] = [
  {
    id: "intro",
    navLabel: "Intro",
    shape: "orb",
    title: "Where Form Meets Dimension",
    body: "An exploration of digital matter — particles that breathe, morph, and respond. Witness geometry in motion.",
  },
  {
    id: "architecture",
    navLabel: "Architecture",
    shape: "neuron",
    title: "The Architecture of Light",
    body: "Every point of light carries intention. We sculpt with photons, building structures that exist between the tangible and the imagined.",
  },
  {
    id: "suspension",
    navLabel: "Suspension",
    shape: "helix",
    title: "Matter in Suspension",
    body: "Between stillness and motion lies a threshold — a state where particles hold their breath before transformation begins.",
  },
  {
    id: "cartography",
    navLabel: "Cartography",
    shape: "brain",
    title: "Neural Cartography",
    body: "Mapping the unseen — tracing pathways through complexity, revealing the hidden geometry that connects all things.",
  },
  {
    id: "detail",
    navLabel: "Detail",
    shape: "figure",
    title: "The Infinite Detail",
    body: "Resolution without limit. Every zoom reveals another layer, another world nested within the structure of the last.",
  },
];

export const chapterNumber = (index: number) => String(index + 1).padStart(2, "0");
