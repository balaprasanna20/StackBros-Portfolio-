"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import Magnetic from "@/components/ui/Magnetic";
import { EASE } from "@/components/ui/Reveal";
import { projects } from "@/lib/content";
import { scrollState, sectionProgress } from "@/lib/scroll";

/*
 * Hero: "Big ideas. Built to click." on the left; on the right a slanted laptop (screen
 * and keyboard) and a phone playing a slideshow of our 7 real projects; a moving strip of
 * what we build along the bottom.
 * The hero is pinned while you scroll: the headline lifts away, the keyboard fades,
 * and the laptop glides to the centre and grows until its screen fills the whole
 * window. The screen then settles into navy, which flows straight into "Selected work".
 * Everything is plain HTML/CSS moved by one rAF loop (no re-renders while scrolling).
 */

const clamp01 = (t: number) => Math.min(1, Math.max(0, t));
const smooth = (t: number) => t * t * (3 - 2 * t);
const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const SLIDE_MS = 3200;
const MARQUEE = ["Websites", "Custom apps", "AI automation", "Dashboards", "Workflows", "E-commerce", "Landing pages", "Web apps"];

function useLaptopZoom(
  sticky: React.RefObject<HTMLDivElement | null>,
  laptop: React.RefObject<HTMLDivElement | null>,
  screen: React.RefObject<HTMLDivElement | null>,
  words: React.RefObject<HTMLDivElement | null>,
  base: React.RefObject<HTMLDivElement | null>,
  dim: React.RefObject<HTMLDivElement | null>,
  caption: React.RefObject<HTMLDivElement | null>,
  tilt: React.RefObject<HTMLDivElement | null>,
  lid: React.RefObject<HTMLDivElement | null>,
  phone: React.RefObject<HTMLDivElement | null>,
  strip: React.RefObject<HTMLDivElement | null>,
  cards: React.RefObject<HTMLDivElement | null>,
  ringDeco: React.RefObject<HTMLDivElement | null>,
) {
  useEffect(() => {
    // where the screen sits inside the pinned frame when nothing is transformed
    const m = { cx: 0, cy: 0, w: 1, h: 1, ox: 0, oy: 0 };
    const measure = () => {
      const st = sticky.current;
      const lp = laptop.current;
      const sc = screen.current;
      if (!st || !lp || !sc) return;
      // measure the laptop flat and face-on (how it looks once the zoom takes over)
      const saved = [lp, tilt.current, lid.current].map((n) => n?.style.transform ?? "");
      [lp, tilt.current, lid.current].forEach((n) => n && (n.style.transform = "none"));
      const sr = st.getBoundingClientRect();
      const lr = lp.getBoundingClientRect();
      const r = sc.getBoundingClientRect();
      [lp, tilt.current, lid.current].forEach((n, i) => n && (n.style.transform = saved[i]));
      m.cx = r.left - sr.left + r.width / 2;
      m.cy = r.top - sr.top + r.height / 2;
      m.w = r.width;
      m.h = r.height;
      // zoom around the centre of the screen
      m.ox = r.left - lr.left + r.width / 2;
      m.oy = r.top - lr.top + r.height / 2;
      lp.style.transformOrigin = `${m.ox}px ${m.oy}px`;
    };
    measure();
    const ro = new ResizeObserver(measure);
    if (sticky.current) ro.observe(sticky.current);
    window.addEventListener("resize", measure);
    document.fonts?.ready.then(measure);
    const late = window.setTimeout(measure, 1600);

    let raf = 0;
    const tick = () => {
      raf = requestAnimationFrame(tick);
      const st = sticky.current;
      const lp = laptop.current;
      if (!st || !lp) return;
      const vw = st.clientWidth;
      const vh = st.clientHeight;
      const p = sectionProgress("hero");

      // 1. the words scroll up and away like the page, while the laptop comes toward you
      const away = smooth(clamp01(p / 0.36));
      if (words.current) {
        words.current.style.opacity = String(1 - smooth(clamp01((p - 0.1) / 0.26)));
        words.current.style.transform = `translate3d(0, ${-vh * 0.45 * away}px, 0)`;
        words.current.style.pointerEvents = away > 0.4 ? "none" : "";
      }
      if (phone.current) {
        const out = smooth(clamp01(p / 0.22));
        phone.current.style.opacity = String(1 - out);
        phone.current.style.translate = `${out * 60}% ${out * 30}%`;
      }
      if (strip.current) {
        const out = smooth(clamp01((p - 0.04) / 0.3));
        strip.current.style.opacity = String(1 - out);
        strip.current.style.transform = `translate3d(0, ${-vh * 0.3 * out}px, 0)`;
      }
      if (caption.current) caption.current.style.opacity = String(1 - smooth(clamp01(p / 0.16)));
      // 2. the slanted laptop turns to face you and the keyboard folds away
      const flat = smooth(clamp01(p / 0.18));
      const reduce = scrollState.reducedMotion;
      const px = reduce ? 0 : scrollState.pointer.x;
      const py = reduce ? 0 : scrollState.pointer.y;
      if (tilt.current)
        tilt.current.style.transform = `rotateX(${(-24 + py * 3) * (1 - flat)}deg) rotateY(${(-18 + px * 5) * (1 - flat)}deg)`;
      if (lid.current) lid.current.style.transform = `rotateX(${10 * (1 - flat)}deg)`;
      if (base.current) base.current.style.opacity = String(1 - smooth(clamp01((p - 0.04) / 0.2)));

      // 3. the 7 project screens slide out of the laptop one after another and fan into a ring
      //    (the same ring you meet in "Selected work"); the laptop fades back behind them
      const out = smooth(clamp01((p - 0.2) / 0.4));
      lp.style.transform = `translate3d(0, ${out * 40}px, 0) scale(${1 - out * 0.12})`;
      lp.style.opacity = String(1 - out);
      if (dim.current) dim.current.style.opacity = String(smooth(clamp01((p - 0.12) / 0.4)) * 0.85);

      const deck = cards.current;
      if (deck) {
        const portrait = vw / vh < 0.95;
        const ringX = vw * 0.5; // centred on the page
        const ringY = vh * (portrait ? 0.56 : 0.54);
        const cardW = portrait ? Math.min(vw * 0.3, 200) : Math.min(vw * 0.19, 300);
        const R = portrait ? Math.min(vw * 0.31, 210) : Math.min(vw * 0.27, 420);
        const tiltY = portrait ? 0.8 : 0.46; // how much of the ring's top we see
        const t = performance.now() / 1000;
        const spin = p * 2.4 + (reduce ? 0 : t * 0.08);
        const leave = 0; // the ring stays and scrolls up with the hero as "Selected work" arrives
        const n = deck.children.length;
        for (let i = 0; i < n; i++) {
          const el = deck.children[i] as HTMLElement;
          const k = easeInOut(clamp01((p - 0.1 - i * 0.04) / 0.32));
          const a = (i / n) * Math.PI * 2 + spin;
          const depth = Math.cos(a); // 1 = front, -1 = back
          const rx = ringX + Math.sin(a) * R;
          const ry = ringY + depth * R * tiltY;
          const rs = 0.55 + (depth + 1) * 0.25; // nearer cards are bigger
          // from the laptop screen (flat) to its place on the ring
          const x = m.cx + (rx - m.cx) * k;
          const y = m.cy + (ry - m.cy) * k;
          const s0 = m.w / cardW;
          const sc = s0 + (rs - s0) * k;
          const rot = -Math.sin(a) * 38 * k;
          el.style.width = `${cardW}px`;
          el.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%) perspective(1100px) rotateY(${rot}deg) scale(${sc})`;
          el.style.opacity = String(clamp01(k * 4) * (0.35 + (depth + 1) * 0.325) * (1 - leave));
          el.style.zIndex = String(Math.round(100 + depth * 50));
          el.style.pointerEvents = k > 0.95 && depth > 0.3 && leave < 0.2 ? "auto" : "none";
        }
        // gold floor ring and label appear once the screens have fanned out
        const formed = smooth(clamp01((p - 0.34) / 0.25));
        if (ringDeco.current) {
          const fl = ringDeco.current.children[0] as HTMLElement;
          const lb = ringDeco.current.children[1] as HTMLElement;
          const fw = R * 2 + cardW * 0.9;
          fl.style.width = `${fw}px`;
          fl.style.height = `${fw * tiltY * 0.9}px`;
          fl.style.transform = `translate3d(${ringX}px, ${ringY + cardW * 0.42}px, 0) translate(-50%, -50%) scale(${0.85 + formed * 0.15})`;
          fl.style.opacity = String(formed);
          lb.style.transform = `translate3d(${ringX}px, ${ringY - R * tiltY - cardW * 0.62}px, 0) translate(-50%, -100%)`;
          lb.style.opacity = String(formed);
          // frosted-glass stage behind the ring
          const disc = ringDeco.current.children[2] as HTMLElement;
          const dd = R * 2 + cardW * 0.45;
          disc.style.width = `${dd}px`;
          disc.style.height = `${dd}px`;
          disc.style.transform = `translate3d(${ringX}px, ${ringY - cardW * 0.05}px, 0) translate(-50%, -50%) scale(${0.8 + formed * 0.2})`;
          disc.style.opacity = String(formed);
          // the SB emblem floats in the centre and turns slowly, with a soft gold glow
          const logo = ringDeco.current.children[3] as HTMLElement;
          const lw = portrait ? cardW * 0.8 : cardW * 0.72;
          const bob = reduce ? 0 : Math.sin(t * 1.4) * 7;
          const turn = reduce ? 0 : Math.sin(t * 0.7) * 28;
          logo.style.width = `${lw}px`;
          logo.style.transform = `translate3d(${ringX}px, ${ringY - cardW * 0.12 + bob}px, 0) translate(-50%, -50%) perspective(900px) rotateY(${turn}deg) scale(${0.6 + formed * 0.4})`;
          logo.style.opacity = String(formed);
        }
      }
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(late);
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [sticky, laptop, screen, words, base, dim, caption, tilt, lid, phone, strip, cards, ringDeco]);
}

export default function Hero() {
  const sticky = useRef<HTMLDivElement>(null);
  const laptop = useRef<HTMLDivElement>(null);
  const screen = useRef<HTMLDivElement>(null);
  const words = useRef<HTMLDivElement>(null);
  const base = useRef<HTMLDivElement>(null);
  const dim = useRef<HTMLDivElement>(null);
  const caption = useRef<HTMLDivElement>(null);
  const tilt = useRef<HTMLDivElement>(null);
  const lid = useRef<HTMLDivElement>(null);
  const phone = useRef<HTMLDivElement>(null);
  const strip = useRef<HTMLDivElement>(null);
  const cards = useRef<HTMLDivElement>(null);
  const ringDeco = useRef<HTMLDivElement>(null);
  useLaptopZoom(sticky, laptop, screen, words, base, dim, caption, tilt, lid, phone, strip, cards, ringDeco);

  // slideshow of the 7 projects
  const [slide, setSlide] = useState(0);
  useEffect(() => {
    if (scrollState.reducedMotion) return;
    const id = window.setInterval(() => setSlide((i) => (i + 1) % projects.length), SLIDE_MS);
    return () => window.clearInterval(id);
  }, []);
  const current = projects[slide];

  return (
    <section id="hero" className="relative h-[210svh] rounded-b-[40px] bg-[#F5EBDF] md:rounded-b-[72px]">
      {/* faint dot grid, like paper */}
      <div
        aria-hidden
        className="absolute inset-0 overflow-hidden rounded-b-[inherit] opacity-[0.35]"
        style={{ backgroundImage: "radial-gradient(rgba(3,26,44,0.10) 1px, transparent 1px)", backgroundSize: "26px 26px" }}
      />

      <div ref={sticky} className="sticky top-0 h-[100svh] min-h-[600px] overflow-hidden">
        <div className="mx-auto grid h-full max-w-7xl items-center gap-x-[clamp(32px,5vw,80px)] px-5 pb-[clamp(72px,11svh,104px)] pt-24 md:px-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] max-lg:content-center max-lg:gap-y-6 max-lg:pt-20">
          {/* LEFT: tagline and about StackBros */}
          <div ref={words} className="relative z-10 will-change-transform max-lg:order-1 max-lg:text-center">
            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3, duration: 0.8, ease: EASE }}
              className="eyebrow mb-5 flex items-center gap-2.5 text-[#8A6A45] max-lg:justify-center"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-[#C19E7B]" />
              Independent software &amp; AI studio
            </motion.p>
            <motion.h1
              initial={{ opacity: 0, y: 22 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.45, duration: 0.9, ease: EASE }}
              className="text-[clamp(2.6rem,5.2vw,5rem)] font-extrabold leading-[0.98] tracking-[-0.035em] text-[#031A2C]"
            >
              Big ideas.
              <span className="font-serif-italic block text-[1.1em] font-medium text-[#8A6A45]">Built to click.</span>
              {/* for search engines and screen readers: what StackBros is */}
              <span className="sr-only"> StackBros, website development, AI automation and custom software studio in India</span>
            </motion.h1>
            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6, duration: 0.8, ease: EASE }}
              className="mt-6 max-w-[440px] text-[clamp(15px,1.15vw,18px)] leading-relaxed text-[#031A2C]/75 max-lg:mx-auto"
            >
              Websites, custom apps and AI automation — thoughtfully designed and built around the way your business
              works.
            </motion.p>


            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.85, duration: 0.8, ease: EASE }}
              className="mt-8 flex flex-wrap items-center gap-3 max-lg:justify-center max-sm:mt-6"
            >
              <Magnetic>
                <a href="#contact" className="btn-navy group">
                  <span className="relative z-10">Let&apos;s build your idea</span>
                  <span className="relative z-10 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5">↗</span>
                </a>
              </Magnetic>
              <Magnetic>
                <a href="#work" className="btn-ghost-navy group">
                  Explore work
                  <span className="transition-transform duration-300 group-hover:translate-x-0.5">→</span>
                </a>
              </Magnetic>
            </motion.div>
          </div>
          {/* RIGHT: a slanted laptop (screen + keyboard) playing our projects */}
          <div className="relative flex flex-col items-center max-lg:order-2">
            {/* fades in only (no movement), so the zoom can measure the screen's real position */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.4, duration: 1.1, ease: EASE }}
              className="w-[min(74%,calc((100svh-320px)*1.02))] max-lg:w-[min(60vw,400px)] max-sm:mb-[14vw] lg:-translate-x-[4%]"
            >
              <div ref={laptop} className="relative">
                {/* phone standing beside the laptop */}
                <div
                  ref={phone}
                  aria-hidden
                  className="absolute -right-[13%] bottom-[-22%] z-10 w-[24%] rotate-[4deg] rounded-[clamp(12px,1.6vw,22px)] bg-[linear-gradient(160deg,#1A2B3D,#0A1724)] p-[1.6%] shadow-[0_30px_50px_-20px_rgba(3,26,44,0.55),inset_0_0_0_1px_rgba(255,255,255,0.08)] max-sm:hidden"
                  style={{ aspectRatio: "9 / 19" }}
                >
                  <div className="relative h-full w-full overflow-hidden rounded-[clamp(9px,1.2vw,17px)] bg-[#031A2C]">
                    {projects.map((p, i) => (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        key={p.title}
                        src={p.image}
                        alt=""
                        draggable={false}
                        className="absolute inset-0 h-full w-full object-cover transition-opacity duration-[1100ms] ease-out"
                        style={{ opacity: i === slide ? 1 : 0, objectPosition: "28% 30%" }}
                      />
                    ))}
                    <span className="absolute left-1/2 top-[2.5%] h-[2.6%] w-[30%] -translate-x-1/2 rounded-full bg-[#0A1724]" />
                    <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(120deg,rgba(255,255,255,0.14)_0%,rgba(255,255,255,0)_40%)]" />
                  </div>
                </div>
                <div style={{ perspective: "2400px", perspectiveOrigin: "50% 20%" }}>
                  <div ref={tilt} className="relative [transform-style:preserve-3d]">
                    {/* lid, hinged at its bottom edge */}
                    <div
                      ref={lid}
                      className="relative origin-bottom rounded-[clamp(10px,1.3vw,18px)] bg-[linear-gradient(160deg,#1A2B3D,#0A1724)] p-[1.6%] pb-[2.4%] shadow-[0_30px_60px_-30px_rgba(3,26,44,0.5),inset_0_0_0_1px_rgba(255,255,255,0.07)] [backface-visibility:hidden]"
                    >
                      <span aria-hidden className="mx-auto mb-[0.9%] block h-[5px] w-[5px] rounded-full bg-[#2B3D52]" />
                      <div ref={screen} className="relative overflow-hidden rounded-[4px] bg-[#031A2C]" style={{ aspectRatio: "1369 / 872" }}>
                        {projects.map((p, i) => (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            key={p.title}
                            src={p.image}
                            alt={i === slide ? `${p.title} — built by StackBros` : ""}
                            aria-hidden={i !== slide}
                            draggable={false}
                            className="absolute inset-0 h-full w-full object-cover object-top transition-[opacity,transform] duration-[1100ms] ease-out"
                            style={{ opacity: i === slide ? 1 : 0, transform: i === slide ? "scale(1)" : "scale(1.04)" }}
                          />
                        ))}
                        {/* soft glass reflection */}
                        <div aria-hidden className="pointer-events-none absolute inset-0 bg-[linear-gradient(115deg,rgba(255,255,255,0.10)_0%,rgba(255,255,255,0)_38%)]" />
                        {/* settles into navy at the end of the zoom */}
                        <div ref={dim} aria-hidden className="absolute inset-0 bg-[#031A2C] opacity-0" />
                      </div>
                    </div>

                    {/* keyboard deck, folded flat toward you from the hinge */}
                    <div
                      ref={base}
                      aria-hidden
                      className="absolute left-[-3%] top-full w-[106%] origin-top [transform-style:preserve-3d]"
                      style={{ transform: "rotateX(90deg)" }}
                    >
                      <div className="relative rounded-b-[clamp(12px,1.6vw,22px)] rounded-t-[4px] bg-[linear-gradient(180deg,#1C3046_0%,#14273B_100%)] px-[5%] pb-[4%] pt-[4.5%] shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]" style={{ aspectRatio: "1.78" }}>
                        {/* keys */}
                        <div className="grid h-[58%] grid-cols-[repeat(14,minmax(0,1fr))] grid-rows-5 gap-[0.55%]">
                          {Array.from({ length: 64 }).map((_, k) => {
                            const wide = k === 13 || k === 14 || k === 27 || k === 28 || k === 40 || k === 41 || k === 52 || k === 53;
                            const space = k === 59;
                            return (
                              <span
                                key={k}
                                className={`rounded-[3px] bg-[#0A1724] shadow-[inset_0_-1px_0_rgba(255,255,255,0.05)] ${wide ? "col-span-2" : ""} ${space ? "col-span-6" : ""}`}
                              />
                            );
                          })}
                        </div>
                        {/* trackpad */}
                        <div className="mx-auto mt-[4%] h-[28%] w-[38%] rounded-[6px] bg-[#1F3650] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.05)]" />
                        {/* front edge */}
                        <div
                          className="absolute inset-x-[1%] bottom-0 h-[10px] origin-bottom rounded-b-[8px] bg-[#0A1724]"
                          style={{ transform: "rotateX(-90deg)" }}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* which project is on screen */}
            <div ref={caption} className="mt-[clamp(120px,23svh,215px)] flex w-full items-center justify-end gap-3 pr-[4%] max-lg:mt-[clamp(70px,14vw,120px)] max-lg:justify-center max-sm:hidden">
              <span className="flex gap-1" aria-hidden>
                {projects.map((p, i) => (
                  <span
                    key={p.title}
                    className={`h-[3px] rounded-full transition-all duration-500 ${i === slide ? "w-5 bg-[#C19E7B]" : "w-1.5 bg-[#031A2C]/20"}`}
                  />
                ))}
              </span>
              <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-[#031A2C]/50">Now showing</span>
              <a
                href={current.link}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-center gap-1.5 text-sm font-semibold text-[#031A2C] hover:text-[#8A6A45]"
              >
                {current.title}
                <span className="text-[#8A6A45] transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5">↗</span>
              </a>
            </div>
          </div>

        </div>

        {/* around the ring: gold floor, label, frosted glass stage and the SB emblem */}
        <div ref={ringDeco} aria-hidden className="pointer-events-none absolute inset-0">
          <div className="absolute left-0 top-0 z-[2] rounded-[50%] border border-[#C19E7B]/60 bg-[radial-gradient(closest-side,rgba(193,158,123,0.16),rgba(193,158,123,0))] opacity-0" />
          <div className="absolute left-0 top-0 z-[200] whitespace-nowrap text-center opacity-0">
            <p className="eyebrow text-[#8A6A45]">Our work · {projects.length} live projects</p>
            <p className="mt-2 text-[clamp(1.4rem,2.2vw,2rem)] font-extrabold tracking-[-0.02em] text-[#031A2C]">
              Ideas we&apos;ve <span className="font-serif-italic font-medium text-[#8A6A45]">built.</span>
            </p>
          </div>
          {/* frosted glass stage */}
          <div className="absolute left-0 top-0 z-[1] rounded-full border border-[#C19E7B]/50 bg-[radial-gradient(circle_at_35%_30%,rgba(255,255,255,0.55),rgba(251,246,239,0.28)_45%,rgba(193,158,123,0.12)_100%)] opacity-0 shadow-[inset_0_1px_0_rgba(255,255,255,0.7),inset_0_-30px_60px_-30px_rgba(193,158,123,0.35),0_40px_80px_-40px_rgba(3,26,44,0.35)] backdrop-blur-[14px]" />
          {/* SB emblem */}
          <div className="absolute left-0 top-0 z-[100] opacity-0 will-change-transform">
            <span className="absolute inset-[-35%] rounded-full bg-[radial-gradient(closest-side,rgba(193,158,123,0.45),rgba(193,158,123,0))]" />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/stackbros-emblem-transparent.png"
              alt=""
              draggable={false}
              className="relative w-full drop-shadow-[0_16px_24px_rgba(3,26,44,0.35)]"
            />
          </div>
        </div>

        {/* the 7 project screens that fly out of the laptop into a ring */}
        <div ref={cards} className="pointer-events-none absolute inset-0">
          {projects.map((p, i) => (
            <a
              key={p.title}
              href={p.link}
              target="_blank"
              rel="noopener noreferrer"
              tabIndex={-1}
              aria-label={`${p.title} — visit live site`}
              className="group absolute left-0 top-0 block rounded-[12px] bg-[#0B2A44] p-[5px] opacity-0 shadow-[0_30px_60px_-24px_rgba(3,26,44,0.55)] will-change-transform"
              style={{ width: 300 }}
            >
              <span className="relative block overflow-hidden rounded-[8px]" style={{ aspectRatio: "1369 / 872" }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={p.image} alt="" className="h-full w-full object-cover object-top" draggable={false} />
                <span className="absolute left-2 top-2 rounded-full bg-[#F5EBDF]/90 px-2 py-[2px] font-mono text-[10px] font-semibold tracking-[0.12em] text-[#031A2C]">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className="absolute inset-x-0 bottom-0 flex translate-y-full items-center justify-between bg-[#031A2C]/90 px-3 py-1.5 text-[11px] font-semibold text-[#F5EBDF] transition-transform duration-300 group-hover:translate-y-0">
                  {p.title}
                  <span className="text-[#C19E7B]">↗</span>
                </span>
              </span>
            </a>
          ))}
        </div>

        {/* moving strip of what we build */}
        <div
          ref={strip}
          aria-hidden
          className="pointer-events-none absolute inset-x-0 bottom-0 z-20 overflow-hidden border-t border-[#031A2C]/10 bg-[#F5EBDF]/80 py-[clamp(12px,2svh,20px)] backdrop-blur-sm"
        >
          <div className="marquee flex w-max items-center">
            {[0, 1].map((k) => (
              <div key={k} className="flex shrink-0 items-center">
                {MARQUEE.map((t, i) => (
                  <span key={t} className="flex items-center">
                    <span
                      className={`whitespace-nowrap px-[clamp(18px,2.4vw,34px)] text-[clamp(17px,1.7vw,26px)] text-[#031A2C] ${i % 2 ? "font-serif-italic font-medium text-[#8A6A45]" : "font-semibold tracking-[-0.01em]"}`}
                    >
                      {t}
                    </span>
                    <span className="text-[clamp(12px,1.1vw,16px)] text-[#C19E7B]">✦</span>
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
