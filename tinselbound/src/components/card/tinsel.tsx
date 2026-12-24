"use client";

import { useEffect, useRef } from "react";

const COLORS = ["#d4405a", "#e3b768", "#f4ddd3", "#6fa287", "#fbf5ec"];

/** One burst of cut tinsel from the middle of the screen. Skipped under reduced motion. */
export function TinselBurst() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const canvas = ref.current!;
    const ctx = canvas.getContext("2d")!;
    const ratio = Math.min(devicePixelRatio, 2);
    const w = canvas.clientWidth, h = canvas.clientHeight;
    canvas.width = w * ratio; canvas.height = h * ratio;
    ctx.scale(ratio, ratio);
    const bits = Array.from({ length: 130 }, (_, i) => {
      const angle = -Math.PI / 2 + (Math.random() - 0.5) * 2.5;
      const v = 280 + Math.random() * 520;
      return {
        x: w / 2, y: h * 0.45, vx: Math.cos(angle) * v * 0.75, vy: Math.sin(angle) * v, a: Math.random() * 6.28, va: (Math.random() - 0.5) * 12,
        len: 8 + Math.random() * 16, wide: 2 + Math.random() * 3, color: COLORS[i % COLORS.length], star: i % 7 === 0,
      };
    });
    let frame = 0, last = performance.now();
    const begin = last;
    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.04);
      last = now;
      ctx.clearRect(0, 0, w, h);
      for (const b of bits) {
        b.vx *= 1 - 1.3 * dt;
        b.vy = Math.min(b.vy + 520 * dt, 170);
        b.x += b.vx * dt; b.y += b.vy * dt; b.a += b.va * dt;
        ctx.save();
        ctx.translate(b.x, b.y);
        ctx.rotate(b.a);
        ctx.fillStyle = b.color;
        if (b.star) {
          ctx.beginPath();
          for (let i = 0; i < 8; i++) {
            const r = i % 2 ? 2.4 : 8;
            ctx.lineTo(Math.cos((i * Math.PI) / 4) * r, Math.sin((i * Math.PI) / 4) * r);
          }
          ctx.fill();
        } else {
          ctx.scale(1, Math.cos(b.a * 1.7));
          ctx.fillRect(-b.len / 2, -b.wide / 2, b.len, b.wide);
        }
        ctx.restore();
      }
      if (now - begin < 7000) frame = requestAnimationFrame(tick);
      else ctx.clearRect(0, 0, w, h);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, []);
  return <canvas ref={ref} aria-hidden className="pointer-events-none fixed inset-0 z-20 size-full" />;
}
