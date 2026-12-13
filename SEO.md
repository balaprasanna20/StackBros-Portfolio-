# StackBros SEO

All SEO settings live in `src/lib/seo.ts` (titles, description, keywords, structured data).

## Before going live
Set your real domain on your host as an environment variable:

    NEXT_PUBLIC_SITE_URL=https://www.your-domain.com

This updates the canonical link, Open Graph URLs, `robots.txt` and `sitemap.xml`.
Then submit `https://www.your-domain.com/sitemap.xml` in Google Search Console.

## Meta
- **Title (≈60 chars):** Website Development & AI Automation Studio in India | StackBros
- **Description (≈155 chars):** StackBros builds fast websites, custom software and AI automation for growing businesses in India. UI/UX design and digital marketing included. Let's build your idea.
- **Social title:** StackBros — Big ideas. Built to click.
- **Social description:** Websites, custom software and AI automation, designed and built around the way your business works.
- **Social image:** `public/images/og-preview.png` (1200 × 630)

## Keywords
**Primary:** website development company in India · AI automation services · custom software development

**Secondary:** web design agency India · UI/UX design services · digital marketing services · web app development · business website design · AI chatbot development · workflow automation for business · dashboard and portal development

**LSI / semantic:** responsive website design · landing page design · SEO-friendly website · Next.js and React development · small business website · startup website · e-commerce website development · CRM integration · business process automation · internal tools · wireframes and prototypes · social media marketing · freelance web developers India · website redesign

## What's included in the code
- `<title>`, meta description, keywords, author/publisher, canonical link
- robots + googlebot directives (index, follow, large image previews)
- Open Graph and Twitter card tags (title, description, image, locale en_IN)
- JSON-LD structured data: ProfessionalService (services, email, phone, Instagram, India) + WebSite
- `robots.txt` (blocks `/api/`) and `sitemap.xml`
- One `<h1>` with a screen-reader/search line describing the studio; `<h2>` per section; alt text on project images
- `lang="en-IN"`
