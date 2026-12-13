"use client";

import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";
import { Trail } from "@react-three/drei";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { palette } from "./materials";
import { bus, journey, scrollState } from "@/lib/scroll";
import { projects } from "@/lib/content";

const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const ease = (t: number) => t * t * (3 - 2 * t);
const clamp01 = (t: number) => Math.min(1, Math.max(0, t));

/** Desktop puts objects on the right of the text; portrait screens centre them behind it. */
function useLayout() {
  const { size } = useThree();
  const aspect = size.width / size.height;
  const portrait = aspect < 0.95;
  return { portrait, side: portrait ? 0 : Math.min(3.2, 1.2 + aspect * 1.1), pull: portrait ? 4.5 : 0 };
}

/* ------------------------------------------------------------------ */
/* Fog tint follows the section behind the scene (navy or beige)       */
/* ------------------------------------------------------------------ */
function FogFollowsSections() {
  const { scene } = useThree();
  const navy = useMemo(() => new THREE.Color(palette.navy), []);
  const beige = useMemo(() => new THREE.Color(palette.cream), []);
  const w = useRef(0);
  useFrame((_, dt) => {
    const mid = window.innerHeight / 2;
    let onLight = false;
    for (const id of ["services", "contact"]) {
      const el = document.getElementById(id);
      if (!el) continue;
      const r = el.getBoundingClientRect();
      const footer = id === "contact" ? el.querySelector("footer")?.getBoundingClientRect() : null;
      const bottom = footer ? footer.top : r.bottom;
      if (r.top < mid && bottom > mid) onLight = true;
    }
    w.current = THREE.MathUtils.damp(w.current, onLight ? 1 : 0, 6, dt);
    if (scene.fog) (scene.fog as THREE.Fog).color.copy(navy).lerp(beige, w.current);
  });
  return null;
}

