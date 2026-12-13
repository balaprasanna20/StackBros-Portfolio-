import type { Metadata, Viewport } from "next";
import "@fontsource-variable/manrope";
import "@fontsource/cormorant-garamond/500-italic.css";
import "@fontsource/cormorant-garamond/600-italic.css";
import "@fontsource/jetbrains-mono/500.css";
import "@fontsource/jetbrains-mono/600.css";
import "@fontsource/syncopate/400.css";
import "@fontsource/syncopate/700.css";
import "./globals.css";
import { ALL_KEYWORDS, SEO, SITE_URL, jsonLd } from "@/lib/seo";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: SEO.title, template: "%s | StackBros" },
  description: SEO.description,
  keywords: ALL_KEYWORDS,
  applicationName: "StackBros",
  authors: [{ name: "StackBros", url: SITE_URL }],
  creator: "StackBros",
  publisher: "StackBros",
  category: "technology",
  alternates: { canonical: "/" },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 },
  },
  icons: { icon: "/images/stackbros-icon-512.png", apple: "/images/stackbros-icon-512.png" },
  openGraph: {
    title: SEO.ogTitle,
    description: SEO.ogDescription,
    url: SITE_URL,
    siteName: "StackBros",
    locale: "en_IN",
    images: [{ url: "/images/og-preview.png", width: 1200, height: 630, alt: "StackBros — Big ideas. Built to click." }],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: SEO.ogTitle,
    description: SEO.ogDescription,
    images: ["/images/og-preview.png"],
  },
  formatDetection: { telephone: false, email: false, address: false },
};

export const viewport: Viewport = { themeColor: "#031A2C" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN">
      <body>
        {/* structured data: who StackBros is and what it offers */}
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd()) }} />
        {children}
      </body>
    </html>
  );
}
