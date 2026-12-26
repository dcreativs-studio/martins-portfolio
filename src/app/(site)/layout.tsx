import type { Metadata, Viewport } from "next";
import { Instrument_Sans } from "next/font/google";
import { Footer } from "@/components/site/footer";
import { Header } from "@/components/site/header";
import { JsonLd } from "@/components/site/json-ld";
import { ReelsProvider } from "@/components/site/reels";
import { getNav, getProjects, getSettings, toCard } from "@/lib/content";
import { siteUrl } from "@/lib/site";
import "../globals.css";

const instrument = Instrument_Sans({
  subsets: ["latin"],
  axes: ["wdth"],
  variable: "--font-instrument",
});

export const viewport: Viewport = { themeColor: "#ffffff" };

export async function generateMetadata(): Promise<Metadata> {
  const { brand, name, role, seoDescription, previewMode } = await getSettings();
  return {
    metadataBase: new URL(siteUrl),
    title: { default: `${brand} | ${name}, ${role}`, template: `%s | ${brand}` },
    description: seoDescription,
    // "./" resolves to the address of whichever page is being shared.
    openGraph: { type: "website", siteName: brand, locale: "en_US", url: "./" },
    twitter: { card: "summary_large_image" },
    ...(previewMode ? { robots: { index: false, follow: false } } : {}),
  };
}

export default async function Layout({ children }: { children: React.ReactNode }) {
  const [settings, nav, projects] = await Promise.all([getSettings(), getNav(), getProjects()]);
  // Linked players (YouTube and similar) capture swipes, so only hosted files join the viewer.
  const reels = projects.filter((p) => p.orientation === "vertical" && p.video?.kind === "file").map(toCard);
  const website = {
    "@type": "WebSite",
    "@id": `${siteUrl}/#website`,
    name: settings.brand,
    url: siteUrl,
    description: settings.seoDescription,
    publisher: { "@id": `${siteUrl}/#person` },
  };
  const person = {
    "@type": "Person",
    "@id": `${siteUrl}/#person`,
    name: settings.name,
    brand: { "@type": "Brand", name: settings.brand },
    jobTitle: settings.role,
    description: settings.seoDescription,
    url: siteUrl,
    ...(settings.portrait ? { image: `${siteUrl}${settings.portrait}` } : {}),
    sameAs: settings.socials.map((s) => s.url),
  };

  return (
    <html lang="en" className={instrument.variable} data-scroll-behavior="smooth">
      <body className="flex min-h-dvh flex-col">
        <a
          href="#main"
          className="sr-only z-50 bg-gold p-3 text-midnight focus:not-sr-only focus:fixed focus:top-2 focus:left-2"
        >
          Skip to content
        </a>
        {settings.previewMode && (
          <p className="bg-gold px-5 py-2 text-center text-sm text-midnight">
            Preview mode: sample content is showing.
          </p>
        )}
        <Header brand={settings.brand} nav={nav} />
        <main id="main" className="flex-1">
          <ReelsProvider projects={reels}>{children}</ReelsProvider>
        </main>
        <Footer />
        <JsonLd data={{ "@graph": [website, person] }} />
      </body>
    </html>
  );
}
