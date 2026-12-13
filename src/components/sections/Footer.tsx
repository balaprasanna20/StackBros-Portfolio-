"use client";

import Image from "next/image";
import { site, services } from "@/lib/content";
import { scrollToTarget } from "@/components/ui/SmoothScroll";
import Wordmark from "@/components/ui/Wordmark";
import GlowWordmark from "@/components/ui/GlowWordmark";

const NAV = [
  { id: "work", label: "Work" },
  { id: "services", label: "Services" },
  { id: "process", label: "How we work" },
  { id: "contact", label: "Start a project" },
];

function InstagramIcon() {
  return (
    <svg aria-hidden viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="0.8" fill="currentColor" stroke="none" />
    </svg>
  );
}

function WhatsAppIcon() {
  return (
    <svg aria-hidden viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3.5 20.5l1.3-4.1A8.5 8.5 0 1 1 8 19.6z" />
      <path d="M9 8.8c0 3 2.3 5.9 5.6 6.4l1.2-1.4-1.9-1-1 .9a5 5 0 0 1-2.4-2.4l.9-1-1-1.9z" />
    </svg>
  );
}

const heading = "mb-5 font-mono text-[11px] font-semibold uppercase tracking-[0.22em] text-[#C19E7B]";
const link = "link-underline inline-block py-1.5 text-[15px] text-white/75 transition-colors hover:text-white";

export default function Footer() {
  const whatsapp = `https://wa.me/${site.whatsapp}?text=${encodeURIComponent("Hi StackBros, I would like to discuss a project.")}`;

  return (
    <footer className="pointer-events-auto relative mt-24 overflow-hidden rounded-t-[40px] bg-[#031A2C] md:rounded-t-[72px]">
      {/* thin gold line across the top */}
      <div aria-hidden className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#C19E7B]/70 to-transparent" />

      <div className="mx-auto max-w-7xl px-5 pt-16 md:px-10">
        <div className="grid grid-cols-2 gap-x-6 gap-y-12 md:grid-cols-12 md:gap-8">
          {/* brand */}
          <div className="col-span-2 md:col-span-5">
            <a href="#hero" className="inline-flex items-center gap-3" aria-label="StackBros home">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#F5EBDF]">
                <Image src="/images/stackbros-emblem-transparent.png" alt="" width={34} height={23} />
              </span>
              <Wordmark className="text-[26px]" tagline />
            </a>
            <p className="mt-5 max-w-sm leading-relaxed text-white/70">
              An independent software &amp; AI automation studio. Websites, custom apps and workflows built around the way your business works.
            </p>
            <div className="mt-6 flex items-center gap-3">
              <a
                href={site.instagram}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="StackBros on Instagram"
                className="flex h-11 w-11 items-center justify-center rounded-full border border-white/15 text-white/80 transition-colors hover:border-[#C19E7B] hover:bg-[#C19E7B] hover:text-[#031A2C]"
              >
                <InstagramIcon />
              </a>
              <a
                href={whatsapp}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Chat with StackBros on WhatsApp"
                className="flex h-11 w-11 items-center justify-center rounded-full border border-white/15 text-white/80 transition-colors hover:border-[#C19E7B] hover:bg-[#C19E7B] hover:text-[#031A2C]"
              >
                <WhatsAppIcon />
              </a>
            </div>
          </div>

          {/* navigate */}
          <nav aria-label="Footer" className="md:col-span-2">
            <p className={heading}>Navigate</p>
            <ul>
              {NAV.map((n) => (
                <li key={n.id}>
                  <a href={`#${n.id}`} className={link}>
                    {n.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          {/* services */}
          <div className="md:col-span-2">
            <p className={heading}>Services</p>
            <ul>
              {services.map((s) => (
                <li key={s.title}>
                  <a href="#services" className={link}>
                    {s.title}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* contact */}
          <div className="col-span-2 md:col-span-3">
            <p className={heading}>Get in touch</p>
            <ul>
              <li>
                <a href={`mailto:${site.email}`} className={link}>
                  {site.email}
                </a>
              </li>
              <li>
                <a href={site.phoneHref} className={link}>
                  {site.phone}
                </a>
              </li>
              <li>
                <a href={whatsapp} target="_blank" rel="noopener noreferrer" className={link}>
                  WhatsApp us ↗
                </a>
              </li>
              <li>
                <a href={site.instagram} target="_blank" rel="noopener noreferrer" className={link}>
                  @_stack_bros ↗
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* bottom bar */}
        <div className="mt-14 flex flex-col-reverse items-start justify-between gap-4 border-t border-white/10 py-7 text-sm text-white/55 md:flex-row md:items-center">
          <p>© {new Date().getFullYear()} StackBros Studio. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <span>Made in {site.country}</span>
            <button
              type="button"
              onClick={() => scrollToTarget(0)}
              className="group inline-flex min-h-11 items-center gap-2 font-semibold text-white/75 transition-colors hover:text-[#C19E7B]"
            >
              Back to top
              <span className="transition-transform duration-300 group-hover:-translate-y-1">↑</span>
            </button>
          </div>
        </div>
      </div>

      {/* oversized wordmark, cropped at the bottom edge, lit by a gold glow that follows the mouse */}
      <GlowWordmark />
    </footer>
  );
}
