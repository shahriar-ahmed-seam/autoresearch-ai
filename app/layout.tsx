import type { Metadata, Viewport } from "next";
import { Inter, Sora } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap"
});

const sora = Sora({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap"
});

const siteUrl = "https://autoresearch-ai.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "AutoResearch AI — From Question to Cited Report, Automatically",
    template: "%s · AutoResearch AI"
  },
  description:
    "Five specialized AI agents plan, search, vet, write, and cite — turning any research question into a comprehensive, citation-backed report with live progress streamed to your browser.",
  keywords: [
    "AI research assistant",
    "multi-agent",
    "research reports",
    "citations",
    "Gemini",
    "Semantic Scholar",
    "SaaS",
    "AutoResearch"
  ],
  authors: [{ name: "AutoResearch AI" }],
  openGraph: {
    title: "AutoResearch AI — From Question to Cited Report, Automatically",
    description:
      "A five-agent pipeline that plans, researches, vets sources, writes, and cites — with live progress over SSE.",
    url: siteUrl,
    siteName: "AutoResearch AI",
    type: "website"
  },
  twitter: {
    card: "summary_large_image",
    title: "AutoResearch AI — From Question to Cited Report, Automatically",
    description:
      "Five AI agents turn a research question into a comprehensive, citation-backed report."
  }
};

export const viewport: Viewport = {
  themeColor: "#04070a"
};

export default function RootLayout({
  children
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${inter.variable} ${sora.variable}`}>
      <body className="font-sans antialiased">
        <div className="noise" aria-hidden />
        {children}
      </body>
    </html>
  );
}
