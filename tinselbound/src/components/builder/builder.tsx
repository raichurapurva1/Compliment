"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Eye } from "lucide-react";
import { useRef } from "react";
import { dismissNotice, goToStep, useDraft, type DraftState } from "@/lib/draft";
import { StepProp } from "./props";
import { RibbonProgress } from "./ribbon-progress";
import { STEPS } from "./steps";

const SAVING: Record<DraftState["saving"], string> = {
  idle: "",
  saving: "Saving",
  saved: "Saved",
  offline: "Kept on this device, retrying",
  rejected: "Not saved. Reload the page.",
};

export function Loading() {
  return <div className="grid min-h-dvh place-items-center text-soft" role="status">Opening your card</div>;
}

export function Builder() {
  const draft = useDraft();
  const router = useRouter();
  const heading = useRef<HTMLHeadingElement>(null);
  if (!draft.ready) return <Loading />;

  const step = Math.min(Math.max(draft.step, 0), STEPS.length - 1);
  const { title, intro, Body } = STEPS[step];
  const last = step === STEPS.length - 1;

  function go(to: number) {
    goToStep(to);
    window.scrollTo(0, 0);
    requestAnimationFrame(() => heading.current?.focus({ preventScroll: true }));
  }

  return (
    <div className="lg:grid lg:min-h-dvh lg:grid-cols-[minmax(0,1fr)_minmax(380px,40%)]">
      <div className="mx-auto flex min-h-dvh w-full max-w-2xl flex-col px-5 lg:px-10">
        <header className="flex h-16 items-center justify-between gap-3">
          <Link href="/" className="font-display text-xl">Tinselbound</Link>
          <div className="flex items-center gap-4">
            <span role="status" className="text-right text-sm text-soft">{SAVING[draft.saving]}</span>
            <Link href="/create/preview" className="inline-flex min-h-11 items-center gap-2 font-medium transition-colors hover:text-cranberry"><Eye size={18} strokeWidth={1.5} /> Preview</Link>
          </div>
        </header>
        <div className="mt-2"><RibbonProgress steps={STEPS.map((s) => s.name)} current={step} onSelect={go} /></div>
        {draft.notice && (
          <p role="alert" className="mt-5 flex items-center justify-between gap-4 rounded-lg bg-blush px-4 py-3">{draft.notice}<button onClick={dismissNotice} className="link min-h-11">Dismiss</button></p>
        )}
        <main className="flex-1 pb-10 pt-9">
          <h1 ref={heading} tabIndex={-1} className="font-display text-[2.1rem] leading-[1.1] text-balance break-words sm:text-[2.6rem]">{title(draft.card)}</h1>
          <p className="mb-8 mt-3 text-lg text-soft">{intro(draft.card)}</p>
          <Body card={draft.card} />
        </main>
        <footer className="sticky bottom-0 z-10 -mx-5 flex gap-3 border-t border-line bg-paper px-5 py-3 pb-[max(12px,env(safe-area-inset-bottom))] lg:-mx-10 lg:px-10">
          {step > 0 && <button onClick={() => go(step - 1)} className="btn-quiet" aria-label="Previous step"><ArrowLeft size={18} strokeWidth={1.5} /><span className="max-sm:hidden">Back</span></button>}
          <button onClick={() => (last ? router.push("/create/preview") : go(step + 1))} className="btn-primary flex-1">{last ? "See the whole card" : `Next: ${STEPS[step + 1].name.toLowerCase()}`}</button>
        </footer>
      </div>
      <aside aria-hidden className="on-pine wrap-pine sticky top-0 hidden h-dvh place-items-center overflow-hidden lg:grid">
        <div className="ribbon absolute inset-y-0 left-1/2 w-14 -translate-x-1/2" />
        <div className="relative"><StepProp card={draft.card} step={step} /></div>
      </aside>
    </div>
  );
}
