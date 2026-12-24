"use client";

import { AnimatePresence, motion, MotionConfig } from "motion/react";
import { Check } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { giftsIn, type Card, type GiftId } from "@/lib/card";
import { Bough } from "./bough";
import { Finale } from "./finale";
import { GiftBox } from "./gift";
import { Record } from "./record";
import { MemoriesScene, MessageScene } from "./scenes";
import { Snow } from "./snow";
import { SongScene } from "./song-scene";

type Scene = "cover" | "gifts" | GiftId | "finale";
const ease = [0.22, 1, 0.36, 1] as const;

/** The wrapped record. Tapping drops the needle, then the paper parts down the middle. */
function Cover({ card, onStart }: { card: Card; onStart: () => void }) {
  const [playing, setPlaying] = useState(false);
  useEffect(() => {
    if (!playing) return;
    const t = setTimeout(onStart, 1250);
    return () => clearTimeout(t);
  }, [playing, onStart]);
  return (
    <motion.div key="cover" className="on-pine fixed inset-0 z-30 overflow-hidden text-paper" exit={{ transition: { when: "afterChildren" } }}>
      {[0, 1].map((side) => (
        <motion.div key={side} className={`absolute inset-y-0 w-1/2 overflow-hidden ${side ? "right-0" : "left-0"}`} exit={{ x: side ? "102%" : "-102%", transition: { duration: 0.85, ease: [0.6, 0, 0.2, 1] } }}>
          <div className="wrap-pine absolute inset-y-0 w-screen" style={side ? { right: 0 } : { left: 0 }} />
          <div className="absolute inset-x-0 top-1/2 h-16 -translate-y-1/2 overflow-hidden"><div className="ribbon absolute left-1/2 top-1/2 h-[100vw] w-16 -translate-x-1/2 -translate-y-1/2 rotate-90" /></div>
          <div className={`ribbon absolute inset-y-0 w-8 ${side ? "left-0" : "right-0"}`} />
        </motion.div>
      ))}
      <motion.div className="absolute inset-0" exit={{ opacity: 0, transition: { duration: 0.3 } }}>
        <Snow />
        <button onClick={() => setPlaying(true)} disabled={playing} className="absolute inset-0 flex w-full flex-col items-center justify-center" aria-label={`A Christmas card for ${card.recipient}, from ${card.creator}. Tap to open.`}>
          <span className="relative block w-[min(76vw,46dvh,440px)]">
            <Record top={card.recipient || "You"} bottom={card.creator || "Me"} className="rounded-full shadow-lift" />
            <motion.svg viewBox="0 0 120 260" className="absolute -right-[9%] -top-[8%] h-[72%] overflow-visible" initial={false} animate={{ rotate: playing ? 24 : 0 }} transition={{ type: "spring", stiffness: 60, damping: 12 }} style={{ originX: 0.75, originY: 0.12 }} aria-hidden>
              <circle cx="90" cy="31" r="21" fill="#8a6428" /><circle cx="90" cy="31" r="14" fill="#d0a255" />
              <path d="M90 31V168L68 214" stroke="#d8b26a" strokeWidth="6" fill="none" strokeLinejoin="round" strokeLinecap="round" />
              <path d="M74 200l-16 34 13 6 16-33z" fill="#fbf5ec" />
            </motion.svg>
          </span>
          <span className="absolute inset-x-0 bottom-[max(6dvh,28px)] flex justify-center px-5">
            <span className="rounded-lg bg-card px-6 py-4 text-center text-ink shadow-lift">
              <span className="block font-display text-2xl leading-tight break-words">For {card.recipient || "you"}</span>
              <span className="mt-1 block text-[15px] text-soft">{playing ? "Here it comes" : "Tap to open your card"}</span>
            </span>
          </span>
        </button>
      </motion.div>
    </motion.div>
  );
}

const LABEL: { [K in GiftId]: string } = { memories: "Memories", song: "Our song", message: "A message" };
const COUNT = ["", "One gift", "Two gifts", "Three gifts"];
const SIZE: { [K in GiftId]: string } = { song: "w-[43%] md:w-[24%]", message: "w-[41%] md:w-[23%]", memories: "w-[66%] md:order-none md:w-[37%]" };

