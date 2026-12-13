"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { projects } from "@/lib/content";
import { scrollState, sectionProgress } from "@/lib/scroll";
import { scrollToTarget } from "@/components/ui/SmoothScroll";
import { Eyebrow, SplitReveal } from "@/components/ui/Reveal";
import Magnetic from "@/components/ui/Magnetic";

/*
 * Selected work: the 7 projects as a stack of big cards on navy.
 * The section is pinned; as you scroll, the top card lifts, flips up and flies off the
 * top of the screen, and the next card rises into its place. The project details and a
 * big gold counter (01 → 07) change beside the stack.
 * All motion is set straight on the cards in one rAF loop (no re-renders while scrolling).
 */

const clamp01 = (t: number) => Math.min(1, Math.max(0, t));
const easeIn = (t: number) => t * t * (2.2 - 1.2 * t);
const N = projects.length;
// each card leans a little differently, like a hand-stacked pile of prints
const LEAN = [-2.2, 1.8, -1.2, 2.4, -1.8, 1.2, -0.6];

export default function Work() {
  const [active, setActive] = useState(0);
  const stack = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    let raf = 0;
    let last = -1;
    const tick = () => {
      raf = requestAnimationFrame(tick);
      // P runs 0 → N-1: card i peels off while P goes from i to i+1 (the last card stays)
      const P = sectionProgress("work") * (N - 1);
      const idx = Math.min(N - 1, Math.max(0, Math.round(P)));
      if (idx !== last) {
        last = idx;
        setActive(idx);
      }
      if (bar.current) bar.current.style.transform = `scaleX(${(P + 1) / N})`;
      const el = stack.current;
      if (!el) return;
      const reduce = scrollState.reducedMotion;
      for (let i = 0; i < N; i++) {
        const card = el.children[i] as HTMLElement;
        const peel = i < N - 1 ? easeIn(clamp01(P - i)) : 0; // 0 = resting, 1 = gone
        const d = Math.max(0, i - P); // how deep in the pile (0 = on top)
        const lean = LEAN[i % LEAN.length] * Math.min(1, d);
        let tf: string;
        if (P >= i) {
          // leaving: lift, flip up and fly off the top
          tf = reduce
            ? `translate3d(0, ${-peel * 120}vh, 0)`
            : `translate3d(${peel * 6}vw, ${-peel * 125}vh, ${peel * 200}px) rotateX(${peel * 48}deg) rotateZ(${-peel * 10}deg) scale(${1 + peel * 0.06})`;
        } else {
          // waiting in the pile: lower, smaller, leaning
          const dd = Math.min(d, 4);
          const side = i % 2 ? 1 : -1;
          tf = `translate3d(${side * dd * 1.6}%, ${dd * 5}%, ${-dd * 40}px) rotateZ(${lean * 1.6}deg) scale(${1 - dd * 0.05})`;
        }
        card.style.transform = tf;
        card.style.zIndex = String(100 - i);
        card.style.opacity = String(d > 3.6 ? clamp01(4.6 - d) : 1 - clamp01((peel - 0.75) / 0.25));
        const shade = card.firstElementChild as HTMLElement | null;
        if (shade) shade.style.opacity = String(Math.min(0.55, d * 0.16));
        card.style.pointerEvents = Math.abs(P - i) < 0.5 ? "auto" : "none";
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  const goTo = (i: number) => {
    const s = scrollState.sections.find((x) => x.id === "work");
    if (!s) return;
    scrollToTarget(s.top + (i / (N - 1)) * (s.height - scrollState.vh) + 2);
  };

  const p = projects[active];

  return (
    <section id="work" className="relative" style={{ height: `${N * 70 + 50}svh` }}>
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        {/* soft gold glow behind the stack */}
        <div
          aria-hidden
          className="pointer-events-none absolute right-[-10%] top-1/2 h-[90svh] w-[70vw] -translate-y-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(193,158,123,0.16),rgba(193,158,123,0))] max-lg:right-[-30%] max-lg:top-[30%] max-lg:w-[130vw]"
        />

        <div className="mx-auto grid h-full max-w-7xl items-center gap-x-[clamp(32px,5vw,80px)] px-5 pb-8 pt-24 md:px-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] max-lg:content-center max-lg:gap-y-[clamp(28px,6svh,56px)] max-lg:pt-20">
          {/* LEFT: details of the card on top */}
          <div className="relative max-lg:order-2">
            <Eyebrow>01 / Selected work</Eyebrow>
            <h2 className="section-title whitespace-nowrap !text-[clamp(2.2rem,4vw,3.6rem)] max-lg:hidden">
              <SplitReveal text="Selected" />{" "}
              <SplitReveal text="work." delay={0.1} className="font-serif-italic font-medium text-[#C19E7B]" />
            </h2>

            <div className="relative mt-[clamp(16px,3svh,36px)] flex items-start gap-5 max-lg:mt-3">
              {/* big gold counter */}
              <div className="relative shrink-0 overflow-hidden font-brand font-bold leading-none text-[#C19E7B] text-[clamp(3.6rem,7vw,6.4rem)] max-lg:text-[3rem]">
                <AnimatePresence mode="popLayout" initial={false}>
                  <motion.span
                    key={active}
                    className="block"
                    initial={{ y: "100%", opacity: 0 }}
                    animate={{ y: "0%", opacity: 1 }}
                    exit={{ y: "-100%", opacity: 0 }}
                    transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                  >
                    {String(active + 1).padStart(2, "0")}
                  </motion.span>
                </AnimatePresence>
              </div>
              <span className="mt-2 font-mono text-xs tracking-[0.2em] text-white/45">/ {String(N).padStart(2, "0")}</span>
            </div>

            <div className="relative mt-4 min-h-[210px] max-lg:min-h-[170px]">
              <AnimatePresence mode="wait">
                <motion.article
                  key={p.title}
                  initial={{ opacity: 0, y: 22 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -16 }}
                  transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                >
                  <div className="flex flex-wrap items-center gap-3 font-mono text-[11px] uppercase tracking-[0.18em]">
                    <span
                      className={`rounded-full px-2.5 py-1 font-bold ${
                        p.kind === "Client project" ? "bg-[#C19E7B] text-[#031A2C]" : "border border-white/30 text-white/80"
                      }`}
                    >
                      {p.kind}
                    </span>
                    <span className="text-white/55">{p.category}</span>
                  </div>
                  <h3 className="mt-3 text-[clamp(1.9rem,3.2vw,3rem)] font-extrabold leading-[1.04] tracking-tight">{p.title}</h3>
                  <p className="mt-3 max-w-[420px] text-white/75 max-sm:text-[15px]">{p.description}</p>
                  <Magnetic>
                    <a href={p.link} target="_blank" rel="noopener noreferrer" className="btn-ghost group mt-5">
                      Visit live site
                      <span className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5">↗</span>
                    </a>
                  </Magnetic>
                </motion.article>
              </AnimatePresence>
            </div>

            {/* progress + quick jump */}
            <div className="mt-6 max-w-[420px] max-lg:mt-4">
              <div className="relative h-[3px] overflow-hidden rounded-full bg-white/12">
                <span ref={bar} className="absolute inset-0 origin-left rounded-full bg-[#C19E7B]" style={{ transform: "scaleX(0.14)" }} />
              </div>
              <nav aria-label="Projects" className="mt-1 flex">
                {projects.map((pr, i) => (
                  <button
                    key={pr.title}
                    type="button"
                    onClick={() => goTo(i)}
                    aria-label={`Show ${pr.title}`}
                    aria-current={i === active}
                    className={`h-9 flex-1 font-mono text-[10px] tracking-[0.12em] transition-colors ${i === active ? "text-[#C19E7B]" : "text-white/35 hover:text-white/70"}`}
                  >
                    {String(i + 1).padStart(2, "0")}
                  </button>
                ))}
              </nav>
              <p className="mt-1 font-mono text-[11px] uppercase tracking-[0.2em] text-white/45 max-lg:hidden">Scroll to flip · click a card to visit</p>
            </div>
          </div>

          {/* RIGHT: the stack of project cards */}
          <div className="relative flex items-center justify-center max-lg:order-1" style={{ perspective: "1600px" }}>
            <div
              ref={stack}
              className="relative w-[min(100%,calc((100svh-240px)*1.5))] max-lg:w-[min(88vw,560px)] [transform-style:preserve-3d]"
              style={{ aspectRatio: "1369 / 872" }}
            >
              {projects.map((pr, i) => (
                <a
                  key={pr.title}
                  href={pr.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  tabIndex={i === active ? 0 : -1}
                  aria-label={`${pr.title} — visit live site`}
                  className="group absolute inset-0 block origin-bottom rounded-[clamp(14px,1.6vw,22px)] bg-[#F5EBDF] p-[clamp(6px,0.7vw,10px)] shadow-[0_40px_80px_-30px_rgba(0,0,0,0.7),0_8px_20px_-10px_rgba(0,0,0,0.5)] will-change-transform"
                >
                  {/* darkens cards lower in the pile */}
                  <span aria-hidden className="pointer-events-none absolute inset-0 z-10 rounded-[inherit] bg-[#031A2C] opacity-0" />
                  <span className="relative block h-full w-full overflow-hidden rounded-[clamp(9px,1.1vw,15px)]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={pr.image}
                      alt={`${pr.title} website`}
                      loading={i < 2 ? "eager" : "lazy"}
                      draggable={false}
                      className="h-full w-full object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                    />
                    <span className="absolute left-3 top-3 rounded-full bg-[#F5EBDF]/95 px-2.5 py-1 font-mono text-[10px] font-semibold tracking-[0.14em] text-[#031A2C] md:left-4 md:top-4 md:text-[11px]">
                      {String(i + 1).padStart(2, "0")} · {pr.title}
                    </span>
                    <span className="absolute bottom-3 right-3 flex items-center gap-1.5 rounded-full bg-[#031A2C]/90 px-3 py-1.5 text-[11px] font-semibold text-[#F5EBDF] opacity-0 transition-opacity duration-300 group-hover:opacity-100 md:bottom-4 md:right-4">
                      Visit live site <span className="text-[#C19E7B]">↗</span>
                    </span>
                  </span>
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
