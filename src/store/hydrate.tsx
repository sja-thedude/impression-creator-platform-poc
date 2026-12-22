"use client";

import { useEffect } from "react";
import { useWorkspace } from "./workspace";

export function HydrateWorkspace() {
  useEffect(() => {
    void useWorkspace.persist.rehydrate();
    // Keep other open tabs (for example the creator app) in step.
    const sync = (event: StorageEvent) => {
      if (event.key === useWorkspace.persist.getOptions().name) void useWorkspace.persist.rehydrate();
    };
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);
  return null;
}
