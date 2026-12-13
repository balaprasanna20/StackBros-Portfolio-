// Shared, mutable scroll + pointer state read every frame by the 3D scene.
// Kept outside React so scrolling never triggers re-renders.

export const SECTION_IDS = ["hero", "work", "services", "process", "contact"] as const;
export type SectionId = (typeof SECTION_IDS)[number];

type Section = { id: SectionId; top: number; height: number };

export const scrollState = {
  y: 0,
  vh: 1,
  docMax: 1,
  sections: [] as Section[],
  pointer: { x: 0, y: 0 }, // -1..1, from the whole window
  reducedMotion: false,
  noWebGL: false, // set when the device can't run 3D: the loader then doesn't wait for 3D assets
  introAt: 0, // seconds (performance.now) when the loader lifted; 0 = still loading
};

export function measureSections() {
  if (typeof window === "undefined") return;
  scrollState.vh = window.innerHeight;
  scrollState.docMax = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
  scrollState.sections = SECTION_IDS.map((id) => {
    const el = document.getElementById(id);
    if (!el) return { id, top: 0, height: window.innerHeight };
    const rect = el.getBoundingClientRect();
    return { id, top: rect.top + window.scrollY, height: rect.height };
  });
}

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

/**
 * Where the camera is along the journey, as a float:
 * 0 = hero pose, 1 = services pose, ... 4 = contact pose.
 * The camera holds at a pose while a tall section scrolls (e.g. the work ring),
 * and travels to the next pose as the next section scrolls into view.
 */
export function journey(): number {
  const { sections, y, vh } = scrollState;
  if (sections.length === 0) return 0;
  for (let i = 0; i < sections.length - 1; i++) {
    const s = sections[i];
    const holdEnd = s.top + Math.max(0, s.height - vh);
    const next = sections[i + 1].top;
    if (y < holdEnd) return i;
    if (y < next) return i + (y - holdEnd) / Math.max(1, next - holdEnd);
  }
  return sections.length - 1;
}

/** 0..1 progress through a section while it is pinned/holding. */
export function sectionProgress(id: SectionId): number {
  const s = scrollState.sections.find((x) => x.id === id);
  if (!s) return 0;
  const span = Math.max(1, s.height - scrollState.vh);
  return clamp01((scrollState.y - s.top) / span);
}

/** -1..1 how close the viewport is to a section (1 = arriving, 0 = centred, -1 = leaving). */
export function sectionPresence(id: SectionId): number {
  const s = scrollState.sections.find((x) => x.id === id);
  if (!s) return 0;
  const start = s.top - scrollState.vh;
  const end = s.top + s.height;
  return clamp01((scrollState.y - start) / Math.max(1, end - start));
}

// Tiny pub/sub for UI <-> scene events (hovered project, form sent).
type Listener = (detail?: unknown) => void;
const listeners = new Map<string, Set<Listener>>();
export const bus = {
  on(event: string, fn: Listener) {
    if (!listeners.has(event)) listeners.set(event, new Set());
    listeners.get(event)!.add(fn);
    return () => {
      listeners.get(event)!.delete(fn);
    };
  },
  emit(event: string, detail?: unknown) {
    listeners.get(event)?.forEach((fn) => fn(detail));
  },
};
