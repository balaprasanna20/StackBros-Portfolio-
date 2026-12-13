"use client";

import { useEffect, useRef, useState } from "react";
import { process as steps } from "@/lib/content";
import { scrollState, sectionProgress } from "@/lib/scroll";
import Magnetic from "@/components/ui/Magnetic";

/*
 * How we work: a 3D tunnel fly-through.
 * The section is pinned. Scrolling flies the camera forward through a navy tunnel of thin
 * gold rings (each with a soft gradient arc). Four "gate" panels float in the tunnel, one
 * per step; the camera eases to a stop in front of each so it can be read, then glides
 * through it to the next. At the end the tunnel opens into warm light with the call to action.
 * Built with CSS 3D (perspective + translateZ), moved by one rAF loop, no re-renders.
 */

const N = steps.length;
const GAP = 2400; // distance between gates
const RING_GAP = 300; // distance between rings
const RINGS = Math.ceil(((N + 1) * GAP) / RING_GAP);
const READ = 170; // camera stops this far in front of a gate
const END = (N + 1) * GAP;

const clamp01 = (t: number) => Math.min(1, Math.max(0, t));
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

// camera keyframes: [scroll progress, camera depth]. Each gate gets a short "hold" to read it.
const KEYS: [number, number][] = (() => {
  const k: [number, number][] = [[0, 0]];
  const start = 0.07;
  const span = 0.2;
  for (let i = 0; i < N; i++) {
    const z = (i + 1) * GAP - READ;
    k.push([start + i * span, z], [start + i * span + 0.09, z + 60]);
  }
  k.push([1, END]);
  return k;
})();

function cameraAt(p: number) {
  for (let i = 0; i < KEYS.length - 1; i++) {
    const [p0, z0] = KEYS[i];
    const [p1, z1] = KEYS[i + 1];
    if (p <= p1) return z0 + (z1 - z0) * ease(clamp01((p - p0) / (p1 - p0)));
  }
  return END;
}

