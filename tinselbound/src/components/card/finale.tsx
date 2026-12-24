"use client";

import { motion } from "motion/react";
import { RotateCcw } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { filledWishes, type Card } from "@/lib/card";
import { Snow } from "./snow";
import { TinselBurst } from "./tinsel";

const HEART = "M100 176C60 146 14 112 14 66C14 36 36 18 60 18C78 18 92 28 100 44C108 28 122 18 140 18C164 18 186 36 186 66C186 112 140 146 100 176Z";
const HOLD_MS = 2200;

export function Finale({ card, onBack, onReplay }: { card: Card; onBack: () => void; onReplay: () => void }) {
  const [done, setDone] = useState(false);
  const [holding, setHolding] = useState(false);
  const level = useRef(0);
  const fill = useRef<SVGGElement>(null);
  const wishes = filledWishes(card);

  // Fills while held, drains gently when let go.
  useEffect(() => {
    if (done) return;
    let frame = 0, last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(now - last, 60);
      last = now;
      level.current = Math.max(0, Math.min(1, level.current + (holding ? dt : -dt * 0.7) / HOLD_MS));
      fill.current?.setAttribute("transform", `translate(${(-(now / 14) % 100).toFixed(1)} ${(182 - level.current * 176).toFixed(1)})`);
      if (level.current >= 1) {
        navigator.vibrate?.(40);
        setDone(true);
      } else if (holding || level.current > 0) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [holding, done]);

  const release = () => setHolding(false);
  return (
    <div className="on-pine wrap-pine relative flex min-h-dvh flex-col items-center justify-center overflow-hidden px-6 py-16 text-center text-paper">
      <div className="absolute inset-0 bg-pine/70" aria-hidden />
      <Snow />
      {!done ? (
        <div className="relative flex flex-col items-center">
          <button
            className="no-press rounded-full"
            aria-label="Press and hold to make your wish"
            onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); setHolding(true); }}
            onPointerUp={release} onPointerCancel={release} onLostPointerCapture={release} onBlur={release}
            onContextMenu={(e) => e.preventDefault()}
            onKeyDown={(e) => { if (e.key === " " || e.key === "Enter") { e.preventDefault(); setHolding(true); } }}
            onKeyUp={release}
          >
            <motion.svg viewBox="0 -34 200 220" className="h-72 w-64 overflow-visible" animate={{ scale: holding ? 1.05 : 1 }} transition={{ type: "spring", stiffness: 120, damping: 14 }} aria-hidden>
              <clipPath id="heart"><path d={HEART} /></clipPath>
              <path d="M100-600V14" stroke="#b98a3e" strokeWidth="1.5" />
              <rect x="90" y="12" width="20" height="16" rx="3" fill="#b98a3e" />
              <path d={HEART} fill="#0f2a21" />
              <g clipPath="url(#heart)">
                <g ref={fill} transform="translate(0 182)">
                  <path d="M-20 0Q5-12 30 0T80 0T130 0T180 0T230 0T280 0T330 0V240H-20Z" fill="#c42a45" />
                  <path d="M-20 8Q5 0 30 8T80 8T130 8T180 8T230 8T280 8T330 8V240H-20Z" fill="#9e1b32" />
                </g>
              </g>
              <path d={HEART} fill="none" stroke="#f4ddd3" strokeWidth="2.5" />
              <path d="M34 62C35 46 45 36 58 35" stroke="#fff" strokeOpacity=".7" strokeWidth="5" strokeLinecap="round" fill="none" />
            </motion.svg>
          </button>
          <h1 tabIndex={-1} data-scene-title className="mt-6 max-w-md font-display text-4xl text-balance sm:text-5xl">Think of a wish for next year</h1>
          <p className="mt-3 text-lg text-paper/85">{holding ? "Keep holding" : "Press and hold the heart"}</p>
        </div>
      ) : (
        <>
          <TinselBurst />
          <div className="relative w-full max-w-md">
            {wishes.length > 0 && <p className="text-paper/85">{wishes.length === 1 ? "One wish" : `${["", "", "Two", "Three"][wishes.length]} wishes`} for next year</p>}
            <ul className="mt-6 space-y-4">
              {wishes.map((wish, i) => (
                <motion.li key={i} initial={{ y: 260, opacity: 0, rotate: i % 2 ? 7 : -7 }} animate={{ y: 0, opacity: 1, rotate: [-1.5, 1.2, -0.8][i] }} transition={{ type: "spring", stiffness: 48, damping: 13, delay: 0.5 + i * 0.55 }} className="relative flex min-h-20 items-center rounded-r-lg bg-card py-4 pl-14 pr-6 text-left text-ink shadow-lift [clip-path:polygon(20px_0,100%_0,100%_100%,20px_100%,0_calc(100%-20px),0_20px)]">
                  <span className="absolute left-5 top-1/2 size-4 -translate-y-1/2 rounded-full border-3 border-brass bg-pine" aria-hidden />
                  <span className="min-w-0 font-hand text-xl leading-snug break-words">{wish}</span>
                </motion.li>
              ))}
            </ul>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.8, delay: 0.8 + wishes.length * 0.55 }}>
              <h1 tabIndex={-1} className="mt-12 font-display text-5xl leading-[1.05] text-balance break-words">Merry Christmas, {card.recipient}</h1>
              <p className="mt-4 font-hand text-2xl text-blush">from {card.creator}</p>
              <div className="mt-10 flex flex-wrap justify-center gap-3">
                <button onClick={onReplay} className="btn-cream"><RotateCcw size={18} strokeWidth={1.5} /> Open it again</button>
                <button onClick={onBack} className="btn border border-paper/30 text-paper hover:border-paper/60">Back to the gifts</button>
              </div>
            </motion.div>
          </div>
        </>
      )}
    </div>
  );
}
