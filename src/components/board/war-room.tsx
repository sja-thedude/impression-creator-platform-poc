"use client";

import { DndContext, DragOverlay, MouseSensor, pointerWithin, TouchSensor, useDraggable, useDroppable, useSensor, useSensors, type DragEndEvent } from "@dnd-kit/core";
import clsx from "clsx";
import { AnimatePresence, motion } from "framer-motion";
import { UserPlus } from "lucide-react";
import { useState, type ReactNode } from "react";
import { Mark } from "@/components/art/mark";
import { Button, PageHeading, Status } from "@/components/ui/primitives";
import { useFormat, useMessages } from "@/i18n";
import { boardText } from "@/i18n/messages/board";
import { blockFor, STAGES, type Post, type Stage } from "@/lib/board";
import { creatorById } from "@/lib/data/creators";
import type { Brief } from "@/lib/types";
import { useActiveBrief, useWorkspace } from "@/store/workspace";
import { PostCard } from "./post-card";
import { PostDialog } from "./post-dialog";

function Column({ stage, name, count, empty, dragging, children }: { stage: Stage; name: string; count: string; empty: string; dragging: boolean; children: ReactNode[] }) {
  const { setNodeRef, isOver } = useDroppable({ id: stage });
  return (
    <section ref={setNodeRef} aria-label={name} className={clsx("flex w-[232px] shrink-0 snap-start flex-col rounded-card border p-2.5 transition-colors", isOver ? "border-accent-text bg-accent/10" : "border-line bg-raised/40")}>
      <div className="flex items-baseline justify-between gap-2 px-1 pb-2.5">
        <h2 className="text-[15px]">{name}</h2>
        <span className="text-sm text-muted">{count}</span>
      </div>
      <ul className="flex min-h-32 flex-1 flex-col gap-2.5">
        {children}
        {children.length === 0 && <li className={clsx("grid flex-1 place-items-center rounded-xl border border-dashed text-sm text-muted transition-colors", dragging ? "border-accent-text" : "border-line")}>{empty}</li>}
      </ul>
    </section>
  );
}

function DraggableCard({ post, brief, shake, onMove, onOpen }: { post: Post; brief: Brief; shake: boolean; onMove: (to: Stage) => void; onOpen: () => void }) {
  const { listeners, setNodeRef, isDragging } = useDraggable({ id: post.id });
  return (
    <motion.li layout layoutId={post.id} animate={shake ? { x: [0, -7, 7, -4, 4, 0] } : { x: 0 }} transition={{ duration: 0.35 }}>
      {/* The stage menu and the open button cover keyboards, so dragging is a pointer extra. */}
      <div ref={setNodeRef} {...listeners} className={clsx("cursor-grab touch-manipulation select-none", isDragging && "opacity-35")}>
        <PostCard post={post} brief={brief} onMove={onMove} onOpen={onOpen} />
      </div>
    </motion.li>
  );
}

export function WarRoom() {
  const t = useMessages(boardText);
  const f = useFormat();
  const brief = useActiveBrief();
  const all = useWorkspace((s) => s.posts);
  const movePost = useWorkspace((s) => s.movePost);
  const addShortlisted = useWorkspace((s) => s.addShortlisted);
  const posts = all.filter((p) => p.briefId === brief.id);
  const [dragId, setDragId] = useState<string | null>(null);
  const [openId, setOpenId] = useState<string | null>(null);
  const [news, setNews] = useState<{ tone: "good" | "bad"; text: string; id?: string; at: number } | null>(null);
  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 7 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 220, tolerance: 8 } }),
  );
  const say = (tone: "good" | "bad", text: string, id?: string) => setNews((last) => ({ tone, text, id, at: (last?.at ?? 0) + 1 }));

  const move = (id: string, to: Stage) => {
    const post = posts.find((p) => p.id === id);
    if (!post || post.stage === to) return;
    const block = blockFor(post, to, brief);
    if (block) return say("bad", t.block[block], id);
    movePost(id, to);
    say("good", t.movedTo(f.text(creatorById(post.creatorId)?.name ?? ""), t.stage[to]));
  };
  const end = ({ active, over }: DragEndEvent) => {
    setDragId(null);
    if (over) move(String(active.id), over.id as Stage);
  };
  const dragged = posts.find((p) => p.id === dragId);
  const opened = posts.find((p) => p.id === openId);

  return (
    <>
      <PageHeading
        title={t.title} intro={t.intro}
        aside={<Button onClick={() => { const n = addShortlisted(brief.id); say("good", n ? t.added(n) : t.nothing); }}><UserPlus size={17} aria-hidden /> {t.addShort}</Button>}
      />
      <div role="status" className="mb-3 min-h-7">
        <AnimatePresence mode="wait">
          {news && <motion.div key={news.at} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}><Status tone={news.tone} className="text-base!">{news.text}</Status></motion.div>}
        </AnimatePresence>
      </div>
      {posts.length === 0 ? (
        <div className="rounded-card border border-dashed border-field px-6 py-16 text-center"><Mark className="mx-auto size-16 text-muted" /><p className="mx-auto mt-4 max-w-sm">{t.empty}</p></div>
      ) : (
        <DndContext sensors={sensors} collisionDetection={pointerWithin} onDragStart={({ active }) => setDragId(String(active.id))} onDragCancel={() => setDragId(null)} onDragEnd={end}>
          <div role="region" aria-label={t.board} tabIndex={0} className="relative -mx-4 flex snap-x gap-3 overflow-x-auto px-4 pb-4 sm:-mx-6 sm:px-6 lg:mx-0 lg:px-0">
            {STAGES.map((stage) => {
              const cards = posts.filter((p) => p.stage === stage);
              return (
                <Column key={stage} stage={stage} name={t.stage[stage]} count={f.whole(cards.length)} empty={t.emptyCol} dragging={dragId !== null}>
                  {cards.map((p) => <DraggableCard key={p.id} post={p} brief={brief} shake={news?.tone === "bad" && news.id === p.id} onMove={(to) => move(p.id, to)} onOpen={() => setOpenId(p.id)} />)}
                </Column>
              );
            })}
          </div>
          <DragOverlay dropAnimation={null}>{dragged && <div className="w-[212px]"><PostCard post={dragged} brief={brief} lifted /></div>}</DragOverlay>
        </DndContext>
      )}
      {opened && <PostDialog key={opened.id} post={opened} brief={brief} onClose={() => setOpenId(null)} />}
    </>
  );
}
