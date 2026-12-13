"use client";

import dynamic from "next/dynamic";
import SmoothScroll from "@/components/ui/SmoothScroll";
import Loader from "@/components/ui/Loader";

// The WebGL scene only ever runs in the browser.
const Experience = dynamic(() => import("@/components/scene/Experience"), { ssr: false });

export default function ClientShell() {
  return (
    <>
      <Loader />
      <SmoothScroll />
      <Experience />
    </>
  );
}
