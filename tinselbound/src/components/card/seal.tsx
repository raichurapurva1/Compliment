import { useId } from "react";

const WAX = "M60 5C75 1 85 11 97 16C111 22 114 36 113 49C112 60 119 70 112 83C106 95 94 97 84 106C74 115 62 112 50 114C37 116 27 107 19 98C10 89 4 79 6 65C8 54 3 44 9 32C15 20 28 19 38 11C45 6 52 7 60 5Z";
const CRACK = "M62 -6L54 26L68 48L52 70L65 92L57 126";

/** Pressed wax. `half` draws one side of the crack so the seal can break in two. */
export function Seal({ initial, half, className = "" }: { initial: string; half?: "left" | "right"; className?: string }) {
  const id = useId();
  const side = half === "left" ? "L-10 126L-10 -6Z" : "L130 126L130 -6Z";
  return (
    <svg viewBox="0 0 120 120" className={className} aria-hidden>
      {half && <clipPath id={id}><path d={CRACK + side} /></clipPath>}
      <g clipPath={half ? `url(#${id})` : undefined}>
        <path d={WAX} fill="#7a1226" />
        <path d={WAX} fill="#9e1b32" transform="translate(1.5 .5) scale(.965)" />
        <circle cx="60" cy="60" r="39" fill="#8c162b" />
        <path d="M24 74A39 39 0 0 1 74 24" fill="none" stroke="#5e0d1d" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M97 47A39 39 0 0 1 48 97" fill="none" stroke="#cf5a6e" strokeWidth="2" strokeLinecap="round" />
        <text x="60" y="62" textAnchor="middle" dominantBaseline="central" fill="#6a0f20" style={{ fontFamily: "var(--font-display)", fontSize: 44 }}>{initial}</text>
        <text x="60.8" y="63" textAnchor="middle" dominantBaseline="central" fill="#c44a5f" style={{ fontFamily: "var(--font-display)", fontSize: 44 }}>{initial}</text>
        <path d="M22 34Q30 22 44 17" fill="none" stroke="#e08a98" strokeWidth="4" strokeLinecap="round" opacity=".7" />
      </g>
    </svg>
  );
}

export const initialOf = (name: string) => Array.from(name.trim())[0]?.toUpperCase() ?? "✻";
