import type { ReactNode } from "react";
import { ConsoleNav } from "@/components/console/console-nav";

export default function ConsoleLayout({ children }: { children: ReactNode }) {
  return (
    <div className="mx-auto grid max-w-[1240px] gap-8 px-4 pt-6 sm:px-6 lg:grid-cols-[210px_minmax(0,1fr)] lg:gap-12 lg:pt-10">
      <ConsoleNav />
      <div className="min-w-0">{children}</div>
    </div>
  );
}
