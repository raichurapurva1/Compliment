"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { CardExperience } from "@/components/card/card-experience";
import { publishBlocker } from "@/lib/card";
import { goToStep, useDraft } from "@/lib/draft";
import { Loading } from "./builder";

export function Preview() {
  const { ready, card, token } = useDraft();
  if (!ready) return <Loading />;
  const blocker = publishBlocker(card);
  if (blocker)
    return (
      <main className="mx-auto flex min-h-dvh max-w-md flex-col items-center justify-center px-6 text-center">
        <h1 className="font-display text-4xl text-balance">Nothing to unwrap yet</h1>
        <p className="mt-4 text-soft">{blocker.message}, then come back to see the card.</p>
        <Link href="/create" onClick={() => goToStep(blocker.step)} className="btn-primary mt-8">Keep going</Link>
      </main>
    );
  return (
    <>
      <div className="on-pine fixed inset-x-0 top-0 z-40 flex h-14 items-center justify-between bg-pine-deep px-3 text-paper">
        <Link href="/create" className="inline-flex min-h-11 items-center gap-2 px-2"><ArrowLeft size={18} strokeWidth={1.5} /> Edit</Link>
        <Link href="/create/share" className="inline-flex min-h-10 items-center rounded-lg bg-paper px-4 font-medium text-ink transition-colors hover:bg-white">{token ? "Share it" : "Get the link"}</Link>
      </div>
      <div className="h-14" aria-hidden />
      <CardExperience card={card} />
    </>
  );
}
