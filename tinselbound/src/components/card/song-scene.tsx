"use client";

import { motion } from "motion/react";
import { ExternalLink, Pause, Play } from "lucide-react";
import { useState } from "react";
import type { Card } from "@/lib/card";
import { thumbnail } from "@/lib/youtube";
import { Record } from "./record";
import { SceneShell } from "./scenes";
import { useYouTube } from "./youtube-player";

export function SleeveArt({ videoId, title, artist }: { videoId: string; title: string; artist: string }) {
  return (
    <div className="flex size-full flex-col bg-pine p-4 text-paper">
      <div className="relative min-h-0 flex-1 overflow-hidden bg-pine-soft">
        <img src={thumbnail(videoId)} alt="" className="absolute inset-0 size-full scale-[1.36] object-cover" onError={(e) => (e.currentTarget.style.visibility = "hidden")} />
      </div>
      <p className="mt-3 line-clamp-2 font-display text-lg leading-tight">{title}</p>
      {artist && <p className="mt-1 truncate text-[13px] text-paper/75">{artist}</p>}
    </div>
  );
}

export function SongScene({ card, onBack }: { card: Card; onBack: () => void }) {
  const [index, setIndex] = useState(0);
  const [first] = useState(card.songs[0].videoId);
  const { frame, status, play, pause, switchTo } = useYouTube(first);
  const song = card.songs[index];
  const playing = status === "playing";
  const watchUrl = `https://www.youtube.com/watch?v=${song.videoId}`;

  function choose(i: number) {
    if (i === index) return playing ? pause() : play(song.videoId);
    setIndex(i);
    switchTo(card.songs[i].videoId);
  }

  return (
    <SceneShell title={card.songs.length > 1 ? "Our songs" : "Our song"} onBack={onBack}>
      <div className="mx-auto mt-10 grid max-w-3xl items-center gap-10 md:grid-cols-2 md:gap-14">
        <div className="relative mx-auto aspect-square w-[68%] max-w-[300px] -translate-x-[14%] md:w-full md:-translate-x-[10%]">
          <motion.div className="absolute inset-[3%]" initial={false} animate={{ x: playing ? "46%" : "10%" }} transition={{ type: "spring", stiffness: 60, damping: 15 }}>
            <Record top={card.recipient} bottom={card.creator} spinning={playing} />
          </motion.div>
          <div className="absolute inset-0 overflow-hidden rounded-[3px] shadow-lift"><SleeveArt {...song} /></div>
          <button onClick={() => (playing ? pause() : play(song.videoId))} disabled={status === "failed"} aria-label={playing ? `Pause ${song.title}` : `Play ${song.title}`} className="absolute left-1/2 top-[38%] grid size-18 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-cranberry text-white shadow-lift transition-[background-color,transform] duration-150 hover:bg-cranberry-deep active:scale-[0.97] disabled:hidden">
            {playing ? <Pause size={26} strokeWidth={1.5} fill="currentColor" /> : <Play size={26} strokeWidth={1.5} fill="currentColor" className="ml-1" />}
          </button>
        </div>
        <div>
          {card.songs.length > 1 && (
            <ol className="mb-6 divide-y divide-line border-y border-line">
              {card.songs.map((s, i) => (
                <li key={s.videoId}>
                  <button onClick={() => choose(i)} aria-current={i === index} className={`flex min-h-14 w-full items-center gap-4 py-2 text-left transition-colors ${i === index ? "text-cranberry" : "hover:text-cranberry"}`}>
                    <span className="w-6 shrink-0 text-sm text-soft">A{i + 1}</span>
                    <span className="min-w-0 flex-1"><span className="block truncate font-medium">{s.title}</span><span className="block truncate text-sm text-soft">{s.artist}</span></span>
                    {i === index && playing ? <Pause size={18} strokeWidth={1.5} /> : <Play size={18} strokeWidth={1.5} />}
                  </button>
                </li>
              ))}
            </ol>
          )}
          <div className={`rounded-lg bg-[#fffdf9] p-2 shadow-paper ${status === "failed" ? "hidden" : ""}`}><div ref={frame} className="aspect-video overflow-hidden rounded-[4px] bg-pine-deep [&_iframe]:size-full" /></div>
          <p aria-live="polite" className="mt-3 min-h-6 text-[15px] text-soft">
            {status === "blocked" && "Your phone wants one more tap. Press play on the video."}
            {status === "failed" && "The song can't play on this page."}
          </p>
          {(status === "failed" || status === "blocked") && (
            <a href={watchUrl} target="_blank" rel="noreferrer" className="btn-quiet mt-2">Listen on YouTube <ExternalLink size={16} strokeWidth={1.5} /></a>
          )}
        </div>
      </div>
    </SceneShell>
  );
}
