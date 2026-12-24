"use client";

import { motion } from "motion/react";
import type { GiftId } from "@/lib/card";

type Look = { w: number; h: number; lid: number; paper: string; shade: string; mark: string; ribbon: string; ribbonShade: string; pattern: "stripe" | "sprig" | "dot" };
const LOOKS: Record<GiftId, Look> = {
  memories: { w: 210, h: 120, lid: 34, paper: "#9e1b32", shade: "#7a1226", mark: "#b8384e", ribbon: "#f6e9d8", ribbonShade: "#dcc4a8", pattern: "stripe" },
  song: { w: 132, h: 132, lid: 28, paper: "#17392e", shade: "#0f2a21", mark: "#356552", ribbon: "#d0a255", ribbonShade: "#a87c35", pattern: "sprig" },
  message: { w: 122, h: 92, lid: 28, paper: "#f0cfc2", shade: "#ddb0a0", mark: "#fbf0e8", ribbon: "#17392e", ribbonShade: "#0f2a21", pattern: "dot" },
};

function Pattern({ id, look }: { id: string; look: Look }) {
  if (look.pattern === "stripe")
    return <pattern id={id} width="16" height="16" patternUnits="userSpaceOnUse"><rect width="16" height="16" fill={look.paper} /><rect width="3" height="16" fill={look.mark} /></pattern>;
  if (look.pattern === "dot")
    return <pattern id={id} width="18" height="18" patternUnits="userSpaceOnUse"><rect width="18" height="18" fill={look.paper} /><circle cx="5" cy="5" r="2.2" fill={look.mark} /><circle cx="14" cy="14" r="2.2" fill={look.mark} /></pattern>;
  return (
    <pattern id={id} width="30" height="32" patternUnits="userSpaceOnUse">
      <rect width="30" height="32" fill={look.paper} />
      <path d="M8 4v14M8 8l-4-4M8 8l4-4M8 13l-5-4M8 13l5-4M23 18v13M23 22l-4-4M23 22l4-4M23 27l-5-4M23 27l5-4" stroke={look.mark} strokeWidth="1.4" strokeLinecap="round" fill="none" />
    </pattern>
  );
}

function Bow({ look }: { look: Look }) {
  return (
    <g stroke={look.ribbonShade} strokeWidth="1.2" strokeLinejoin="round">
      <path d="M-4 0C-14 14-24 20-32 32l10-1 5 8C-10 26-4 14 2 2Z" fill={look.ribbon} />
      <path d="M4 0C12 14 20 18 30 30l-10 1-3 8C10 26 4 14-2 2Z" fill={look.ribbon} />
      <path d="M0-2C-16-32-50-36-52-16C-53 2-22 6 0 0Z" fill={look.ribbon} />
      <path d="M0-2C16-32 50-36 52-16C53 2 22 6 0 0Z" fill={look.ribbon} />
      <path d="M-6-3C-20-18-38-22-41-14C-42-6-22-2-6-1Z" fill={look.ribbonShade} stroke="none" />
      <path d="M6-3C20-18 38-22 41-14C42-6 22-2 6-1Z" fill={look.ribbonShade} stroke="none" />
      <rect x="-9" y="-10" width="18" height="17" rx="6" fill={look.ribbon} />
    </g>
  );
}

const TOP = 58;
export const giftRatio = (kind: GiftId) => { const l = LOOKS[kind]; return (l.w + 24) / (TOP + l.lid + l.h + 10); };

/** A wrapped box. When open, the lid sits askew with tissue paper showing. */
export function GiftBox({ kind, open, className = "" }: { kind: GiftId; open: boolean; className?: string }) {
  const look = LOOKS[kind];
  const { w, h, lid } = look;
  const id = `wrap-${kind}`;
  const cx = w / 2 + 12;
  const band = kind === "memories" ? 24 : 18;
  const tissue = Array.from({ length: 9 }, (_, i) => `L${(20 + ((w - 16) / 8) * i).toFixed(1)} ${TOP + lid - (i % 2 ? 24 : 9) - (i % 3) * 4}`).join("");
  return (
    <svg viewBox={`0 0 ${w + 24} ${TOP + lid + h + 10}`} className={`overflow-visible ${className}`} aria-hidden>
      <defs><Pattern id={id} look={look} /></defs>
      <ellipse cx={cx} cy={TOP + lid + h + 1} rx={w / 2 + 8} ry="7" fill="#2a1a18" opacity=".16" />
      <motion.path d={`M20 ${TOP + lid + 6}${tissue}L${w + 4} ${TOP + lid + 6}Z`} fill="#fffaf2" stroke="#e6d3c3" initial={false} animate={{ y: open ? 0 : 26 }} transition={{ type: "spring", stiffness: 160, damping: 16 }} />
      <rect x="18" y={TOP + lid - 2} width={w - 12} height={h} rx="3" fill={`url(#${id})`} />
      <rect x={w * 0.74 + 12} y={TOP + lid - 2} width={w * 0.26 - 6} height={h} fill={look.shade} opacity=".28" />
      <rect x={cx - band / 2} y={TOP + lid - 2} width={band} height={h} fill={look.ribbon} />
      <path d={`M${cx - band / 2 + 2.5} ${TOP + lid}v${h - 2}M${cx + band / 2 - 2.5} ${TOP + lid}v${h - 2}`} stroke={look.ribbonShade} strokeWidth="1" />
      <rect x="18" y={TOP + lid - 2} width={w - 12} height="9" fill="#2a1a18" opacity=".2" />
      <motion.g
        initial={false}
        animate={open ? { y: [0, -58, -17], rotate: [0, -20, -11], x: [0, -14, -8] } : { y: 0, rotate: 0, x: 0 }}
        transition={open ? { duration: 0.85, times: [0, 0.45, 1], ease: [0.22, 1, 0.36, 1] } : { duration: 0.3 }}
        style={{ originX: 0, originY: 1 }}
      >
        <rect x="12" y={TOP} width={w} height={lid} rx="4" fill={`url(#${id})`} />
        <rect x="12" y={TOP} width={w} height="4" rx="2" fill="#fff" opacity=".18" />
        <rect x={w * 0.74 + 12} y={TOP} width={w * 0.26} height={lid} rx="4" fill={look.shade} opacity=".28" />
        <rect x={cx - band / 2} y={TOP} width={band} height={lid} fill={look.ribbon} />
        <path d={`M${cx - band / 2 + 2.5} ${TOP}v${lid}M${cx + band / 2 - 2.5} ${TOP}v${lid}`} stroke={look.ribbonShade} strokeWidth="1" />
        <g transform={`translate(${cx} ${TOP - 2}) scale(${kind === "memories" ? 1.15 : 0.95})`}><Bow look={look} /></g>
      </motion.g>
    </svg>
  );
}
