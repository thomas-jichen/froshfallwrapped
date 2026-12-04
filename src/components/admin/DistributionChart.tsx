import { pctLabel, type ChartModel } from "@/lib/distributions";

/**
 * One question's distribution. Satori-safe (flexbox, inline styles, every multi-child div is
 * display:flex), so /admin and the dev slide PNG render the same component.
 * `u` scales every size from the DESIGN.md ramp; `slide` sets the title in h1 instead of title.
 */
const C = {
  fg: "#FFFFFF",
  fg2: "rgba(255,255,255,0.72)",
  line: "rgba(255,255,255,0.24)",
  red: "#E81808",
  pink: "#F858C8",
};

/** The longest bar stops here, leaving room for its value at the tip. */
const REACH = 0.8;

export function DistributionChart({
  chart,
  u = 1,
  eyebrow,
  slide = false,
  interactive = false,
}: {
  chart: ChartModel;
  u?: number;
  eyebrow?: string;
  slide?: boolean;
  /** Adds hover titles with exact counts. Browser only; leave off for the PNG. */
  interactive?: boolean;
}) {
  const px = (n: number) => Math.round(n * u);
  const micro = { fontSize: px(11), fontWeight: 800, letterSpacing: "0.06em", textTransform: "uppercase" as const };
  const caption = { fontSize: px(13), fontWeight: 500, lineHeight: 1.4, color: C.fg2 };
  const max = Math.max(...chart.bars.map((b) => b.share), 0.0001);
  const tip = (label: string, count: number, starred?: number) =>
    interactive
      ? {
          title: `${label}: ${count} of ${chart.answered} (${pctLabel(count / (chart.answered || 1))})${
            starred ? `, ${starred} starred` : ""
          }`,
        }
      : {};

  const meta = [
    `${chart.answered} answered`,
    chart.skipped ? `${chart.skipped} skipped` : null,
    chart.mean ? `average ${chart.mean}` : null,
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <div style={{ display: "flex", flexDirection: "column", width: "100%", color: C.fg }}>
      {eyebrow ? <div style={{ display: "flex", ...micro, color: C.fg2, marginBottom: px(8) }}>{eyebrow}</div> : null}
      <div
        style={
          slide
            ? { display: "flex", fontSize: px(32), fontWeight: 800, letterSpacing: "-0.03em", lineHeight: 1.1 }
            : { display: "flex", fontSize: px(17), fontWeight: 700, lineHeight: 1.3 }
        }
      >
        {chart.title}
      </div>
      <div style={{ display: "flex", ...caption, marginTop: px(slide ? 8 : 4) }}>
        {chart.sensitive ? `${meta} · sensitive, class-wide totals only` : meta}
      </div>
      <div style={{ display: "flex", ...caption }}>{chart.note}</div>

      {chart.stars ? (
        <div style={{ display: "flex", alignItems: "center", ...caption, marginTop: px(12) }}>
          <div style={{ display: "flex", width: px(12), height: px(12), background: C.red, marginRight: px(8) }} />
          <div style={{ display: "flex", marginRight: px(16) }}>Picked</div>
          <div style={{ display: "flex", width: px(12), height: px(12), background: C.pink, marginRight: px(8) }} />
          <div style={{ display: "flex" }}>Starred as favorite</div>
        </div>
      ) : null}

      {chart.answered === 0 ? (
        <div style={{ display: "flex", ...caption, marginTop: px(16) }}>No answers yet.</div>
      ) : chart.form === "bars" ? (
        <div style={{ display: "flex", flexDirection: "column", marginTop: px(16) }}>
          {chart.bars.map((b) => {
            const width = (n: number) => `${((n / chart.answered / max) * REACH * 100).toFixed(2)}%`;
            const starred = b.starred ?? 0;
            const rest = b.count - starred;
            return (
              <div key={b.label} {...tip(b.label, b.count, b.starred)} style={{ display: "flex", alignItems: "center", height: px(28) }}>
                <div
                  style={{
                    display: "flex",
                    width: slide ? "30%" : "38%",
                    paddingRight: px(12),
                    fontSize: px(15),
                    lineHeight: 1.2,
                    color: b.muted ? C.fg2 : C.fg,
                  }}
                >
                  {b.label}
                </div>
                <div style={{ display: "flex", flex: 1, height: "100%", alignItems: "center", borderLeft: `1px solid ${C.line}` }}>
                  {starred > 0 ? <div style={{ display: "flex", width: width(starred), height: px(16), background: C.pink }} /> : null}
                  {starred > 0 && rest > 0 ? <div style={{ display: "flex", width: Math.max(2, px(2)), height: px(16) }} /> : null}
                  {rest > 0 ? (
                    <div style={{ display: "flex", width: width(rest), height: px(16), background: b.muted ? C.line : C.red }} />
                  ) : null}
                  <div style={{ display: "flex", marginLeft: px(8), fontSize: px(13), fontWeight: 700 }}>{pctLabel(b.share)}</div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <Columns chart={chart} px={px} max={max} caption={caption} tip={tip} />
      )}
    </div>
  );
}

function Columns({
  chart,
  px,
  max,
  caption,
  tip,
}: {
  chart: ChartModel;
  px: (n: number) => number;
  max: number;
  caption: { fontSize: number; fontWeight: number; lineHeight: number; color: string };
  tip: (label: string, count: number) => { title?: string };
}) {
  const plot = px(128);
  const room = px(24);
  return (
    <div style={{ display: "flex", flexDirection: "column", marginTop: px(16) }}>
      <div style={{ display: "flex", alignItems: "flex-end", height: plot, borderBottom: `1px solid ${C.line}` }}>
        {chart.bars.map((b) => (
          <div
            key={b.label}
            {...tip(b.label, b.count)}
            style={{ display: "flex", flex: 1, flexDirection: "column", alignItems: "center", justifyContent: "flex-end", height: "100%" }}
          >
            <div style={{ display: "flex", fontSize: px(13), fontWeight: 700, marginBottom: px(4) }}>{pctLabel(b.share)}</div>
            <div
              style={{
                display: "flex",
                width: px(24),
                height: Math.round((b.share / max) * (plot - room)),
                background: b.muted ? C.line : C.red,
              }}
            />
          </div>
        ))}
      </div>
      <div style={{ display: "flex", marginTop: px(8) }}>
        {chart.bars.map((b) => (
          <div
            key={b.label}
            style={{ display: "flex", flex: 1, justifyContent: "center", textAlign: "center", ...caption, color: b.muted ? C.fg2 : C.fg }}
          >
            {b.label}
          </div>
        ))}
      </div>
    </div>
  );
}
