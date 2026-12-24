"use client";

import { AnimatePresence, motion, useInView } from "motion/react";
import { ArrowLeft, X } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { filledMoments, photoUrl, type Card, type Photo } from "@/lib/card";
import { PolaroidFront } from "./polaroid";
import { initialOf, Seal } from "./seal";

const ease = [0.22, 1, 0.36, 1] as const;

export function SceneShell({ title, onBack, children }: { title: string; onBack: () => void; children: ReactNode }) {
  return (
    <div className="mx-auto w-full max-w-5xl px-5 pb-20">
      <button onClick={onBack} className="-ml-2 mt-4 inline-flex min-h-11 items-center gap-2 px-2 text-[15px] text-soft transition-colors hover:text-ink">
        <ArrowLeft size={18} strokeWidth={1.5} /> The gifts
      </button>
      <h1 tabIndex={-1} data-scene-title className="mt-4 text-center font-display text-4xl text-balance sm:text-5xl">{title}</h1>
      {children}
      <div className="mt-14 text-center"><button onClick={onBack} className="btn-primary">Back to the gifts</button></div>
    </div>
  );
}

const TILT = [-2.5, 2, -1.5];
const COUNT = ["First", "Second", "Third"];

function FlipPolaroid({ moment, index }: { moment: Card["moments"][number]; index: number }) {
  const ref = useRef<HTMLLIElement>(null);
  const seen = useInView(ref, { once: true, amount: 0.45 });
  return (
    <li ref={ref} className="w-full max-w-[320px] [perspective:1400px]">
      <motion.div
        className="relative [transform-style:preserve-3d]"
        initial={{ rotateY: 180, rotate: -TILT[index] * 2, y: 24 }}
        animate={seen ? { rotateY: 0, rotate: TILT[index], y: 0 } : undefined}
        transition={{ type: "spring", stiffness: 55, damping: 13, delay: 0.25 + index * 0.08 }}
      >
        <div className="[backface-visibility:hidden]"><PolaroidFront {...moment} /></div>
        <div aria-hidden className="absolute inset-0 grid place-items-center rounded-[3px] bg-[#efe3d3] shadow-paper [backface-visibility:hidden] [transform:rotateY(180deg)]">
          <p className="font-hand text-2xl text-soft">{COUNT[index]}</p>
        </div>
      </motion.div>
    </li>
  );
}

export function MemoriesScene({ card, onBack }: { card: Card; onBack: () => void }) {
  const moments = filledMoments(card);
  return (
    <SceneShell title={moments.length === 3 ? "Three moments from this year" : "From this year"} onBack={onBack}>
      <ol className="mt-10 flex flex-col items-center gap-12 lg:flex-row lg:items-start lg:justify-center lg:gap-8">
        {moments.map((m, i) => <FlipPolaroid key={i} moment={m} index={i} />)}
      </ol>
    </SceneShell>
  );
}

function Envelope({ card, onOpened }: { card: Card; onOpened: () => void }) {
  const [broken, setBroken] = useState(false);
  const initial = initialOf(card.creator);
  useEffect(() => {
    if (!broken) return;
    const t = setTimeout(onOpened, 2100);
    return () => clearTimeout(t);
  }, [broken, onOpened]);
  return (
    <div className="mt-36 flex flex-col items-center">
      <button onClick={() => setBroken(true)} disabled={broken} aria-label="Break the seal and open the letter" className="relative block aspect-[10/7] w-full max-w-[340px] [perspective:1200px]">
        <span className="absolute inset-0 rounded-md bg-[#d9a997] shadow-lift" />
        <motion.span className="absolute inset-x-4 top-3 z-[1] h-[86%] rounded-sm bg-card shadow-paper" animate={broken ? { y: "-58%" } : { y: 0 }} transition={{ duration: 0.9, delay: 1, ease }}>
          <span className="block px-5 pt-5 text-left font-hand text-lg text-soft">{card.recipient},</span>
        </motion.span>
        <svg viewBox="0 0 340 238" className="absolute inset-0 z-[2] size-full" aria-hidden>
          <path d="M0 6L150 128Q170 142 190 128L340 6V230Q340 238 332 238H8Q0 238 0 230Z" fill="#f0cfc2" />
          <path d="M3 235L142 120M337 235L198 120" stroke="#d9a997" strokeWidth="1.5" />
        </svg>
        <motion.span
          className="absolute inset-x-0 top-0 h-[64%] origin-top"
          animate={broken ? { rotateX: 180, zIndex: 0 } : { rotateX: 0, zIndex: 3 }}
          transition={{ rotateX: { duration: 0.6, delay: 0.5, ease }, zIndex: { delay: 0.8, duration: 0 } }}
        >
          <svg viewBox="0 0 340 152" preserveAspectRatio="none" className="size-full overflow-visible drop-shadow-[0_3px_3px_rgb(42_26_24/0.2)]" aria-hidden><path d="M0 6Q0 0 8 0H332Q340 0 340 6L188 143Q170 158 152 143Z" fill="#f4ddd3" /></svg>
        </motion.span>
        <span className="absolute left-1/2 top-[60%] z-10 size-24 -translate-x-1/2 -translate-y-1/2">
          {(["left", "right"] as const).map((half) => (
            <motion.span key={half} className="absolute inset-0" animate={broken ? { x: half === "left" ? -34 : 34, y: 90, rotate: half === "left" ? -38 : 32, opacity: 0 } : {}} transition={{ duration: 0.75, ease: [0.4, 0, 0.8, 0.6] }}>
              <Seal initial={initial} half={half} className="size-full drop-shadow-[0_3px_4px_rgb(42_26_24/0.35)]" />
            </motion.span>
          ))}
        </span>
      </button>
      <p className={`mt-8 text-soft transition-opacity ${broken ? "opacity-0" : ""}`}>Tap the seal to break it</p>
    </div>
  );
}

