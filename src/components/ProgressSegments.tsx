/** Story-style segmented progress: one segment per section, each filling by question. */
export function ProgressSegments({ fills, label }: { fills: number[]; label: string }) {
  return (
    <div className="flex gap-1" role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={100}
      aria-valuenow={Math.round((fills.reduce((a, b) => a + b, 0) / Math.max(fills.length, 1)) * 100)}>
      {fills.map((f, i) => (
        <div key={i} className="h-[3px] flex-1 overflow-hidden rounded-full bg-line">
          <div
            className="h-full rounded-full bg-fg"
            style={{
              width: `${Math.max(0, Math.min(1, f)) * 100}%`,
              transition: "width var(--dur-1) var(--ease-out)",
            }}
          />
        </div>
      ))}
    </div>
  );
}
