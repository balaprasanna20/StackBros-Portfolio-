"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";
import { RoundedBox, useTexture } from "@react-three/drei";
import { brass, brassBright, enamel, glow, makeGlass, palette } from "./materials";
import { bus, scrollState } from "@/lib/scroll";

/*
 * "What we build": three small 3D scenes that each do their job.
 *   0 Websites & apps  – a phone whose screen builds a real page block by block
 *   1 AI & automation  – mail and forms flow into a gold AI core and come out sorted, with a check mark
 *   2 Custom software  – a dashboard tile: bars rise and the numbers count up
 * The scene for the hovered service (the first by default) swings to the front and plays;
 * the other two wait behind it, smaller.
 */

const ease = (t: number) => t * t * (3 - 2 * t);
const clamp01 = (t: number) => Math.min(1, Math.max(0, t));

function useLayout() {
  const { size } = useThree();
  const aspect = size.width / size.height;
  const portrait = aspect < 0.95;
  return { portrait, side: portrait ? 0 : Math.min(3.2, 1.2 + aspect * 1.1) };
}

/* ------------------------------ 0: phone builds a page ------------------------------ */

function PhoneBuild({ playing }: { playing: React.RefObject<number> }) {
  const shot = useTexture("/images/project-smhrnexus.webp");
  const tex = useMemo(() => {
    const t = shot.clone();
    t.colorSpace = THREE.SRGBColorSpace;
    // top-left of the screenshot (the site's hero) fills the phone's image block
    t.repeat.set(0.42, 0.55);
    t.offset.set(0.04, 0.45);
    t.needsUpdate = true;
    return t;
  }, [shot]);
  const mats = useMemo(
    () => ({
      body: new THREE.MeshStandardMaterial({ color: "#0B2A44", metalness: 0.8, roughness: 0.38 }),
      screen: new THREE.MeshBasicMaterial({ color: "#021424" }),
      img: new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }),
      card: new THREE.MeshStandardMaterial({ color: "#12385A", roughness: 0.5 }),
    }),
    [tex]
  );
  const blocks = useRef<(THREE.Object3D | null)[]>([]);
  const clock = useRef(0);

  // [x, y, w, h] on a 0.8 x 1.68 screen
  const layout: { k: string; x: number; y: number; w: number; h: number; m: THREE.Material; z?: number }[] = [
    { k: "nav", x: 0, y: 0.72, w: 0.7, h: 0.08, m: enamel },
    { k: "img", x: 0, y: 0.38, w: 0.7, h: 0.52, m: mats.img },
    { k: "t1", x: -0.08, y: 0.03, w: 0.54, h: 0.06, m: enamel },
    { k: "t2", x: -0.15, y: -0.07, w: 0.4, h: 0.045, m: enamel },
    { k: "btn", x: -0.17, y: -0.2, w: 0.34, h: 0.1, m: brassBright, z: 0.02 },
    { k: "c1", x: -0.18, y: -0.47, w: 0.33, h: 0.32, m: mats.card },
    { k: "c2", x: 0.18, y: -0.47, w: 0.33, h: 0.32, m: mats.card },
  ];

  useFrame((_, dt) => {
    // runs while this scene is in front; otherwise holds the finished page
    if ((playing.current ?? 0) > 0.5 && !scrollState.reducedMotion) clock.current += dt;
    const loop = clock.current % 5.2;
    const out = ease(clamp01((loop - 4.6) / 0.5)); // quick clear before rebuilding
    blocks.current.forEach((b, i) => {
      if (!b) return;
      const a = (playing.current ?? 0) > 0.5 ? ease(clamp01((loop - 0.2 - i * 0.38) / 0.45)) * (1 - out) : 1;
      b.scale.set(1, Math.max(0.001, a), 1);
      b.position.z = 0.03 + (1 - a) * 0.25 + (layout[i].z ?? 0);
    });
  });

  return (
    <group rotation-y={0.25}>
      <RoundedBox args={[0.92, 1.86, 0.08]} radius={0.12} smoothness={6} material={mats.body} />
      <RoundedBox args={[0.935, 1.875, 0.05]} radius={0.12} smoothness={6} material={brass} />
      <mesh position-z={0.042} material={mats.screen}>
        <planeGeometry args={[0.82, 1.74]} />
      </mesh>
      <group position-z={0.042}>
        {layout.map((l, i) => (
          <group key={l.k} position={[l.x, l.y, 0.03]} ref={(el) => void (blocks.current[i] = el)}>
            {l.k === "btn" ? (
              <RoundedBox args={[l.w, l.h, 0.03]} radius={0.04} material={l.m} />
            ) : (
              <mesh material={l.m}>
                <planeGeometry args={[l.w, l.h]} />
              </mesh>
            )}
          </group>
        ))}
      </group>
    </group>
  );
}

