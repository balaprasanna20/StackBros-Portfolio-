/*
 * SEO for StackBros: one place for the site URL, titles, descriptions and keywords.
 * Set NEXT_PUBLIC_SITE_URL on your host to your real domain (e.g. https://www.yourdomain.com)
 * so canonical links, the sitemap and social previews point to it.
 */
import { services, site } from "./content";

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://stackbros.work").replace(/\/$/, "");

export const SEO = {
  name: "StackBros",
  // ~60 characters: primary keywords first, brand last
  title: "Website Development & AI Automation Studio in India | StackBros",
  // ~155 characters, written for people (shown under the title in Google)
  description:
    "StackBros builds fast websites, custom software and AI automation for growing businesses in India. UI/UX design and digital marketing included. Let's build your idea.",
  ogTitle: "StackBros — Big ideas. Built to click.",
  ogDescription:
    "Websites, custom software and AI automation, designed and built around the way your business works.",
};

/* Primary keywords: the main searches this site should rank for */
export const PRIMARY_KEYWORDS = [
  "website development company in India",
  "AI automation services",
  "custom software development",
];

/* Secondary keywords: closely related services and phrasings */
export const SECONDARY_KEYWORDS = [
  "web design agency India",
  "UI/UX design services",
  "digital marketing services",
  "web app development",
  "business website design",
  "AI chatbot development",
  "workflow automation for business",
  "dashboard and portal development",
];

/* LSI / semantic keywords: words Google expects to see around the topic */
export const LSI_KEYWORDS = [
  "responsive website design",
  "landing page design",
  "SEO-friendly website",
  "Next.js and React development",
  "small business website",
  "startup website",
  "e-commerce website development",
  "CRM integration",
  "business process automation",
  "internal tools",
  "wireframes and prototypes",
  "social media marketing",
  "freelance web developers India",
  "website redesign",
];

export const ALL_KEYWORDS = [...PRIMARY_KEYWORDS, ...SECONDARY_KEYWORDS, ...LSI_KEYWORDS];

/* Structured data (JSON-LD) so Google understands who you are and what you offer */
export function jsonLd() {
  const org = {
    "@type": "ProfessionalService",
    "@id": `${SITE_URL}/#organization`,
    name: "StackBros",
    alternateName: "StackBros Studio",
    url: SITE_URL,
    logo: `${SITE_URL}/images/stackbros-icon-512.png`,
    image: `${SITE_URL}/images/og-preview.png`,
    slogan: "We build your ideas",
    description: SEO.description,
    email: site.email,
    telephone: site.phone.replace(/\s/g, ""),
    address: { "@type": "PostalAddress", addressCountry: "IN" },
    areaServed: { "@type": "Country", name: "India" },
    sameAs: [site.instagram],
    knowsAbout: ALL_KEYWORDS.slice(0, 12),
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: "Services",
      itemListElement: services.map((s) => ({
        "@type": "Offer",
        itemOffered: { "@type": "Service", name: s.title, description: s.desc },
      })),
    },
    contactPoint: {
      "@type": "ContactPoint",
      contactType: "sales",
      email: site.email,
      telephone: site.phone.replace(/\s/g, ""),
      availableLanguage: ["English"],
    },
  };
  const website = {
    "@type": "WebSite",
    "@id": `${SITE_URL}/#website`,
    url: SITE_URL,
    name: "StackBros",
    publisher: { "@id": `${SITE_URL}/#organization` },
    inLanguage: "en-IN",
  };
  return { "@context": "https://schema.org", "@graph": [org, website] };
}
