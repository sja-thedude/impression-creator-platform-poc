"use client";

import { Button } from "@/components/ui/primitives";
import { useMessages } from "@/i18n";
import { common } from "@/i18n/messages/common";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  const t = useMessages(common).error;
  return (
    <div role="alert" className="mx-auto max-w-lg px-4 py-28 text-center">
      <h1 className="text-3xl">{t.title}</h1>
      <p className="mt-3 text-muted">{t.body}</p>
      <Button variant="primary" className="mt-6" onClick={reset}>{t.retry}</Button>
    </div>
  );
}