/* ------------------------------ 1: AI core sorts the inbox ------------------------------ */

const ITEMS = 7;

function Envelope() {
  return (
    <group>
      <RoundedBox args={[0.34, 0.23, 0.03]} radius={0.02} material={enamel} />
      <mesh position={[-0.085, 0.045, 0.02]} rotation-z={-0.55} material={brass}>
        <boxGeometry args={[0.2, 0.018, 0.01]} />
      </mesh>
      <mesh position={[0.085, 0.045, 0.02]} rotation-z={0.55} material={brass}>
        <boxGeometry args={[0.2, 0.018, 0.01]} />
      </mesh>
    </group>
  );
}

function FormIcon() {
  return (
    <group>
      <RoundedBox args={[0.24, 0.3, 0.03]} radius={0.02} material={enamel} />
      {[0.07, 0, -0.07].map((y) => (
        <mesh key={y} position={[0, y, 0.02]} material={brass}>
          <boxGeometry args={[0.15, 0.018, 0.01]} />
        </mesh>
      ))}
    </group>
  );
}

function AICore({ playing }: { playing: React.RefObject<number> }) {
  const core = useRef<THREE.Mesh>(null);
  const shell = useMemo(() => makeGlass("#E6EEF5"), []);
  const coreMat = useMemo(
    () => new THREE.MeshStandardMaterial({ color: palette.gold, metalness: 1, roughness: 0.2, emissive: palette.wheat, emissiveIntensity: 0.4 }),
    []
  );
  const sortedA = useMemo(() => new THREE.MeshStandardMaterial({ color: palette.wheat, metalness: 0.7, roughness: 0.25 }), []);
  const sortedB = useMemo(() => new THREE.MeshStandardMaterial({ color: palette.gold, metalness: 1, roughness: 0.25 }), []);
  const items = useRef<(THREE.Group | null)[]>([]);
  const check = useRef<THREE.Group>(null);
  const clock = useRef(0);
  const lastArrive = useRef(-10);
  const startY = useMemo(() => Array.from({ length: ITEMS }, (_, i) => ((i * 0.61) % 1) * 1.1 - 0.55), []);
  const tmp = useMemo(() => new THREE.Vector3(), []);

  useFrame((_, dt) => {
    const on = (playing.current ?? 0) > 0.5 && !scrollState.reducedMotion;
    clock.current += dt * (on ? 1 : 0.25);
    const t = clock.current;
    if (core.current) {
      core.current.rotation.y += dt * (on ? 1.2 : 0.3);
      core.current.rotation.x += dt * 0.4;
    }
    let arrived = false;
    items.current.forEach((g, i) => {
      if (!g) return;
      const u = (t * 0.22 + i / ITEMS) % 1;
      const lane = i % 2 ? 0.38 : -0.38;
      if (u < 0.45) {
        const k = ease(u / 0.45);
        tmp.set(THREE.MathUtils.lerp(-1.25, 0, k), THREE.MathUtils.lerp(startY[i], 0, k), 0.1);
        g.scale.setScalar(THREE.MathUtils.lerp(1, 0.2, k));
        g.children[0].visible = true;
        g.children[1].visible = false;
      } else if (u < 0.55) {
        tmp.set(0, 0, 0); // inside the core
        g.scale.setScalar(0.001);
      } else {
        const k = ease((u - 0.55) / 0.45);
        tmp.set(THREE.MathUtils.lerp(0, 1.15, k), THREE.MathUtils.lerp(0, lane, k), 0.1);
        g.scale.setScalar(THREE.MathUtils.lerp(0.2, 0.75, k) * (u > 0.96 ? (1 - u) / 0.04 : 1));
        g.children[0].visible = false;
        g.children[1].visible = true;
        if (u > 0.94) arrived = true;
      }
      g.position.copy(tmp);
      g.rotation.z = u < 0.45 ? Math.sin(t * 2 + i) * 0.25 : 0;
    });
    if (arrived) lastArrive.current = t;
    coreMat.emissiveIntensity = 0.4 + (on ? 0.5 + Math.sin(t * 6) * 0.25 : 0);
    if (check.current) {
      const pulse = Math.max(0, 1 - (t - lastArrive.current) * 3);
      check.current.scale.setScalar(0.8 + pulse * 0.35);
    }
  });

  return (
    <group>
      <mesh material={shell}>
        <sphereGeometry args={[0.5, 48, 48]} />
      </mesh>
      <mesh ref={core} material={coreMat}>
        <icosahedronGeometry args={[0.26, 1]} />
      </mesh>
      <mesh rotation-x={Math.PI / 2.4} material={brass}>
        <torusGeometry args={[0.66, 0.012, 8, 96]} />
      </mesh>
      {/* sorted lanes */}
      {[-0.38, 0.38].map((y) => (
        <mesh key={y} position={[0.85, y, 0]} material={brass}>
          <boxGeometry args={[0.7, 0.01, 0.01]} />
        </mesh>
      ))}
      {Array.from({ length: ITEMS }).map((_, i) => (
        <group key={i} ref={(el) => void (items.current[i] = el)}>
          <group>{i % 2 ? <Envelope /> : <FormIcon />}</group>
          <RoundedBox args={[0.24, 0.24, 0.05]} radius={0.05} material={i % 2 ? sortedA : sortedB} />
        </group>
      ))}
      {/* check mark */}
      <group ref={check} position={[1.45, 0, 0.1]}>
        <mesh position={[-0.07, -0.04, 0]} rotation-z={0.8} material={glow}>
          <boxGeometry args={[0.16, 0.045, 0.04]} />
        </mesh>
        <mesh position={[0.06, 0.04, 0]} rotation-z={-0.9} material={glow}>
          <boxGeometry args={[0.3, 0.045, 0.04]} />
        </mesh>
      </group>
    </group>
  );
}

