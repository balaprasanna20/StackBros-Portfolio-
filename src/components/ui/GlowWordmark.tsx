"use client";

import { useEffect, useRef } from "react";
import { scrollState } from "@/lib/scroll";

/*
 * The big STACKBROS watermark at the foot of the page, with a soft gold glow that follows
 * the mouse across the letters, like a torch over engraved metal. When the mouse isn't
 * over the footer (and on phones), the glow drifts slowly across by itself.
 * The glow is a gold radial gradient clipped to the letters, plus a blurred copy as a halo,
 * both positioned with CSS variables set from one rAF loop.
 */
export default function GlowWordmark() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const footer = el.closest("footer") ?? el;
    const target = { x: 0.5, y: 0.5, active: false };
    const pos = { x: 0.2, y: 0.55 };
    let lastMove = 0;

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const r = el.getBoundingClientRect();
      target.x = (e.clientX - r.left) / r.width;
      target.y = (e.clientY - r.top) / r.height;
      target.active = true;
      lastMove = performance.now();
    };
    const onLeave = () => (target.active = false);
    footer.addEventListener("pointermove", onMove as EventListener);
    footer.addEventListener("pointerleave", onLeave);

    let raf = 0;
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      const r = el.getBoundingClientRect();
      if (r.bottom < 0 || r.top > window.innerHeight) return; // off screen: do nothing
      const idle = !target.active || now - lastMove > 2500;
      let tx = target.x;
      let ty = target.y;
      if (idle) {
        // slow drift across the word and back
        const t = scrollState.reducedMotion ? 0 : now / 1000;
        tx = 0.5 + Math.sin(t * 0.35) * 0.45;
        ty = 0.55 + Math.sin(t * 0.7) * 0.15;
      }
      const k = idle ? 0.04 : 0.14;
      pos.x += (tx - pos.x) * k;
      pos.y += (ty - pos.y) * k;
      el.style.setProperty("--gx", `${(pos.x * 100).toFixed(2)}%`);
      el.style.setProperty("--gy", `${(pos.y * 100).toFixed(2)}%`);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      footer.removeEventListener("pointermove", onMove as EventListener);
      footer.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  const text = "font-brand whitespace-nowrap text-center text-[13vw] leading-[0.78] md:text-[11.5vw]";
  const light = {
    backgroundImage:
      "radial-gradient(circle at var(--gx) var(--gy), #F3DDBB 0%, #D6B48A 5%, #C19E7B 11%, rgba(193,158,123,0.35) 19%, rgba(193,158,123,0) 29%)",
    WebkitBackgroundClip: "text",
    backgroundClip: "text",
    color: "transparent",
  } as React.CSSProperties;

  return (
    <div
      ref={ref}
      aria-hidden
      className="pointer-events-none relative select-none"
      style={{ "--gx": "20%", "--gy": "55%" } as React.CSSProperties}
    >
      {/* engraved base */}
      <p className={`${text} text-white/[0.05]`}>STACKBROS</p>
      {/* soft halo behind the lit letters */}
      <p className={`${text} absolute inset-0 opacity-55 blur-[16px]`} style={light}>
        STACKBROS
      </p>
      {/* the lit letters */}
      <p className={`${text} absolute inset-0`} style={light}>
        STACKBROS
      </p>
    </div>
  );
}
