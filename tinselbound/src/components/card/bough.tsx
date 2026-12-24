"use client";

import { motion } from "motion/react";
import { filledMoments, photoUrl, type Card, type GiftId } from "@/lib/card";
import { Record } from "./record";
import { initialOf, Seal } from "./seal";

// The branch is drawn once from a seeded sequence so server and browser agree.
const W = 640;
const sag = (t: number) => 26 + 58 * (1 - (2 * t - 1) ** 2);
function needles() {
  let seed = 11;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const layers = ["", "", ""];
  for (let i = 0; i < 620; i++) {
    const t = 0.03 + 0.94 * rnd();
    const x = 20 + t * 600;
    const y = sag(t);
    const taper = Math.min(1, Math.min(t, 1 - t) * 7 + 0.35);
    const angle = (rnd() - 0.5) * 2.9 + (rnd() < 0.5 ? Math.PI / 2 : -Math.PI / 2);
    const len = (16 + rnd() * 20) * taper;
    layers[i % 3] += `M${x.toFixed(1)} ${y.toFixed(1)}l${(Math.cos(angle) * len).toFixed(1)} ${(Math.sin(angle) * len).toFixed(1)}`;
  }
  return layers;
}
const LAYERS = needles();
const BERRIES = [0.12, 0.17, 0.36, 0.41, 0.6, 0.65, 0.84, 0.89];
const HOOKS: { [n: number]: number[] } = { 1: [0.5], 2: [0.33, 0.67], 3: [0.24, 0.5, 0.76] };

function KnotBow({ x, flip }: { x: number; flip?: boolean }) {
  return (
    <g transform={`translate(${x} 22) scale(${flip ? -0.85 : 0.85} .85)`} fill="#9e1b32" stroke="#7a1226" strokeWidth="1.2">
      <path d="M-3 0C-12 22-14 44-22 66l13-5 8 10C4 44 4 20 3 0Z" /><path d="M3 0C14 18 20 36 32 52L18 54l-2 12C6 44-2 20-3 0Z" />
      <path d="M0-2C-16-32-46-34-48-14C-49 4-20 6 0 0Z" /><path d="M0-2C16-32 46-34 48-14C49 4 20 6 0 0Z" /><rect x="-9" y="-10" width="18" height="17" rx="6" />
    </g>
  );
}

function Ornament({ gift, card }: { gift: GiftId; card: Card }) {
  if (gift === "song") return <Record top="" bottom="" spinning={false} className="size-full" />;
  if (gift === "message") return <Seal initial={initialOf(card.creator)} className="size-full" />;
  const photo = filledMoments(card).find((m) => m.photo)?.photo;
  return (
    <div className="size-full overflow-hidden rounded-full border-3 border-brass bg-blush">
      {photo && <img src={photoUrl(photo)} alt="" className="size-full object-cover" />}
    </div>
  );
}

/** The garland. Each opened gift leaves an ornament hanging on it. */
export function Bough({ card, gifts, opened }: { card: Card; gifts: GiftId[]; opened: GiftId[] }) {
  return (
    <div className="relative mx-auto w-full max-w-[640px]" style={{ aspectRatio: `${W} / 230` }} role="img" aria-label={`A pine garland with ${opened.length} of ${gifts.length} ornaments hung`}>
      <svg viewBox={`0 0 ${W} 230`} className="absolute inset-0 size-full overflow-visible" aria-hidden>
        <path d="M20 26Q320 142 620 26" stroke="#4a3426" strokeWidth="6" fill="none" strokeLinecap="round" />
        {LAYERS.map((d, i) => <path key={i} d={d} stroke={["#0f2a21", "#1f4a3b", "#3b6e57"][i]} strokeWidth={2.6 - i * 0.4} strokeLinecap="round" fill="none" />)}
        {BERRIES.map((t, i) => <g key={t}><circle cx={20 + t * 600} cy={sag(t) + (i % 2 ? 9 : -6)} r="6" fill="#9e1b32" /><circle cx={18.4 + t * 600} cy={sag(t) + (i % 2 ? 7 : -8)} r="1.7" fill="#e79aa6" /></g>)}
        <KnotBow x={26} /><KnotBow x={614} flip />
      </svg>
      {gifts.map((gift, i) => {
        const t = HOOKS[gifts.length][i];
        const hung = opened.includes(gift);
        const place = { left: `${((20 + t * 600) / W) * 100}%`, top: `${((sag(t) + 6) / 230) * 100}%` };
        return (
          <div key={gift} className="absolute w-[16%] -translate-x-1/2" style={place} aria-hidden>
            {hung ? (
              <motion.div className="origin-top" initial={{ rotate: i % 2 ? 26 : -26, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} transition={{ rotate: { type: "spring", stiffness: 42, damping: 3.2, delay: 0.25 + i * 0.12 }, opacity: { duration: 0.25, delay: 0.25 + i * 0.12 } }}>
                <div className="mx-auto h-5 w-px bg-brass sm:h-8" />
                <div className="mx-auto -mb-0.5 h-1.5 w-3 rounded-t-sm bg-brass" />
                <div className="aspect-square drop-shadow-[0_6px_6px_rgb(42_26_24/0.28)]"><Ornament gift={gift} card={card} /></div>
              </motion.div>
            ) : (
              <svg viewBox="0 0 20 40" className="mx-auto h-9 sm:h-14"><path d="M10 0V24M10 24a5 5 0 1 0 5 5" stroke="#b98a3e" strokeWidth="1.8" fill="none" strokeLinecap="round" /></svg>
            )}
          </div>
        );
      })}
    </div>
  );
}
