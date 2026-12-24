const fit = (name: string, max: number, room: number) => Math.min(max, room / Math.max(name.length * 0.56, 1)).toFixed(1);

/** A pressed record. The disc turns, the light on it stays still. */
export function Record({ top, bottom, spinning = true, className = "" }: { top: string; bottom: string; spinning?: boolean; className?: string }) {
  return (
    <div className={`relative aspect-square ${className}`}>
      <svg viewBox="0 0 400 400" className="spin-record block size-full" data-paused={!spinning} aria-hidden>
        <circle cx="200" cy="200" r="199" fill="#17110f" />
        {Array.from({ length: 21 }, (_, i) => (
          <circle key={i} cx="200" cy="200" r={96 + i * 4.8} fill="none" stroke={i % 6 === 5 ? "#0a0706" : "#332824"} strokeWidth={i % 6 === 5 ? 3.4 : 0.9} />
        ))}
        <circle cx="200" cy="200" r="84" fill="#9e1b32" />
        <circle cx="200" cy="200" r="77" fill="none" stroke="#f4ddd3" strokeOpacity=".55" strokeWidth="1" />
        <g fill="#fbf5ec" textAnchor="middle">
          <text x="200" y="174" style={{ fontFamily: "var(--font-display)", fontSize: `${fit(top, 27, 128)}px` }}>{top}</text>
          <text x="200" y="244" style={{ fontFamily: "var(--font-display)", fontSize: `${fit(bottom, 27, 128)}px` }}>{bottom}</text>
          <text x="160" y="205" style={{ fontFamily: "var(--font-sans)", fontSize: "9px" }} fillOpacity=".8">Side A</text>
          <text x="240" y="205" style={{ fontFamily: "var(--font-sans)", fontSize: "9px" }} fillOpacity=".8">33⅓</text>
        </g>
        <circle cx="200" cy="200" r="7" fill="#fbf5ec" />
        <circle cx="200" cy="200" r="7" fill="none" stroke="#5c0f1f" strokeWidth="1.5" />
      </svg>
      <div
        aria-hidden
        className="absolute inset-0 rounded-full"
        style={{
          background:
            "conic-gradient(from 18deg, rgb(255 255 255 / 0) 0deg, rgb(255 255 255 / .17) 24deg, rgb(255 255 255 / 0) 52deg, rgb(255 255 255 / 0) 180deg, rgb(255 255 255 / .12) 206deg, rgb(255 255 255 / 0) 234deg)",
          mask: "radial-gradient(circle, transparent 42.5%, #000 43%)",
        }}
      />
    </div>
  );
}
