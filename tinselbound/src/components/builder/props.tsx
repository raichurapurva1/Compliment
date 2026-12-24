"use client";

import { filledWishes, type Card } from "@/lib/card";
import { PolaroidFront } from "@/components/card/polaroid";
import { Record } from "@/components/card/record";
import { initialOf, Seal } from "@/components/card/seal";
import { SleeveArt } from "@/components/card/song-scene";

/** The piece of the card being worked on, updating as you type. Desktop only. */
export function StepProp({ card, step }: { card: Card; step: number }) {
  if (step === 0) return <Record top={card.recipient || "Them"} bottom={card.creator || "You"} className="w-80 rounded-full shadow-lift" />;
  if (step === 1) {
    const last = card.moments.findLastIndex((m) => m.photo || m.title || m.caption);
    const m = card.moments[Math.max(last, 0)];
    return <PolaroidFront photo={m.photo} title={m.title || "Your title"} caption={m.caption || "Your caption, in handwriting"} className="w-72 -rotate-2" />;
  }
  if (step === 2) {
    const song = card.songs[0];
    return (
      <div className="relative w-64 -translate-x-10">
        <Record top={card.recipient || "Them"} bottom={card.creator || "You"} spinning={Boolean(song)} className="absolute left-[38%] top-[3%] w-[94%]" />
        <div className="relative aspect-square overflow-hidden rounded-[3px] shadow-lift"><SleeveArt videoId={song?.videoId ?? ""} title={song?.title || "Your song"} artist={song?.artist ?? ""} /></div>
      </div>
    );
  }
  if (step === 3)
    return (
      <div className="relative w-80 rotate-1 rounded-[4px] bg-card px-8 pb-16 pt-8 font-hand shadow-lift">
        <p className="line-clamp-[12] whitespace-pre-wrap break-words text-[15px] leading-relaxed">{card.letter || `Dear ${card.recipient || "you"},`}</p>
        <Seal initial={initialOf(card.creator)} className="absolute -bottom-7 right-8 size-20" />
      </div>
    );
  if (step === 4) {
    const shown = card.photos.slice(-3);
    return (
      <div className="relative h-80 w-80">
        {(shown.length ? shown : [{ photo: "", caption: "" }]).map((p, i) => (
          <PolaroidFront key={p.photo} photo={p.photo} caption={p.caption} className={`absolute w-52 ${["left-0 top-0 -rotate-6", "right-0 top-10 rotate-3", "left-10 top-24 -rotate-1"][i]}`} />
        ))}
      </div>
    );
  }
  const wishes = filledWishes(card);
  return (
    <ul className="w-80 space-y-4">
      {(wishes.length ? wishes : ["Your first wish"]).map((w, i) => (
        <li key={i} className={`flex min-h-20 items-center rounded-r-lg bg-card py-4 pl-14 pr-6 font-hand text-lg leading-snug [clip-path:polygon(20px_0,100%_0,100%_100%,20px_100%,0_calc(100%-20px),0_20px)] ${["-rotate-1", "rotate-1", "-rotate-[0.5deg]"][i]}`}><span className="min-w-0 break-words">{w}</span></li>
      ))}
    </ul>
  );
}
