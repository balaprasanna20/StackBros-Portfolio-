"use client";

import { useEffect, useState } from "react";
import { services } from "@/lib/content";
import { Eyebrow, FadeUp, SplitReveal } from "@/components/ui/Reveal";
import { scrollToTarget } from "@/components/ui/SmoothScroll";

/*
 * Services: an editorial index, like the contents page of a magazine.
 *   01   Website development  ··········  Business sites · Landing pages · Web apps   ↗
 * Thin navy rules between rows. On hover (or tap on touch screens) a row slides slightly
 * right, a cream fill sweeps across it, the title turns gold italic and a one-line
 * description opens underneath. Typography only, no pictures.
 */

export default function Services() {
  const [open, setOpen] = useState(-1);
  const [touch, setTouch] = useState(false);

  useEffect(() => {
    const t = window.matchMedia("(hover: none)").matches;
    setTouch(t);
    if (t) setOpen(0); // phones: first row starts open, tap to switch
  }, []);

  return (
    <section id="services" className="theme-light relative py-[clamp(90px,14svh,150px)] text-[#031A2C]">
      {/* beige panel with rounded edges */}
      <div aria-hidden className="absolute inset-0 -z-20 rounded-[40px] bg-[#F5EBDF] md:rounded-[72px]" />

      <div className="mx-auto w-full max-w-7xl px-5 md:px-6">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <Eyebrow tone="light">02 / What we do</Eyebrow>
            <h2 className="section-title">
              <SplitReveal text="Five ways" /> <br />
              <SplitReveal text="we help." delay={0.15} className="font-serif-italic font-medium text-[#8A6A45]" />
            </h2>
          </div>
          <FadeUp delay={0.2}>
            <p className="max-w-sm text-[#031A2C]/70 lg:text-right">
              Pick one, or combine them. Every project is designed, built and looked after by the same small team.
            </p>
          </FadeUp>
        </div>

        <ol className="mt-[clamp(40px,7svh,72px)] border-t border-[#031A2C]/80" onPointerLeave={() => !touch && setOpen(-1)}>
          {services.map((s, i) => {
            const on = open === i;
            return (
              <li key={s.title} className="relative border-b border-[#031A2C]/15">
                <FadeUp delay={0.06 * i}>
                  <div
                    role="button"
                    tabIndex={0}
                    onPointerEnter={(e) => e.pointerType === "mouse" && setOpen(i)}
                    onFocus={() => setOpen(i)}
                    onClick={() => (touch ? setOpen(i) : scrollToTarget("contact"))}
                    onKeyDown={(e) => e.key === "Enter" && scrollToTarget("contact")}
                    aria-expanded={on}
                    className="group relative block cursor-pointer overflow-hidden outline-none focus-visible:ring-2 focus-visible:ring-[#C19E7B]"
                  >
                    {/* cream fill that sweeps across */}
                    <span
                      aria-hidden
                      className="absolute inset-0 origin-left bg-[#FBF6EF] transition-transform duration-[650ms] ease-[cubic-bezier(.22,1,.36,1)]"
                      style={{ transform: on ? "scaleX(1)" : "scaleX(0)" }}
                    />

                    <span
                      className="relative block py-[clamp(20px,3.2svh,34px)] pl-1 pr-4 md:pr-[calc(0.75rem+1.4vw)] transition-transform duration-500 ease-[cubic-bezier(.22,1,.36,1)] md:px-3"
                      style={{ transform: on ? "translateX(clamp(8px,1.4vw,22px))" : "translateX(0)" }}
                    >
                      <span className="flex items-baseline gap-[clamp(14px,2.4vw,40px)]">
                        <span className="w-8 shrink-0 font-mono text-xs font-semibold tracking-[0.18em] text-[#8A6A45] md:w-12 md:text-sm">{s.num}</span>

                        <span
                          className={`shrink-0 text-[clamp(1.6rem,3.6vw,3.3rem)] leading-[1.05] tracking-[-0.025em] transition-colors duration-300 max-md:shrink ${
                            on ? "font-serif-italic font-medium text-[#8A6A45]" : "font-extrabold text-[#031A2C]"
                          }`}
                        >
                          {s.title}
                        </span>

                        {/* dotted leader, like a contents page */}
                        <span aria-hidden className="mb-[0.55em] hidden min-w-[40px] flex-1 border-b border-dotted border-[#031A2C]/35 lg:block" />

                        <span className="hidden shrink-0 text-sm text-[#031A2C]/65 lg:block">{s.tags.join(" · ")}</span>

                        <span
                          aria-hidden
                          className={`ml-auto flex h-10 w-10 shrink-0 items-center justify-center self-center rounded-full border text-lg transition-all duration-300 lg:ml-0 ${
                            on ? "rotate-45 border-[#031A2C] bg-[#031A2C] text-[#F5EBDF]" : "border-[#031A2C]/25 text-[#031A2C]"
                          }`}
                        >
                          ↗
                        </span>
                      </span>

                      {/* one-line description opens underneath */}
                      <span
                        className="grid transition-[grid-template-rows,opacity] duration-500 ease-[cubic-bezier(.22,1,.36,1)]"
                        style={{ gridTemplateRows: on ? "1fr" : "0fr", opacity: on ? 1 : 0 }}
                      >
                        <span className="overflow-hidden">
                          <span className="block pl-[calc(2rem+clamp(14px,2.4vw,40px))] pt-3 md:pl-[calc(3rem+clamp(14px,2.4vw,40px))]">
                            <span className="block max-w-xl text-[15px] leading-relaxed text-[#031A2C]/75 md:text-base">{s.desc}</span>
                            <span className="mt-2 block text-[13px] text-[#031A2C]/55 lg:hidden">{s.tags.join(" · ")}</span>
                            <a
                              href="#contact"
                              tabIndex={on ? 0 : -1}
                              onClick={(e) => e.stopPropagation()}
                              className="mt-3 inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#031A2C] underline decoration-[#C19E7B] decoration-2 underline-offset-4 hover:text-[#8A6A45]"
                            >
                              Start a project <span className="text-[#8A6A45]">→</span>
                            </a>
                          </span>
                        </span>
                      </span>
                    </span>
                  </div>
                </FadeUp>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
