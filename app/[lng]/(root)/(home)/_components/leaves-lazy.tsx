"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";

const Leaves = dynamic(() => import("./leaves"), { ssr: false });

export default function LeavesLazy() {
  const [enabled, setEnabled] = useState(false);
  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    let timer: ReturnType<typeof setTimeout>;
    const update = () => {
      clearTimeout(timer);
      if (preference.matches) setEnabled(false);
      else timer = setTimeout(() => setEnabled(true), 1500);
    };
    update();
    preference.addEventListener("change", update);
    return () => { clearTimeout(timer); preference.removeEventListener("change", update); };
  }, []);
  return enabled ? <Leaves /> : null;
}