import type { Metadata, Viewport } from "next";
import { DM_Sans, Figtree, Geist, Geist_Mono, IBM_Plex_Sans, Inter, JetBrains_Mono, Lora, Manrope, Newsreader, Plus_Jakarta_Sans, Space_Grotesk } from "next/font/google";
import "allo-font";
import { DESCRIPTION, SITE_URL, TITLE } from "@/lib/site";
import { THEME_SCRIPT } from "@/lib/theme";
import "./globals.css";

// Allo is the page's own type. Inter and Plus Jakarta dress the 2024 slop, Geist the
// 2026 default, and Geist Mono the redline tags.
const geist = Geist({ variable: "--font-geist", subsets: ["latin"] });
const mono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });
const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });
const jakarta = Plus_Jakarta_Sans({ variable: "--font-jakarta", subsets: ["latin"] });
// The studio's serif choice.
const newsreader = Newsreader({ variable: "--font-newsreader", subsets: ["latin"] });
// The rest of the studio's type picks. Not preloaded: only the studio uses them, on demand.
const dmSans = DM_Sans({ variable: "--font-dm-sans", subsets: ["latin"], preload: false, display: "swap" });
const manrope = Manrope({ variable: "--font-manrope", subsets: ["latin"], preload: false, display: "swap" });
const spaceGrotesk = Space_Grotesk({ variable: "--font-space-grotesk", subsets: ["latin"], preload: false, display: "swap" });
const plex = IBM_Plex_Sans({ variable: "--font-plex", weight: ["400", "500", "600", "700"], subsets: ["latin"], preload: false, display: "swap" });
const figtree = Figtree({ variable: "--font-figtree", subsets: ["latin"], preload: false, display: "swap" });
const jetbrains = JetBrains_Mono({ variable: "--font-jetbrains", subsets: ["latin"], preload: false, display: "swap" });
const lora = Lora({ variable: "--font-lora", subsets: ["latin"], preload: false, display: "swap" });
const studioFonts = [dmSans, manrope, spaceGrotesk, plex, figtree, jetbrains, lora].map((f) => f.variable).join(" ");

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: TITLE, template: "%s · taste" },
  description: DESCRIPTION,
  applicationName: "taste",
  authors: [{ name: "Keshav", url: "https://kshv.me" }],
  creator: "Keshav",
  alternates: { canonical: "/" },
  openGraph: { type: "website", url: "/", siteName: "taste", title: TITLE, description: DESCRIPTION, locale: "en_US" },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION },
  robots: { index: true, follow: true },
};

// Edge to edge under the notch, the keyboard resizes the layout on Android, and the
// browser chrome matches the page in both schemes. Zoom stays enabled.
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  interactiveWidget: "resizes-content",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#0e0f11" },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${geist.variable} ${mono.variable} ${inter.variable} ${jakarta.variable} ${newsreader.variable} ${studioFonts} antialiased`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body className="min-h-dvh">{children}</body>
    </html>
  );
}