function Gifts({ card, gifts, opened, onOpen, onFinale }: { card: Card; gifts: GiftId[]; opened: GiftId[]; onOpen: (g: GiftId) => void; onFinale: () => void }) {
  const [opening, setOpening] = useState<GiftId | null>(null);
  const all = gifts.every((g) => opened.includes(g));
  useEffect(() => {
    if (!opening) return;
    const t = setTimeout(() => onOpen(opening), 950);
    return () => clearTimeout(t);
  }, [opening, onOpen]);
  // Small parcels stand at the back, the big box in front.
  const pile = (["song", "message", "memories"] as const).filter((g) => gifts.includes(g));
  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-3xl flex-col px-4 pb-5 pt-4">
      <Bough card={card} gifts={gifts} opened={opened} />
      <div className="mt-3 text-center sm:mt-8">
        <h1 tabIndex={-1} data-scene-title className="font-display text-[2.1rem] leading-[1.08] text-balance break-words sm:text-5xl">
          {all ? "One last thing" : `${COUNT[gifts.length]} for you, ${card.recipient}`}
        </h1>
        {all ? (
          <motion.button initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1, duration: 0.5, ease }} onClick={onFinale} className="btn-primary mt-4">
            <svg viewBox="0 0 24 24" className="size-[18px]" fill="currentColor" aria-hidden><path d="M12 21C6 16.4 2.5 13 2.5 8.6C2.5 5.6 4.8 3.5 7.5 3.5C9.4 3.5 11 4.5 12 6.2C13 4.5 14.6 3.5 16.5 3.5C19.2 3.5 21.5 5.6 21.5 8.6C21.5 13 18 16.4 12 21Z" /></svg>
            Make a wish
          </motion.button>
        ) : (
          <p className="mt-2 text-soft">{gifts.length > 1 ? "Open them in any order" : "Tap to open it"}</p>
        )}
      </div>
      <div className="mx-auto my-auto flex w-full max-w-[min(430px,44dvh)] flex-wrap md:max-w-[min(720px,76dvh)] md:flex-nowrap items-end justify-center gap-x-[5%] gap-y-2 pt-4">
        {pile.map((g, i) => (
          <motion.button key={g} disabled={opening !== null} onClick={() => setOpening(g)} className={`group relative ${SIZE[g]}`} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease, delay: 0.15 + i * 0.07 }} whileTap={{ scale: 0.98 }}>
            <GiftBox kind={g} open={opening === g || opened.includes(g)} className="block w-full" />
            <span className="mx-auto -mt-1 flex w-fit items-center gap-1.5 whitespace-nowrap text-[15px] font-medium transition-colors group-hover:text-cranberry">
              {LABEL[g]}{opened.includes(g) && <><Check size={16} strokeWidth={2} className="text-pine-soft" aria-hidden /><span className="sr-only">, opened</span></>}
            </span>
          </motion.button>
        ))}
      </div>
    </div>
  );
}

/** The whole card, exactly as the recipient sees it. `id` keeps progress on this device. */
export function CardExperience({ card, id }: { card: Card; id?: string }) {
  const [scene, setScene] = useState<Scene>("cover");
  const [opened, setOpened] = useState<GiftId[]>([]);
  const gifts = giftsIn(card);
  const root = useRef<HTMLDivElement>(null);
  const store = id ? `tinselbound:opened:${id}` : null;

  function remember(next: GiftId[]) {
    setOpened(next);
    try { if (store) localStorage.setItem(store, JSON.stringify(next)); } catch {}
  }
  function show(next: Scene) {
    setScene(next);
    window.scrollTo(0, 0);
  }
  function begin() {
    try {
      const saved = store ? JSON.parse(localStorage.getItem(store) ?? "[]") : [];
      if (Array.isArray(saved)) setOpened(gifts.filter((g) => saved.includes(g)));
    } catch {}
    show("gifts");
  }
  function open(gift: GiftId) {
    if (!opened.includes(gift)) remember([...opened, gift]);
    show(gift);
  }
  const back = () => show("gifts");

  // Move keyboard and screen reader focus along with the scene.
  useEffect(() => {
    if (scene === "cover") return;
    const t = setTimeout(() => root.current?.querySelector<HTMLElement>("[data-scene-title]")?.focus({ preventScroll: true }), 400);
    return () => clearTimeout(t);
  }, [scene]);

  return (
    <MotionConfig reducedMotion="user">
      <div ref={root} className="min-h-dvh overflow-x-clip">
        <AnimatePresence>{scene === "cover" && <Cover card={card} onStart={begin} />}</AnimatePresence>
        {scene !== "cover" && (
          <motion.main key={scene} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.35 }}>
            {scene === "gifts" && <Gifts card={card} gifts={gifts} opened={opened} onOpen={open} onFinale={() => show("finale")} />}
            {scene === "memories" && <MemoriesScene card={card} onBack={back} />}
            {scene === "song" && <SongScene card={card} onBack={back} />}
            {scene === "message" && <MessageScene card={card} onBack={back} />}
            {scene === "finale" && <Finale card={card} onBack={back} onReplay={() => { remember([]); show("cover"); }} />}
          </motion.main>
        )}
      </div>
    </MotionConfig>
  );
}