export default function Process() {
  const world = useRef<HTMLDivElement>(null);
  const light = useRef<HTMLDivElement>(null);
  const finale = useRef<HTMLDivElement>(null);
  const intro = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(-1);

  useEffect(() => {
    let raf = 0;
    let last = -2;
    let cam = 0;
    const tick = () => {
      raf = requestAnimationFrame(tick);
      const w = world.current;
      if (!w) return;
      const p = sectionProgress("process");
      const target = cameraAt(p);
      cam += (target - cam) * (scrollState.reducedMotion ? 1 : 0.12); // smooth glide
      w.style.transform = `translate3d(0,0,${cam}px)`;

      // rings: fade in from the distance, fade out just before passing the camera
      const rings = w.querySelectorAll<HTMLElement>("[data-ring]");
      rings.forEach((r, i) => {
        const rel = -(i + 1) * RING_GAP + cam; // depth relative to the camera
        const o = clamp01((rel + 6500) / 3500) * clamp01((700 - rel) / 500);
        r.style.opacity = o.toFixed(3);
        r.style.visibility = o < 0.01 ? "hidden" : "visible";
      });

      // gates: readable when the camera holds in front, then fade as we pass through
      let now = -1;
      w.querySelectorAll<HTMLElement>("[data-gate]").forEach((g, i) => {
        const rel = -(i + 1) * GAP + cam;
        const o = clamp01((rel + 3800) / 2400) * clamp01((260 - rel) / 380);
        g.style.opacity = o.toFixed(3);
        g.style.visibility = o < 0.01 ? "hidden" : "visible";
        if (rel > -900 && rel < 200) now = i;
      });
      if (now !== last) {
        last = now;
        setActive(now);
      }

      // the far end of the tunnel glows brighter as we approach, then opens into light
      const near = clamp01(cam / END);
      if (light.current) light.current.style.opacity = (0.35 + near * 0.65).toFixed(3);
      const out = clamp01((p - 0.9) / 0.08);
      if (finale.current) {
        finale.current.style.opacity = out.toFixed(3);
        finale.current.style.pointerEvents = out > 0.6 ? "auto" : "none";
      }
      if (intro.current) intro.current.style.opacity = (1 - clamp01((p - 0.02) / 0.05)).toFixed(3);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <section id="process" className="relative" style={{ height: "520svh" }}>
      <div className="sticky top-0 h-[100svh] overflow-hidden" style={{ perspective: "900px", perspectiveOrigin: "50% 50%" }}>
        {/* deep navy gradient, lighter toward the centre of the tunnel */}
        <div aria-hidden className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,#0E3352_0%,#06223A_38%,#031A2C_75%)]" />
        {/* warm light at the end of the tunnel */}
        <div
          ref={light}
          aria-hidden
          className="absolute left-1/2 top-1/2 h-[70vmin] w-[70vmin] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(245,235,223,0.55),rgba(214,185,148,0.25)_40%,rgba(193,158,123,0)_100%)] opacity-40 blur-[10px]"
        />

        {/* the 3D world */}
        <div ref={world} className="absolute left-1/2 top-1/2 h-0 w-0 [transform-style:preserve-3d]">
          {Array.from({ length: RINGS }).map((_, i) => {
            const bright = i % 4 === 3;
            return (
              <div
                key={i}
                data-ring
                aria-hidden
                className="absolute rounded-full"
                style={{
                  width: "118vmax",
                  height: "118vmax",
                  left: "-59vmax",
                  top: "-59vmax",
                  transform: `translateZ(${-(i + 1) * RING_GAP}px) rotate(${i * 23}deg)`,
                  background: `conic-gradient(from 0deg, rgba(193,158,123,0) 0deg, rgba(214,185,148,${bright ? 0.95 : 0.55}) 70deg, rgba(193,158,123,${bright ? 0.35 : 0.18}) 160deg, rgba(193,158,123,0) 230deg, rgba(193,158,123,${bright ? 0.25 : 0.1}) 300deg, rgba(193,158,123,0) 360deg)`,
                  WebkitMask: `radial-gradient(farthest-side, transparent calc(100% - ${bright ? 3 : 2}px), #000 calc(100% - ${bright ? 3 : 2}px))`,
                  mask: `radial-gradient(farthest-side, transparent calc(100% - ${bright ? 3 : 2}px), #000 calc(100% - ${bright ? 3 : 2}px))`,
                  opacity: 0,
                }}
              />
            );
          })}

          {steps.map((s, i) => (
            <div
              key={s.num}
              data-gate
              className="absolute"
              style={{ transform: `translateZ(${-(i + 1) * GAP}px)`, opacity: 0 }}
            >
              <article className="relative w-[min(86vw,600px)] -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-[28px] border border-[#C19E7B]/35 bg-[linear-gradient(155deg,rgba(14,51,82,0.92)_0%,rgba(3,26,44,0.92)_60%,rgba(3,26,44,0.96)_100%)] p-[clamp(22px,3vw,40px)] shadow-[0_40px_100px_-30px_rgba(0,0,0,0.8),inset_0_1px_0_rgba(255,255,255,0.08)]">
                {/* gold sheen along the top edge */}
                <span aria-hidden className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#D6B994] to-transparent" />
                <span aria-hidden className="pointer-events-none absolute -right-20 -top-24 h-64 w-64 rounded-full bg-[radial-gradient(closest-side,rgba(193,158,123,0.22),transparent)]" />

                <div className="relative flex items-start justify-between gap-6">
                  <span className="font-brand bg-gradient-to-b from-[#E8D2AE] via-[#C19E7B] to-[#8A6A45] bg-clip-text text-[clamp(3.4rem,7vw,5.6rem)] font-bold leading-[0.85] text-transparent">
                    {s.num}
                  </span>
                  <span className="mt-2 font-mono text-[11px] uppercase tracking-[0.22em] text-white/45">
                    Step {s.num} / {String(N).padStart(2, "0")}
                  </span>
                </div>
                <h3 className="relative mt-6 text-[clamp(1.8rem,3vw,2.6rem)] font-extrabold tracking-[-0.025em] text-white">{s.title}</h3>
                <p className="font-serif-italic relative mt-1 text-[clamp(1.1rem,1.6vw,1.35rem)] text-[#C19E7B]">{s.line}</p>
                <p className="relative mt-5 max-w-[460px] border-t border-white/10 pt-5 leading-relaxed text-white/75">{s.desc}</p>
                <p className="relative mt-5 flex flex-wrap items-baseline gap-x-3 gap-y-1">
                  <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.22em] text-[#C19E7B]">Deliverable</span>
                  <span className="font-semibold text-white">{s.gets}</span>
                </p>
              </article>
            </div>
          ))}
        </div>

        {/* intro title, shown at the mouth of the tunnel */}
        <div ref={intro} className="pointer-events-none absolute inset-x-0 top-[clamp(96px,16svh,150px)] text-center">
          <p className="eyebrow justify-center text-[#C19E7B]">03 / How we work</p>
          <h2 className="mt-3 text-[clamp(2.2rem,4.4vw,4rem)] font-extrabold leading-[1.02] tracking-[-0.03em] text-white">
            A clear process. <span className="font-serif-italic font-medium text-[#C19E7B]">No surprises.</span>
          </h2>
          <p className="mt-4 font-mono text-[11px] uppercase tracking-[0.24em] text-white/45">Scroll to travel through it ↓</p>
        </div>

        {/* step rail */}
        <div className="pointer-events-none absolute bottom-[clamp(22px,4svh,40px)] left-1/2 flex -translate-x-1/2 items-center gap-[clamp(10px,2vw,28px)]">
          {steps.map((s, i) => (
            <span
              key={s.num}
              className={`flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.18em] transition-colors duration-500 ${
                i === active ? "text-[#C19E7B]" : i < active ? "text-white/55" : "text-white/25"
              }`}
            >
              <span className={`h-1.5 w-1.5 rotate-45 transition-colors duration-500 ${i <= active ? "bg-[#C19E7B]" : "bg-white/20"}`} />
              <span className="max-sm:hidden">{s.title}</span>
              <span className="sm:hidden">{s.num}</span>
            </span>
          ))}
        </div>

        {/* the tunnel opens into light */}
        <div
          ref={finale}
          className="absolute inset-0 flex flex-col items-center justify-center bg-[radial-gradient(ellipse_at_center,rgba(245,235,223,0.97)_0%,rgba(232,214,190,0.94)_45%,rgba(193,158,123,0.55)_100%)] px-6 text-center opacity-0"
        >
          <p className="eyebrow text-[#8A6A45]">That&apos;s the whole journey</p>
          <p className="mt-4 text-[clamp(2.2rem,5vw,4.4rem)] font-extrabold leading-[1.02] tracking-[-0.03em] text-[#031A2C]">
            Ready <span className="font-serif-italic font-medium text-[#8A6A45]">when you are.</span>
          </p>
          <Magnetic>
            <a href="#contact" className="btn-navy group mt-8">
              <span className="relative z-10">Start a project</span>
              <span className="relative z-10 transition-transform duration-300 group-hover:translate-x-0.5">→</span>
            </a>
          </Magnetic>
        </div>
      </div>
    </section>
  );
}
