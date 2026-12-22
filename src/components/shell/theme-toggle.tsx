"use client";

import { Moon, Sun } from "lucide-react";
import { useSyncExternalStore } from "react";
import { common } from "@/i18n/messages/common";
import { useMessages } from "@/i18n";

const media = "(prefers-color-scheme: dark)";
const read = () => (document.documentElement.dataset.theme ?? (matchMedia(media).matches ? "dark" : "light")) as "dark" | "light";

function subscribe(notify: () => void) {
  const observer = new MutationObserver(notify);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  const query = matchMedia(media);
  query.addEventListener("change", notify);
  return () => {
    observer.disconnect();
    query.removeEventListener("change", notify);
  };
}

export function ThemeToggle() {
  const t = useMessages(common);
  const theme = useSyncExternalStore(subscribe, read, () => "light");
  const next = theme === "dark" ? "light" : "dark";
  return (
    <button
      type="button"
      onClick={() => {
        document.documentElement.dataset.theme = next;
        try { localStorage.setItem("icp-theme", next); } catch { /* private mode: the choice lasts for this visit */ }
      }}
      aria-label={next === "dark" ? t.toDark : t.toLight}
      className="grid size-11 place-items-center rounded-[10px] transition hover:rotate-12 hover:bg-raised"
    >
      {theme === "dark" ? <Sun size={20} aria-hidden /> : <Moon size={20} aria-hidden />}
    </button>
  );
}