/* ------------------------------------------------------------------ */
/* Environment: studio reflections without downloading an HDR          */
/* ------------------------------------------------------------------ */
function StudioLighting() {
  const { gl, scene } = useThree();
  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = env;
    scene.environmentIntensity = 0.9;
    return () => {
      env.dispose();
      pmrem.dispose();
    };
  }, [gl, scene]);
  return (
    <>
      <ambientLight intensity={0.25} />
      <directionalLight position={[5, 6, 8]} intensity={1.6} color={palette.wheat} />
      <directionalLight position={[-6, -2, -4]} intensity={0.6} color="#7FA6C8" />
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Camera: flies between one pose per section, driven by scroll       */
/* ------------------------------------------------------------------ */
function CameraRig() {
  const { camera } = useThree();
  const { side, pull } = useLayout();
  const look = useRef(v(0, 0, 0));
  const poses = useMemo(
    () => [
      { pos: v(0, 0, 9 + pull), at: v(0, 0, 0) }, // hero (covered by the cream HTML hero)
      { pos: v(side * 0.35, 1.5, -12 + pull), at: v(side * 1.05, 0.1, -24) }, // work: project ring
      { pos: v(-0.6, 0.4, -40 + pull), at: v(side * 0.45, 0, -49) }, // services: living scenes
      { pos: v(0, 0.8, -62 + pull), at: v(0, -0.2, -72) }, // process
      { pos: v(0, 0.2, -85 + pull), at: v(side * 0.3, 0, -95) }, // contact: paper plane
    ],
    [side, pull]
  );
  const tmpPos = useMemo(() => new THREE.Vector3(), []);
  const tmpAt = useMemo(() => new THREE.Vector3(), []);

  useFrame((_, dt) => {
    const j = journey();
    const i = Math.min(poses.length - 2, Math.floor(j));
    const f = ease(clamp01(j - i));
    tmpPos.lerpVectors(poses[i].pos, poses[i + 1].pos, f);
    tmpAt.lerpVectors(poses[i].at, poses[i + 1].at, f);
    // a little arc between stops so travel feels like flight, not a dolly
    tmpPos.y += Math.sin(f * Math.PI) * 1.2;
    tmpPos.x += Math.sin(f * Math.PI) * (i % 2 ? -1.4 : 1.4);
    // pointer parallax
    tmpPos.x += scrollState.pointer.x * 0.35;
    tmpPos.y += scrollState.pointer.y * 0.22;

    const k = scrollState.reducedMotion ? 1 : 1 - Math.exp(-dt * 4.5);
    camera.position.lerp(tmpPos, k);
    look.current.lerp(tmpAt, k);
    camera.lookAt(look.current);
  });
  return null;
}

/* ------------------------------------------------------------------ */
/* 05 Contact: a paper plane that loops, and flies off on send        */
/* ------------------------------------------------------------------ */
function usePlaneGeometry() {
  return useMemo(() => {
    const g = new THREE.BufferGeometry();
    const nose = [0, 0, 1.1];
    const lw = [-0.95, 0.14, -0.75];
    const rw = [0.95, 0.14, -0.75];
    const back = [0, 0, -0.75];
    const keel = [0, -0.32, -0.75];
    // prettier-ignore
    const pos = [
      ...nose, ...lw, ...back,
      ...nose, ...back, ...rw,
      ...nose, ...keel, ...back,
    ];
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    g.computeVertexNormals();
    return g;
  }, []);
}

function PaperPlane() {
  const { side, portrait } = useLayout();
  const geo = usePlaneGeometry();
  const mat = useMemo(
    () => new THREE.MeshStandardMaterial({ color: palette.navyLift, roughness: 0.5, metalness: 0.3, side: THREE.DoubleSide, flatShading: true }),
    []
  );
  const plane = useRef<THREE.Mesh>(null);
  const sentAt = useRef(-100);
  const prev = useMemo(() => new THREE.Vector3(), []);
  const pos = useMemo(() => new THREE.Vector3(), []);
  const base = useMemo(() => v(side * 0.9, portrait ? 3.1 : 0.3, -93), [side, portrait]);

  useEffect(() => bus.on("sent", () => (sentAt.current = performance.now() / 1000)), []);

  useFrame((state) => {
    if (!plane.current) return;
    const t = state.clock.elapsedTime;
    const arrive = ease(clamp01((journey() - 3.3) / 0.7));
    const since = performance.now() / 1000 - sentAt.current;
    pos.set(
      base.x + Math.sin(t * 0.7) * (portrait ? 0.9 : 1.4),
      base.y + Math.sin(t * 1.4) * 0.35,
      base.z + Math.cos(t * 0.7) * 0.8 - (1 - arrive) * 14
    );
    if (since < 2.4) {
      // fly away towards the horizon, then come back around
      const k = since < 1.2 ? ease(since / 1.2) : 1 - ease((since - 1.2) / 1.2);
      pos.add(v(3 * k, 2.2 * k, -16 * k));
    }
    prev.copy(plane.current.position);
    plane.current.position.copy(pos);
    if (prev.distanceToSquared(pos) > 1e-6) plane.current.lookAt(pos.clone().add(pos.clone().sub(prev).normalize()));
    plane.current.rotateZ(Math.sin(t * 1.4) * 0.35);
  });

  return (
    <Trail width={1.2} length={5} color={palette.wheat} attenuation={(w) => w * w} decay={1.2}>
      <mesh ref={plane} geometry={geo} material={mat} position={[0, 0, -110]} scale={portrait ? 0.6 : 0.8} />
    </Trail>
  );
}

/* ------------------------------------------------------------------ */
/* Atmosphere: drifting golden dust along the whole route             */
/* ------------------------------------------------------------------ */
function Dust({ count = 1800 }: { count?: number }) {
  const ref = useRef<THREE.Points>(null);
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const r = 3 + Math.random() * 11;
      const a = Math.random() * Math.PI * 2;
      arr[i * 3] = Math.cos(a) * r;
      arr[i * 3 + 1] = Math.sin(a) * r * 0.65;
      arr[i * 3 + 2] = 14 - Math.random() * 124;
    }
    g.setAttribute("position", new THREE.Float32BufferAttribute(arr, 3));
    return g;
  }, [count]);
  useFrame((_, dt) => {
    if (ref.current && !scrollState.reducedMotion) ref.current.rotation.z += dt * 0.015;
  });
  return (
    <points ref={ref} geometry={geo}>
      <pointsMaterial color={palette.wheat} size={0.04} sizeAttenuation transparent opacity={0.75} depthWrite={false} />
    </points>
  );
}

