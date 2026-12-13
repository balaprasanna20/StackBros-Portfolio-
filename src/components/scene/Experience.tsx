"use client";

import { Suspense, useEffect, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { Preload, useTexture } from "@react-three/drei";
import World, { TEXTURES } from "./World";
import { scrollState } from "@/lib/scroll";

TEXTURES.forEach((t) => useTexture.preload(t));

function hasWebGL() {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

export default function Experience() {
  const [ready, setReady] = useState<null | { ok: boolean; lowPower: boolean; source: HTMLElement }>(null);

  useEffect(() => {
    // add ?hq to the address to force full quality (handy for testing)
    const forceHQ = new URLSearchParams(window.location.search).has("hq");
    const lowPower =
      !forceHQ &&
      (window.matchMedia("(max-width: 768px)").matches ||
      window.matchMedia("(pointer: coarse)").matches ||
      (navigator.hardwareConcurrency ?? 8) <= 4);
    const ok = hasWebGL();
    if (!ok) scrollState.noWebGL = true;
    setReady({ ok, lowPower, source: document.getElementById("sb-root") ?? document.body });
  }, []);

  if (!ready) return null;
  if (!ready.ok) {
    return (
      <div
        aria-hidden
        className="fixed inset-0 -z-10"
        style={{ background: "radial-gradient(ellipse at 70% 40%, #0B2A44 0%, #031A2C 60%)", zIndex: -30 }}
      />
    );
  }

  return (
    <div aria-hidden className="fixed inset-0 -z-10">
      <Canvas
        eventSource={ready.source}
        eventPrefix="client"
        dpr={ready.lowPower ? [1, 1.25] : [1, 1.75]}
        camera={{ position: [0, 0, 9], fov: 40, near: 0.1, far: 140 }}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      >
        <Suspense fallback={null}>
          <World lowPower={ready.lowPower} />
          <Preload all />
        </Suspense>
      </Canvas>
    </div>
  );
}
