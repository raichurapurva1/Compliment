import { Check } from "lucide-react";

/** Progress as a ribbon pulled along a rail, with a knot at every step. */
export function RibbonProgress({ steps, current, onSelect }: { steps: readonly string[]; current: number; onSelect: (i: number) => void }) {
  return (
    <nav aria-label="Steps">
      <p className="mb-3 text-sm text-soft">Step {current + 1} of {steps.length}</p>
      <div className="relative">
        <div className="absolute inset-x-4 top-1/2 h-1 -translate-y-1/2 overflow-hidden rounded-full bg-blush">
          <div className="h-full origin-left bg-cranberry transition-transform duration-500 ease-out" style={{ transform: `scaleX(${current / (steps.length - 1)})` }} />
        </div>
        <ol className="relative flex justify-between">
          {steps.map((name, i) => (
            <li key={name}>
              <button onClick={() => onSelect(i)} aria-current={i === current ? "step" : undefined} aria-label={`${name}, step ${i + 1}`} className="grid size-11 place-items-center">
                <span className={`grid size-7 place-items-center rounded-full text-[13px] font-medium transition-colors duration-300 ${i < current ? "bg-cranberry text-white" : i === current ? "bg-card text-cranberry ring-2 ring-cranberry" : "bg-blush text-soft"}`}>
                  {i < current ? <Check size={14} strokeWidth={2.5} /> : i + 1}
                </span>
              </button>
            </li>
          ))}
        </ol>
      </div>
    </nav>
  );
}
