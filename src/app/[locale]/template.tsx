"use client";

import { motion, useReducedMotion } from "framer-motion";
import type { ReactNode } from "react";

let visited = false;

/** Page transition. The first page is left alone so it paints straight away. */
export default function Template({ children }: { children: ReactNode }) {
  const reduced = useReducedMotion();
  const animate = visited && !reduced;
  return (
    <motion.div
      initial={animate ? { opacity: 0, y: 18 } : false}
      animate={{ opacity: 1, y: 0, transitionEnd: { transform: "none" } }}
      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      onViewportEnter={() => { visited = true; }}
    >
      {children}
    </motion.div>
  );
}
