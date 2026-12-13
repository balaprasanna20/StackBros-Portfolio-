"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import { measureSections, scrollState } from "@/lib/scroll";

let lenis: Lenis | null = null;

/** Scroll to a section (or a pixel offset) with the smooth scroller when it's running. */
export function scrollToTarget(target: string | number) {
  const el = typeof target === "string" ? document.getElementById(target) : null;
  if (lenis) {
    lenis.scrollTo(el ?? (target as number), { duration: 1.6 });
  } else if (el) {
    el.scrollIntoView({ behavior: scrollState.reducedMotion ? "auto" : "smooth" });
  } else if (typeof target === "number") {
    window.scrollTo({ top: target, behavior: scrollState.reducedMotion ? "auto" : "smooth" });
  }
}

export default function SmoothScroll() {
  useEffect(() => {
    scrollState.reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    measureSections();

    if (!scrollState.reducedMotion) {
      lenis = new Lenis({ lerp: 0.085, wheelMultiplier: 0.9, smoothWheel: true });
    }

    let raf = 0;
    const loop = (time: number) => {
      lenis?.raf(time);
      scrollState.y = window.scrollY;
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    const onPointer = (e: PointerEvent) => {
      scrollState.pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      scrollState.pointer.y = -((e.clientY / window.innerHeight) * 2 - 1);
    };
    const ro = new ResizeObserver(() => measureSections());
    ro.observe(document.body);
    window.addEventListener("resize", measureSections);
    window.addEventListener("pointermove", onPointer, { passive: true });

    // anchor links (#work etc.) go through the smooth scroller
    const onClick = (e: MouseEvent) => {
      const a = (e.target as HTMLElement).closest("a[href^='#']") as HTMLAnchorElement | null;
      if (!a) return;
      const id = a.getAttribute("href")!.slice(1);
      if (!id || !document.getElementById(id)) return;
      e.preventDefault();
      scrollToTarget(id);
    };
    document.addEventListener("click", onClick);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener("resize", measureSections);
      window.removeEventListener("pointermove", onPointer);
      document.removeEventListener("click", onClick);
      lenis?.destroy();
      lenis = null;
    };
  }, []);

  return null;
}