function Gallery({ photos }: { photos: Photo[] }) {
  const [active, setActive] = useState<Photo | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  return (
    <section className="mt-20">
      <h2 className="text-center font-display text-3xl">And the rest of the year</h2>
      <ul className="mt-8 columns-2 gap-4 sm:columns-3 lg:gap-6">
        {photos.map((p, i) => (
          <motion.li key={i} className="mb-4 break-inside-avoid lg:mb-6" initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.2 }} transition={{ duration: 0.45, ease, delay: (i % 3) * 0.05 }}>
            <button onClick={() => { setActive(p); dialog.current?.showModal(); }} aria-label={`Open photo${p.caption ? `: ${p.caption}` : ""}`} className="block w-full rounded-[3px] bg-[#fffdf9] p-2 text-left shadow-paper">
              <img src={photoUrl(p.photo)} alt="" className="min-h-20 w-full bg-blush" loading="lazy" />
              {p.caption && <span className="block px-1 pb-1 pt-2 font-hand text-[15px] leading-snug text-soft break-words">{p.caption}</span>}
            </button>
          </motion.li>
        ))}
      </ul>
      <dialog ref={dialog} aria-label="Photo" onClick={(e) => e.target === e.currentTarget && dialog.current?.close()} className="on-pine m-auto max-h-dvh max-w-[min(92vw,900px)] bg-transparent p-0 backdrop:bg-pine-deep/90">
        {active && (
          <figure>
            <img src={photoUrl(active.photo)} alt={active.caption || "Photo from this year"} className="max-h-[78dvh] max-w-full rounded-[3px] border-8 border-[#fffdf9]" />
            {active.caption && <figcaption className="pt-4 text-center font-hand text-xl text-paper">{active.caption}</figcaption>}
          </figure>
        )}
        <button onClick={() => dialog.current?.close()} aria-label="Close photo" className="absolute right-3 top-3 grid size-11 place-items-center rounded-lg bg-pine-deep text-paper"><X size={18} strokeWidth={1.5} /></button>
      </dialog>
    </section>
  );
}

export function MessageScene({ card, onBack }: { card: Card; onBack: () => void }) {
  const [reading, setReading] = useState(!card.letter.trim());
  return (
    <SceneShell title={reading ? "A message for you" : `For ${card.recipient}`} onBack={onBack}>
      <AnimatePresence mode="wait" initial={false}>
        {!reading ? (
          <motion.div key="envelope" exit={{ opacity: 0, transition: { duration: 0.25 } }}><Envelope card={card} onOpened={() => setReading(true)} /></motion.div>
        ) : (
          <motion.div key="letter" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease }}>
            {card.letter.trim() && (
              <article className="paper-grain mx-auto mt-10 max-w-xl rounded-[4px] bg-card px-6 py-9 font-hand text-[19px] leading-[1.75] shadow-paper sm:px-12 sm:py-14">
                {card.letter.trim().split(/\n{2,}/).map((para, i) => (
                  <motion.p key={i} className="mb-5 whitespace-pre-wrap break-words" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.8, delay: 0.3 + Math.min(i, 5) * 0.35 }}>{para}</motion.p>
                ))}
                <p className="mt-8 text-2xl text-cranberry">{card.creator}</p>
              </article>
            )}
            {card.photos.length > 0 && <Gallery photos={card.photos} />}
          </motion.div>
        )}
      </AnimatePresence>
    </SceneShell>
  );
}
