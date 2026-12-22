"use client";

import { Download } from "lucide-react";
import { useEffect, useState } from "react";
import { Button, Status } from "@/components/ui/primitives";
import { useMessages } from "@/i18n";
import { creatorText } from "@/i18n/messages/creator";

type InstallEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: "accepted" | "dismissed" }> };

export function Install() {
  const t = useMessages(creatorText);
  const [event, setEvent] = useState<InstallEvent | null>(null);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if ("serviceWorker" in navigator && process.env.NODE_ENV === "production") {
      void navigator.serviceWorker.register("/sw.js").then(() => navigator.serviceWorker.ready).then((reg) => {
        const files = performance.getEntriesByType("resource").map((r) => r.name).filter((n) => n.includes("/_next/static/"));
        reg.active?.postMessage({ keep: [...new Set(files)] });
      }).catch(() => { /* the app still works online without it */ });
    }
    const offer = (e: Event) => { e.preventDefault(); setEvent(e as InstallEvent); };
    const finish = () => { setDone(true); setEvent(null); };
    window.addEventListener("beforeinstallprompt", offer);
    window.addEventListener("appinstalled", finish);
    return () => { window.removeEventListener("beforeinstallprompt", offer); window.removeEventListener("appinstalled", finish); };
  }, []);

  if (done) return <Status tone="good">{t.installed}</Status>;
  if (event) return <Button variant="primary" onClick={async () => { await event.prompt(); await event.userChoice; setEvent(null); }}><Download size={17} aria-hidden /> {t.install}</Button>;
  return <p className="max-w-md text-[15px] text-muted">{t.installHow}</p>;
}
