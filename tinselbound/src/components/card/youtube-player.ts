"use client";

import { useEffect, useRef, useState } from "react";

type YTPlayer = {
  playVideo(): void; pauseVideo(): void; loadVideoById(id: string): void; destroy(): void;
};
type YTNamespace = {
  Player: new (el: HTMLElement, options: {
    host?: string; videoId: string; width: string; height: string; playerVars: Record<string, string | number>;
    events: { onReady(): void; onStateChange(e: { data: number }): void; onError(): void };
  }) => YTPlayer;
};
declare global { interface Window { YT?: YTNamespace; onYouTubeIframeAPIReady?: () => void } }

let api: Promise<YTNamespace> | null = null;
function loadApi() {
  api ??= new Promise<YTNamespace>((resolve, reject) => {
    if (window.YT?.Player) return resolve(window.YT);
    window.onYouTubeIframeAPIReady = () => resolve(window.YT!);
    const script = document.createElement("script");
    script.src = "https://www.youtube.com/iframe_api";
    script.onerror = () => { api = null; reject(new Error("blocked")); };
    document.head.append(script);
  });
  return api;
}

export type PlayerStatus = "loading" | "ready" | "playing" | "paused" | "blocked" | "failed";

/** YouTube's official player with our own controls. The video itself stays visible, as YouTube requires. */
export function useYouTube(firstVideo: string) {
  const frame = useRef<HTMLDivElement>(null);
  const player = useRef<YTPlayer | null>(null);
  const nudge = useRef<ReturnType<typeof setTimeout>>(undefined);
  const wanted = useRef<string | false>(false);
  const [status, setStatus] = useState<PlayerStatus>("loading");

  useEffect(() => {
    let gone = false;
    const giveUp = setTimeout(() => setStatus((s) => (s === "loading" ? "failed" : s)), 9000);
    loadApi().then((YT) => {
      if (gone || !frame.current) return;
      const slot = document.createElement("div");
      frame.current.replaceChildren(slot);
      const made: YTPlayer = new YT.Player(slot, {
        host: "https://www.youtube-nocookie.com", videoId: firstVideo, width: "100%", height: "100%",
        playerVars: { playsinline: 1, rel: 0, origin: location.origin },
        events: {
          onReady() {
            player.current = made;
            setStatus("ready");
            // A tap that came in before the player was ready
            if (wanted.current) made.loadVideoById(wanted.current);
          },
          onStateChange({ data }) {
            if (data === 1) { clearTimeout(nudge.current); setStatus("playing"); }
            else if (data === 2 || data === 0) setStatus("paused");
          },
          onError: () => setStatus("failed"),
        },
      });
    }).catch(() => !gone && setStatus("failed"));
    return () => {
      gone = true;
      clearTimeout(giveUp);
      clearTimeout(nudge.current);
      player.current?.destroy();
      player.current = null;
    };
  }, [firstVideo]);

  // Some phones refuse to start sound from our button. Then we point at the video itself.
  const expectPlay = () => {
    clearTimeout(nudge.current);
    nudge.current = setTimeout(() => setStatus((s) => (s === "ready" || s === "paused" ? "blocked" : s)), 3500);
  };
  return {
    frame, status,
    play(id: string) { wanted.current = id; if (player.current) { player.current.playVideo(); expectPlay(); } },
    pause() { wanted.current = false; clearTimeout(nudge.current); player.current?.pauseVideo(); },
    switchTo(id: string) { wanted.current = id; if (player.current) { player.current.loadVideoById(id); expectPlay(); } },
  };
}
