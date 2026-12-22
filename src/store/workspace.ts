"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { SAMPLE_BRIEFS } from "@/lib/data/briefs";
import type { Brief } from "@/lib/types";

type Data = {
  briefs: Brief[];
  activeBriefId: string;
  /** Creator ids chosen for each brief. */
  shortlists: Record<string, string[]>;
};

type Actions = {
  selectBrief: (id: string) => void;
  updateBrief: (id: string, patch: Partial<Brief>) => void;
  addBrief: () => string;
  toggleShortlist: (briefId: string, creatorId: string) => void;
  resetAll: () => void;
};

export type Workspace = Data & Actions;

export const seed = (): Data => ({
  briefs: SAMPLE_BRIEFS,
  activeBriefId: SAMPLE_BRIEFS[0].id,
  shortlists: { zafrelle: ["layan", "maha"], nuvabri: ["noura", "abeer"], velqor: ["omar"] },
});

export const blankBrief = (id: string): Brief => ({
  id, campaign: "", brand: "", product: "", objective: "awareness",
  niches: [], markets: [], ages: [], languages: [], formats: [], tones: [],
  budget: 40_000, creatorsNeeded: 4, keyMessage: "", approvedClaims: [], bannedClaims: [],
  hashtag: "", startDate: "2027-02-01", endDate: "2027-03-01",
});

/** Everything lives in this browser. Seeds render first, then saved work replaces them. */
export const useWorkspace = create<Workspace>()(
  persist(
    (set) => ({
      ...seed(),
      selectBrief: (id) => set({ activeBriefId: id }),
      updateBrief: (id, patch) => set((s) => ({ briefs: s.briefs.map((b) => (b.id === id ? { ...b, ...patch } : b)) })),
      addBrief: () => {
        const id = `brief-${Date.now().toString(36)}`;
        set((s) => ({ briefs: [...s.briefs, blankBrief(id)], activeBriefId: id }));
        return id;
      },
      toggleShortlist: (briefId, creatorId) =>
        set((s) => {
          const list = s.shortlists[briefId] ?? [];
          const next = list.includes(creatorId) ? list.filter((id) => id !== creatorId) : [...list, creatorId];
          return { shortlists: { ...s.shortlists, [briefId]: next } };
        }),
      resetAll: () => set(seed()),
    }),
    { name: "icp-workspace", version: 1, storage: createJSONStorage(() => localStorage), skipHydration: true },
  ),
);

export const useActiveBrief = () => useWorkspace((s) => s.briefs.find((b) => b.id === s.activeBriefId) ?? s.briefs[0]);

const NONE: string[] = [];
export const useShortlist = (briefId: string) => useWorkspace((s) => s.shortlists[briefId] ?? NONE);
