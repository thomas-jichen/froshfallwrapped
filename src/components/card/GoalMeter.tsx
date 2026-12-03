import { copy, goal } from "@config/survey";

/** "Get us to 500": one aggregate count and a 4px bar. Red fill = progress, same as everywhere else. */
export function GoalMeter({ count: real, compact = false }: { count: number; compact?: boolean }) {
  const count = real + goal.headStart;
  const pct = Math.min(100, Math.round((count / goal.target) * 100));
  const reached = count >= goal.target;
  return (
    <div>
      {compact ? null : <h2 className="text-h2">{copy.goal.title}</h2>}
      <p className={`${compact ? "" : "mt-2 "}text-body text-fg-2 text-pretty`}>
        {reached ? copy.goal.reached : copy.goal.body}
      </p>
      <div className="mt-4 flex items-baseline gap-2">
        <span className="text-h1 tabular">{count.toLocaleString("en-US")}</span>
        <span className="text-caption text-fg-2">
          / {goal.target} {copy.goal.caption}
        </span>
      </div>
      <div
        className="mt-3 h-1 w-full overflow-hidden rounded-full bg-line"
        role="progressbar"
        aria-label={copy.goal.title}
        aria-valuemin={0}
        aria-valuemax={goal.target}
        aria-valuenow={Math.min(count, goal.target)}
        aria-valuetext={copy.goal.count(count, goal.target)}
      >
        <div className="h-full rounded-full bg-red transition-[width] duration-500" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}
