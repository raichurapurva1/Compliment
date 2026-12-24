"use client";

import { useEffect, useRef } from "react";

/** Slow snowfall. Still under reduced motion, and paused while the tab is hidden. */
export function Snow({ count = 46 }: { count?: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext("2d")!;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let w = 0, h = 0, frame = 0, last = performance.now();
    const flakes = Array.from({ length: count }, () => ({
      x: Math.random(), y: Math.random(), r: 0.8 + Math.random() * 2, drift: Math.random() * 6.28, speed: 16 + Math.random() * 26,
    }));
    const draw = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = "#fdf8f0";
      for (const f of flakes) {
        f.y += (f.speed * dt) / h;
        if (f.y > 1.02) { f.y = -0.02; f.x = Math.random(); }
        ctx.globalAlpha = 0.25 + f.r * 0.2;
        ctx.beginPath();
        ctx.arc(f.x * w + Math.sin(now / 1900 + f.drift) * 12, f.y * h, f.r, 0, 6.29);
        ctx.fill();
      }
      if (!still) frame = requestAnimationFrame(draw);
    };
    const resize = () => {
      const ratio = Math.min(devicePixelRatio, 2);
      w = canvas.clientWidth; h = canvas.clientHeight;
      canvas.width = w * ratio; canvas.height = h * ratio;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      if (still) draw(performance.now());
    };
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    resize();
    if (!still) frame = requestAnimationFrame(draw);
    return () => { cancelAnimationFrame(frame); observer.disconnect(); };
  }, [count]);
  return <canvas ref={ref} aria-hidden className="pointer-events-none absolute inset-0 size-full" />;
}
