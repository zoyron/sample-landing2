# Particle

A scroll-storytelling landing page. Five 3D models are baked into 50 000-point clouds and rendered as a single GPU particle system that morphs from one shape to the next as you scroll. Built with Next.js 15 (App Router), three.js, Tailwind CSS 3 and framer-motion.

## Scripts

| Command             | What it does                                                   |
| ------------------- | -------------------------------------------------------------- |
| `npm run dev`       | Start the dev server                                           |
| `npm run build`     | Production build                                               |
| `npm run bake`      | Regenerate `public/shapes/*.bin` and `src/content/shapes.generated.ts` from `assets/models/` |
| `npm run lint`      | ESLint (Next.js core-web-vitals + TypeScript rules)            |
| `npm run typecheck` | `tsc --noEmit`                                                 |

Set `NEXT_PUBLIC_SITE_URL` to the deployed origin so Open Graph URLs resolve correctly (defaults to `http://localhost:3000`).

## Architecture

```
assets/models/          source glTF models (not deployed)
scripts/bake-shapes.mjs build-time model -> point cloud baker
public/shapes/          baked, content-hashed point clouds (checked in)
src/content/            words and tuning: chapters.ts, shape-looks.ts, shapes.generated.ts
src/particles/          framework-agnostic engine (the only code that imports three.js)
src/components/         React layer
src/app/                layout, page, favicon, Open Graph image
```

### Content to engine

`src/content/chapters.ts` holds the copy and which shape each chapter uses. `src/content/shape-looks.ts` holds the visual tuning for each shape (colour, point size, softness, drift, spin, rotation, how much of the stage it fills). The page is a server component composed from `CHAPTERS`; text is in the HTML immediately. `ParticleStage` dynamically imports the engine so three.js stays out of the initial bundle.

### Bake pipeline

`npm run bake` reads each source model with glTF-Transform, merges its triangles in world space, samples 50 000 points evenly over the surface with a seeded random generator, and normalises them into a unit sphere. Points are sorted by height and then scattered by one fixed permutation shared by every shape, which gives two properties:

- particle `k` has the same height rank in every shape, so morphs flow top-to-top and bottom-to-bottom instead of mixing randomly;
- any prefix of a file is a uniform random subset, so low-power devices simply draw fewer points.

Output is quantised to Int16 (300 000 bytes per shape) and written as `public/shapes/<id>.<hash>.bin`. The baker is deterministic, so unchanged inputs produce unchanged hashes. Filenames are content-hashed and served with `immutable` caching.

### Scroll mapping

`src/particles/scroll-map.ts` measures each section's anchor (the scroll position that centres it in the viewport) and finds the pair of neighbouring sections the user is between. Morphing is hold-then-morph: a shape stays fully formed for the first and last 20 % of the distance between two anchors and morphs in the middle, so it is never a shapeless cloud while text is being read. Sections can be any height.

### Stage frame

`ParticleStage` renders an invisible fixed "frame" element. The engine reads its rectangle and shifts the camera projection so the shape is centred in it and sized relative to it. Moving or resizing the stage is a CSS change on that element: on desktop it is the right half of the viewport, on mobile a band under the navigation with a scrim behind the text.

## Adding a chapter

1. Put the model in `assets/models/`.
2. Add it to `SHAPES` in `scripts/bake-shapes.mjs` and run `npm run bake`.
3. Add an entry to `CHAPTERS` in `src/content/chapters.ts`.
4. Add a matching entry to `SHAPE_LOOKS` in `src/content/shape-looks.ts`.

## Credits

The brain model is "human-brain" by Yash_Dandavate, licensed under [CC BY 4.0](http://creativecommons.org/licenses/by/4.0/) ([source](https://sketchfab.com/3d-models/human-brain-e073c2590bc24daaa7323f4daa5b7784)). The credit is also shown in the page footer.
