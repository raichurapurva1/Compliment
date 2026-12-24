"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Check, ChevronRight, Copy, ExternalLink, LoaderCircle, Share2 } from "lucide-react";
import { useState } from "react";
import { GiftBox } from "@/components/card/gift";
import { missingParts, publishBlocker } from "@/lib/card";
import { goToStep, publish, startOver, useDraft } from "@/lib/draft";
import { Loading } from "./builder";

function CopyButton({ text, label, primary }: { text: string; label: string; primary?: boolean }) {
  const [state, setState] = useState<"" | "copied" | "failed">("");
  return (
    <button
      className={primary ? "btn-primary" : "btn-quiet"}
      onClick={async () => {
        try { await navigator.clipboard.writeText(text); setState("copied"); } catch { setState("failed"); }
        setTimeout(() => setState(""), 2500);
      }}
    >
      {state === "copied" ? <Check size={18} strokeWidth={1.5} /> : <Copy size={18} strokeWidth={1.5} />}
      <span aria-live="polite">{state === "copied" ? "Copied" : state === "failed" ? "Press and hold the link to copy" : label}</span>
    </button>
  );
}

export function Share() {
  const { ready, card, token, id, key } = useDraft();
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  if (!ready) return <Loading />;

  const name = card.recipient.trim() || "them";
  const blocker = publishBlocker(card);
  const missing = missingParts(card);
  const brackets = /\[[^\]\n]{3,}\]/.test(card.letter);
  const url = `${location.origin}/r/${token}`;
  const editUrl = `${location.origin}/create#${id}.${key}`;
  const message = `I made you something for Christmas. Open it here: ${url}`;

  async function create() {
    setBusy(true);
    setError(null);
    try { await publish(); window.scrollTo(0, 0); } catch (e) { setError((e as Error).message); } finally { setBusy(false); }
  }

  return (
    <div className="mx-auto w-full max-w-xl px-5 pb-16">
      <header className="flex h-16 items-center justify-between">
        <Link href="/" className="font-display text-xl">Tinselbound</Link>
        <Link href="/create" className="inline-flex min-h-11 items-center font-medium transition-colors hover:text-cranberry">Edit the card</Link>
      </header>
      <main>
        <GiftBox kind="memories" open={false} className="mx-auto mt-6 w-44" />
        {token ? (
          <>
            <h1 className="mt-6 text-center font-display text-4xl leading-[1.1] text-balance break-words sm:text-5xl">{name}&apos;s card is ready to send</h1>
            <p className="mt-4 text-center text-lg text-soft">It opens in any phone browser, with no app or account. The link has no end date.</p>
            <div className="mt-8 rounded-xl border border-line bg-card p-5">
              <p className="select-all break-all font-medium">{url}</p>
              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                <a href={`https://wa.me/?text=${encodeURIComponent(message)}`} target="_blank" rel="noreferrer" className="btn bg-pine text-white hover:bg-pine-deep">Send on WhatsApp</a>
                <CopyButton text={url} label="Copy link" />
                {"share" in navigator && <button className="btn-quiet" onClick={() => navigator.share({ title: `A Christmas card for ${name}`, text: "I made you something for Christmas.", url }).catch(() => {})}><Share2 size={18} strokeWidth={1.5} /> Share another way</button>}
                <a href={url} target="_blank" className="btn-quiet">Open it yourself <ExternalLink size={16} strokeWidth={1.5} /></a>
              </div>
            </div>
            <section className="mt-10">
              <h2 className="font-display text-2xl">Change it later</h2>
              <p className="mt-2 text-soft">Edits show up at the same link straight away. This browser remembers your card. To edit from another device, keep this second link for yourself. Anyone who has it can change the card.</p>
              <div className="mt-4"><CopyButton text={editUrl} label="Copy my private edit link" /></div>
            </section>
            <p className="mt-10 border-t border-line pt-6 text-soft">
              Making one for someone else? <button className="link min-h-11 text-ink" onClick={() => { if (confirm("Start a new card? This one stays online, but save its private edit link first or you won't be able to change it.")) { startOver(); router.push("/create"); } }}>Start a new card</button>
            </p>
          </>
        ) : (
          <>
            <h1 className="mt-6 text-center font-display text-4xl leading-[1.1] text-balance break-words sm:text-5xl">{blocker ? "Not quite ready" : `Ready to give it to ${name}?`}</h1>
            <p className="mt-4 text-center text-lg text-soft">{blocker ? `${blocker.message} to get your link.` : "You'll get a private link to send. Only people who have it can find the card."}</p>
            {!blocker && brackets && <p className="mt-6 rounded-lg bg-blush px-4 py-3">Your letter still has [brackets] to fill in. <Link href="/create" onClick={() => goToStep(3)} className="link">Finish the letter</Link></p>}
            {missing.length > 0 && (
              <section className="mt-8">
                <h2 className="font-medium">Still empty</h2>
                <ul className="mt-3 divide-y divide-line border-y border-line">
                  {missing.map((m) => <li key={m.step}><Link href="/create" onClick={() => goToStep(m.step)} className="flex min-h-12 items-center justify-between transition-colors hover:text-cranberry">{m.label}<ChevronRight size={18} strokeWidth={1.5} className="text-soft" /></Link></li>)}
                </ul>
                <p className="mt-3 text-[15px] text-soft">Empty parts are left out of the card. You can fill them in after sending it.</p>
              </section>
            )}
            {error && <p role="alert" className="mt-6 text-cranberry">{error}</p>}
            <button onClick={blocker ? undefined : create} disabled={busy || !!blocker} className="btn-primary mt-8 w-full">{busy && <LoaderCircle size={18} strokeWidth={1.5} className="animate-spin" />}{busy ? "Tying the ribbon" : "Create the link"}</button>
          </>
        )}
      </main>
    </div>
  );
}
