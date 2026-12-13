import * as THREE from "three";

export const palette = {
  navy: "#031A2C",
  navyLift: "#0B2A44",
  cream: "#F5EBDF",
  wheat: "#C19E7B",
  gold: "#C19E7B",
};

// Shared materials (created once, reused by every mesh).
export const brass = new THREE.MeshStandardMaterial({
  color: palette.gold,
  metalness: 1,
  roughness: 0.28,
});

export const brassBright = new THREE.MeshStandardMaterial({
  color: palette.wheat,
  metalness: 1,
  roughness: 0.18,
});

export const enamel = new THREE.MeshStandardMaterial({
  color: "#EDE3D5",
  metalness: 0.05,
  roughness: 0.45,
});

export const navyLacquer = new THREE.MeshStandardMaterial({
  color: palette.navyLift,
  metalness: 0.55,
  roughness: 0.32,
});

export function makeGlass(tint = "#ffffff", opacity = 1) {
  return new THREE.MeshPhysicalMaterial({
    color: tint,
    metalness: 0,
    roughness: 0.08,
    transmission: 1,
    thickness: 0.6,
    ior: 1.45,
    clearcoat: 1,
    clearcoatRoughness: 0.05,
    transparent: opacity < 1,
    opacity,
  });
}

// Only this material is bright enough to bloom (bloom threshold is 1.0),
// so lit cream / brass surfaces never blow out into a white glare.
export const glow = new THREE.MeshBasicMaterial({
  color: new THREE.Color(palette.wheat).multiplyScalar(2.4),
  toneMapped: false,
});
