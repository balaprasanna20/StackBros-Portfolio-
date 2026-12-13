"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import Magnetic from "@/components/ui/Magnetic";
import Wordmark from "@/components/ui/Wordmark";
import { journey } from "@/lib/scroll";

const LINKS = [
  { id: "work", label: "Work", idx: 1 },
  { id: "services", label: "Services", idx: 2 },
  { id: "process", label: "How we work", idx: 3 },
  { id: "contact", label: "Contact", idx: 4 },
];

export default function Nav() {
  const [hidden, setHidden] = useState(false);
  const [active, setActive] = useState(0);
  const [open, setOpen] = useState(false);
  const [light, setLight] = useState(true); // over the cream hero

  useEffect(() => {
    let last = window.scrollY;
    let raf = 0;
    const tick = () => {
      const y = window.scrollY;
      if (Math.abs(y - last) > 6) {
        setHidden(y > last && y > 160);
        last = y;
      }
      setActive(Math.round(journey()));
      // cream menu bar whenever a beige area is under it
      const probe = 40;
      let onLight = false;
      const hero = document.getElementById("hero");
      if (hero && hero.getBoundingClientRect().bottom > probe + 40) onLight = true;
      for (const id of ["services", "contact"]) {
        const el = document.getElementById(id);
        if (!el) continue;
        const r = el.getBoundingClientRect();
        const footer = id === "contact" ? el.querySelector("footer")?.getBoundingClientRect() : null;
        const bottom = footer ? footer.top : r.bottom;
        if (r.top < probe && bottom > probe) onLight = true;
      }
      setLight(onLight);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <>
      <motion.header
        animate={{ y: hidden && !open ? -110 : 0 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        className="fixed inset-x-0 top-0 z-50 pt-4"
      >
        <div className="mx-auto max-w-7xl px-5 md:px-6">
        <nav className={`flex items-center justify-between rounded-2xl border px-4 py-3 backdrop-blur-xl transition-colors duration-500 ${light ? "border-[#031A2C]/10 bg-[#F5EBDF]/75" : "border-white/10 bg-[#031A2C]/55"}`}>
          <a href="#hero" className="flex items-center gap-3" aria-label="StackBros home">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#F5EBDF]">
              <Image src="/images/stackbros-emblem-transparent.png" alt="" width={28} height={19} />
            </span>
            <Wordmark tone={light ? "dark" : "light"} className="text-[15px] sm:text-[17px]" />
          </a>

          <div className="hidden items-center gap-1 md:flex">
            {LINKS.map((l) => (
              <a
                key={l.id}
                href={`#${l.id}`}
                className={`relative rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
                  light
                    ? "text-[#031A2C]/70 hover:text-[#031A2C]"
                    : active === l.idx
                      ? "text-white"
                      : "text-white/65 hover:text-white"
                }`}
              >
                {!light && active === l.idx && (
                  <motion.span layoutId="nav-pill" className="absolute inset-0 -z-10 rounded-full bg-white/10" />
                )}
                {l.label}
              </a>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <Magnetic>
              <a
                href="#contact"
                className={`hidden rounded-full px-5 py-2.5 text-sm font-bold transition-colors sm:inline-flex ${
                  light ? "bg-[#031A2C] text-[#F5EBDF] hover:bg-[#8A6A45]" : "bg-[#F5EBDF] text-[#031A2C] hover:bg-[#C19E7B]"
                }`}
              >
                Start a project ↗
              </a>
            </Magnetic>
            <button
              type="button"
              aria-label={open ? "Close menu" : "Open menu"}
              aria-expanded={open}
              onClick={() => setOpen((o) => !o)}
              className={`flex h-11 w-11 flex-col items-center justify-center gap-1.5 rounded-full border md:hidden ${light ? "border-[#031A2C]/20" : "border-white/15"}`}
            >
              <span className={`h-px w-5 transition-transform ${light || open ? "bg-[#031A2C]" : "bg-white"} ${open ? "translate-y-[3.5px] rotate-45" : ""}`} />
              <span className={`h-px w-5 transition-transform ${light || open ? "bg-[#031A2C]" : "bg-white"} ${open ? "-translate-y-[3.5px] -rotate-45" : ""}`} />
            </button>
          </div>
        </nav>
        </div>
      </motion.header>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ clipPath: "circle(0% at 92% 6%)" }}
            animate={{ clipPath: "circle(150% at 92% 6%)" }}
            exit={{ clipPath: "circle(0% at 92% 6%)" }}
            transition={{ duration: 0.7, ease: [0.76, 0, 0.24, 1] }}
            className="fixed inset-0 z-40 flex flex-col justify-center gap-2 bg-[#F5EBDF] px-8 text-[#031A2C] md:hidden"
          >
            {LINKS.map((l, i) => (
              <motion.a
                key={l.id}
                href={`#${l.id}`}
                onClick={() => setOpen(false)}
                initial={{ y: 40, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.25 + i * 0.07 }}
                className="font-serif-italic text-6xl"
              >
                {l.label}
              </motion.a>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