/** Shows its 3D content only while the journey is inside [from, to] (its own section). */
/**
 * Keeps a 3D object inside its own section on screen: it is cut off at the section's top
 * and bottom edges (so nothing spills across a beige/navy edge) and hidden when far away.
 */
const _c = new THREE.Vector3();
const _a = new THREE.Vector3();
const _b = new THREE.Vector3();
const _mid = new THREE.Vector3();
function ClipToSection({ id, from, to, children }: { id: string; from: number; to: number; children: React.ReactNode }) {
  const ref = useRef<THREE.Group>(null);
  const planes = useMemo(() => [new THREE.Plane(), new THREE.Plane()], []);
  const camera = useThree((st) => st.camera);
  const gl = useThree((st) => st.gl);
  useEffect(() => {
    gl.localClippingEnabled = true;
  }, [gl]);

  const edgePlane = (plane: THREE.Plane, ndcY: number, insideNdcY: number) => {
    _c.copy(camera.position);
    _a.set(-1, ndcY, 0.5).unproject(camera);
    _b.set(1, ndcY, 0.5).unproject(camera);
    plane.setFromCoplanarPoints(_c, _a, _b);
    _mid.set(0, insideNdcY, 0.5).unproject(camera);
    if (plane.distanceToPoint(_mid) < 0) plane.negate();
  };

  useFrame(() => {
    const g = ref.current;
    if (!g) return;
    const j = journey();
    g.visible = j > from && j < to;
    if (!g.visible) return;
    // attach the clip planes to this group's materials (once). A material shared with another
    // section is copied; one used only here is changed in place so per-frame tweaks keep working.
    g.traverse((o) => {
      const m = o as THREE.Mesh;
      if (!m.material || m.userData.sbClip) return;
      const list = Array.isArray(m.material) ? m.material : [m.material];
      const out = list.map((mat) => {
        const owner = mat.userData.sbClipOwner as string | undefined;
        const c = owner && owner !== id ? mat.clone() : mat;
        c.userData.sbClipOwner = id;
        c.clippingPlanes = planes;
        if ((c as THREE.ShaderMaterial).isShaderMaterial) (c as THREE.ShaderMaterial).clipping = true;
        return c;
      });
      m.material = Array.isArray(m.material) ? out : out[0];
      m.userData.sbClip = true;
    });
    const sec = scrollState.sections.find((x) => x.id === id);
    if (!sec) return;
    const vh = Math.max(1, scrollState.vh);
    const topPx = sec.top - scrollState.y;
    const botPx = topPx + sec.height;
    const toNdc = (px: number) => THREE.MathUtils.clamp(1 - (2 * px) / vh, -3, 3);
    const tN = toNdc(topPx);
    const bN = toNdc(botPx);
    const inside = (Math.min(tN, 1) + Math.max(bN, -1)) / 2;
    edgePlane(planes[0], tN, tN >= 1 ? 0 : inside);
    edgePlane(planes[1], bN, bN <= -1 ? 0 : inside);
  });
  return <group ref={ref}>{children}</group>;
}

export default function World({ lowPower }: { lowPower: boolean }) {
  return (
    <>
      <fog attach="fog" args={[palette.navy, 10, 34]} />
      <FogFollowsSections />
      <StudioLighting />
      <CameraRig />
      <Dust count={lowPower ? 700 : 1800} />
      {/* each object shows only during its own section, cut at its section's edges */}
      <ClipToSection id="contact" from={3.02} to={99}>
        <PaperPlane />
      </ClipToSection>
    </>
  );
}

// re-exported so the loader can preload the same textures
export const TEXTURES = projects.map((p) => p.image);
