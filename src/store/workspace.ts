"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { moved, type ClientDecision, type Post, type Stage } from "@/lib/board";
import { SAMPLE_BRIEFS } from "@/lib/data/briefs";
import { SAMPLE_POSTS } from "@/lib/data/posts";
import type { Brief } from "@/lib/types";

type Data = {
  briefs: Brief[];
  activeBriefId: string;
  /** Creator ids chosen for each brief. */
  shortlists: Record<string, string[]>;
  posts: Post[];
  /** Campaign ids the sample creator turned down in the creator app. */
  declined: string[];
};

type Actions = {
  selectBrief: (id: string) => void;
  updateBrief: (id: string, patch: Partial<Brief>) => void;
  addBrief: () => string;
  toggleShortlist: (briefId: string, creatorId: string) => void;
  /** Adds a card for every shortlisted creator who does not have one yet. Returns how many were added. */
  addShortlisted: (briefId: string) => number;
  movePost: (id: string, to: Stage) => void;
  /** A new caption always goes back to the client. */
  writeCaption: (id: string, caption: string) => void;
  decide: (id: string, client: ClientDecision, note?: string) => void;
  acceptOffer: (briefId: string, creatorId: string) => void;
  declineOffer: (briefId: string) => void;
  /** The creator app sends a checked caption straight to client review. */
  submitPost: (id: string, caption: string) => void;
  resetAll: () => void;
};

export type Workspace = Data & Actions;

export const seed = (): Data => ({
  briefs: SAMPLE_BRIEFS,
  activeBriefId: SAMPLE_BRIEFS[0].id,
  shortlists: { zafrelle: ["layan", "maha"], nuvabri: ["noura", "abeer"], velqor: ["omar"] },
  posts: SAMPLE_POSTS,
  declined: [],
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
    (set, get) => ({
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
      addShortlisted: (briefId) => {
        const { shortlists, posts, briefs } = get();
        const brief = briefs.find((b) => b.id === briefId);
        const missing = (shortlists[briefId] ?? []).filter((id) => !posts.some((p) => p.briefId === briefId && p.creatorId === id));
        if (!brief || !missing.length) return 0;
        const stamp = Date.now().toString(36);
        const added = missing.map((creatorId, i): Post => ({
          id: `post-${stamp}-${i}`, briefId, creatorId, format: brief.formats[0] ?? "short", stage: "shortlist", due: brief.endDate, client: "waiting", caption: "",
        }));
        set({ posts: [...posts, ...added] });
        return added.length;
      },
      movePost: (id, to) => set((s) => ({ posts: s.posts.map((p) => (p.id === id ? moved(p, to) : p)) })),
      writeCaption: (id, caption) => set((s) => ({ posts: s.posts.map((p) => (p.id === id ? { ...p, caption, client: "waiting", note: undefined } : p)) })),
      decide: (id, client, note) => set((s) => ({ posts: s.posts.map((p) => (p.id === id ? { ...p, client, note, stage: client === "approved" && p.stage === "review" ? "approved" : p.stage } : p)) })),
      acceptOffer: (briefId, creatorId) =>
        set((s) => {
          const brief = s.briefs.find((b) => b.id === briefId);
          if (!brief || s.posts.some((p) => p.briefId === briefId && p.creatorId === creatorId)) return s;
          const post: Post = { id: `offer-${briefId}-${creatorId}`, briefId, creatorId, format: brief.formats[0] ?? "short", stage: "production", due: brief.endDate, client: "waiting", caption: "" };
          return { posts: [...s.posts, post] };
        }),
      declineOffer: (briefId) => set((s) => ({ declined: [...s.declined, briefId] })),
      submitPost: (id, caption) => set((s) => ({ posts: s.posts.map((p) => (p.id === id ? { ...p, caption, stage: "review", client: "waiting", note: undefined } : p)) })),
      resetAll: () => set(seed()),
    }),
    { name: "icp-workspace", version: 2, storage: createJSONStorage(() => localStorage), skipHydration: true },
  ),
);

export const useActiveBrief = () => useWorkspace((s) => s.briefs.find((b) => b.id === s.activeBriefId) ?? s.briefs[0]);

const NONE: string[] = [];
export const useShortlist = (briefId: string) => useWorkspace((s) => s.shortlists[briefId] ?? NONE);