/* ------------------------------ 2: dashboard tile ------------------------------ */

/** A small label drawn on a canvas, so numbers can count up without a 3D font. */
function useKpiTexture() {
  return useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 160;
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    const draw = (label: string, value: string) => {
      const g = c.getContext("2d")!;
      g.clearRect(0, 0, c.width, c.height);
      g.fillStyle = "rgba(245, 235, 223,0.65)";
      g.font = "600 34px 'Manrope Variable', Manrope, system-ui, sans-serif";
      g.fillText(label, 8, 44);
      g.fillStyle = "#C19E7B";
      g.font = "800 84px 'Manrope Variable', Manrope, system-ui, sans-serif";
      g.fillText(value, 6, 140);
      tex.needsUpdate = true;
    };
    return { tex, draw };
  }, []);
}

const BARS = [0.35, 0.55, 0.45, 0.75, 0.62, 0.92];

function Dashboard({ playing }: { playing: React.RefObject<number> }) {
  const bars = useRef<(THREE.Mesh | null)[]>([]);
  const kpi1 = useKpiTexture();
  const kpi2 = useKpiTexture();
  const panel = useMemo(() => new THREE.MeshStandardMaterial({ color: "#072238", metalness: 0.5, roughness: 0.4 }), []);
  const barMat = useMemo(
    () => BARS.map((_, i) => new THREE.MeshStandardMaterial({ color: i === BARS.length - 1 ? palette.wheat : palette.gold, metalness: 0.9, roughness: 0.25 })),
    []
  );
  const clock = useRef(0);
  const shown = useRef("");

  useFrame((_, dt) => {
    const on = (playing.current ?? 0) > 0.5 && !scrollState.reducedMotion;
    if (on) clock.current += dt;
    const loop = clock.current % 5;
    const grow = on ? ease(clamp01(loop / 1.6)) * (1 - ease(clamp01((loop - 4.5) / 0.5))) : 1;
    bars.current.forEach((b, i) => {
      if (!b) return;
      const g = ease(clamp01(grow * 1.4 - i * 0.07));
      const h = Math.max(0.001, BARS[i] * g);
      b.scale.y = h;
      b.position.y = -0.42 + h / 2;
    });
    // UI states only (no business claims): data syncing up, then reports ready
    const synced = Math.round(100 * grow);
    const key = `${synced}`;
    if (key !== shown.current) {
      shown.current = key;
      kpi1.draw("Data synced", `${synced}%`);
      kpi2.draw("Reports", synced >= 100 ? "Ready" : "Building");
    }
  });

  return (
    <group rotation-y={-0.2}>
      <RoundedBox args={[2, 1.4, 0.08]} radius={0.06} material={panel} />
      <RoundedBox args={[2.03, 1.43, 0.05]} radius={0.06} material={brass} />
      {/* KPI chips */}
      {[kpi1, kpi2].map((k, i) => (
        <mesh key={i} position={[-0.48 + i * 0.95, 0.42, 0.05]}>
          <planeGeometry args={[0.85, 0.27]} />
          <meshBasicMaterial map={k.tex} transparent toneMapped={false} />
        </mesh>
      ))}
      {/* chart */}
      {BARS.map((_, i) => (
        <mesh key={i} ref={(el) => void (bars.current[i] = el)} position={[-0.72 + i * 0.29, -0.2, 0.08]} material={barMat[i]}>
          <boxGeometry args={[0.17, 1, 0.08]} />
        </mesh>
      ))}
      <mesh position={[0, -0.43, 0.05]} material={enamel}>
        <planeGeometry args={[1.75, 0.012]} />
      </mesh>
    </group>
  );
}

