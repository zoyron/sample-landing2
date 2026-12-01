import { Container } from "./ui/container";

const LINK_STYLE = "underline-offset-4 hover:underline";
const EXTERNAL = { target: "_blank", rel: "noopener noreferrer" } as const;

export function SiteFooter() {
  return (
    <footer className="relative z-10 border-t border-cream/5 py-10">
      <Container className="space-y-2 text-xs text-cream-muted">
        <p>© {new Date().getFullYear()} Particle</p>
        <p>
          Brain model:{" "}
          <a
            href="https://sketchfab.com/3d-models/human-brain-e073c2590bc24daaa7323f4daa5b7784"
            className={LINK_STYLE}
            {...EXTERNAL}
          >
            “human-brain”
          </a>{" "}
          by{" "}
          <a href="https://sketchfab.com/Yash_Dandavate" className={LINK_STYLE} {...EXTERNAL}>
            Yash_Dandavate
          </a>
          , licensed under{" "}
          <a href="http://creativecommons.org/licenses/by/4.0/" className={LINK_STYLE} {...EXTERNAL}>
            CC BY 4.0
          </a>
        </p>
      </Container>
    </footer>
  );
}
