import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, DM_Sans } from "next/font/google";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-cormorant",
  display: "swap",
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-dm-sans",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  title: "Particle — Where Form Meets Dimension",
  description:
    "An exploration of digital matter — particles that breathe, morph, and respond. Witness geometry in motion through scroll-based storytelling.",
  keywords: ["3D", "particles", "webgl", "three.js", "scroll storytelling", "digital art"],
  authors: [{ name: "Particle" }],
  openGraph: {
    title: "Particle — Where Form Meets Dimension",
    description: "An exploration of digital matter — particles that breathe, morph, and respond.",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#0d1b2a",
  colorScheme: "dark",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${cormorant.variable} ${dmSans.variable}`}>
      <body className="bg-obsidian font-sans text-cream antialiased">{children}</body>
    </html>
  );
}