/* ------------------------------ stage ------------------------------ */

export default function ServiceScenes() {
  const { side, portrait } = useLayout();
  const [active, setActive] = useState(0);
  const slots = useRef<(THREE.Group | null)[]>([]);
  // how "in front" each scene is (0..1); scenes read this to decide whether to play
  const playing = [useRef(1), useRef(0), useRef(0)];

  useEffect(() => {
    const off1 = bus.on("service-hover", (d) => {
      const i = d as number;
      if (i >= 0) setActive(i);
    });
    const off2 = bus.on("service-select", (d) => setActive(d as number));
    return () => {
      off1();
      off2();
    };
  }, []);

  useFrame((state, dt) => {
    const t = state.clock.elapsedTime;
    slots.current.forEach((g, i) => {
      if (!g) return;
      const rel = (i - active + 3) % 3; // 0 = front, 1 = right, 2 = left
      // front scene large; the other two wait as small previews stacked on the right
      const target = portrait
        ? rel === 0 ? [0, -0.1, 0.9, 1.15] : rel === 1 ? [-1.5, 1.45, -0.6, 0.45] : [1.5, 1.45, -0.6, 0.45]
        : rel === 0 ? [-0.2, -0.05, 1.0, 1.25] : rel === 1 ? [2.15, 0.8, -0.6, 0.45] : [2.15, -0.8, -0.6, 0.45];
      const k = 1 - Math.exp(-dt * (scrollState.reducedMotion ? 50 : 4));
      g.position.x += (target[0] - g.position.x) * k;
      g.position.y += (target[1] + Math.sin(t * 0.9 + i * 2) * 0.05 - g.position.y) * k;
      g.position.z += (target[2] - g.position.z) * k;
      const s = g.scale.x + (target[3] - g.scale.x) * k;
      g.scale.setScalar(s);
      playing[i].current = rel === 0 ? 1 : 0;
    });
  });

  const handlers = (i: number) => ({
    onPointerOver: (e: { stopPropagation: () => void; nativeEvent: Event }) => {
      e.stopPropagation();
      if ((e.nativeEvent.target as HTMLElement | null)?.closest?.("a, button, input, textarea, label, .scrim, .glass-card, header")) return;
      document.body.style.cursor = "pointer";
      bus.emit("service-hover", i);
    },
    onPointerOut: () => {
      document.body.style.cursor = "";
    },
    onClick: () => bus.emit("service-select", i),
  });

  return (
    <group position={[side * 0.95, portrait ? 2.3 : 0, -49]} scale={portrait ? 0.72 : 0.95}>
      <group ref={(el) => void (slots.current[0] = el)} {...handlers(0)}>
        <PhoneBuild playing={playing[0]} />
      </group>
      <group ref={(el) => void (slots.current[1] = el)} {...handlers(1)}>
        <AICore playing={playing[1]} />
      </group>
      <group ref={(el) => void (slots.current[2] = el)} {...handlers(2)}>
        <Dashboard playing={playing[2]} />
      </group>
    </group>
  );
}
