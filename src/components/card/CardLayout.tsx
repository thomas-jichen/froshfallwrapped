import { copy } from "@config/survey";
import type { CardModel } from "@/lib/card";

/**
 * The 1080×1920 card. Satori-safe: flexbox only, inline styles, every multi-child div
 * is display:flex. Rendered live on /card (scaled) and as the PNG in /api/card.
 * Type sizes are the DESIGN.md ramp × 2.75 (390pt phone → 1080px canvas).
 */
const S = 2.75;
const px = (n: number) => Math.round(n * S);

const C = {
  bg: "#000000",
  fg: "#FFFFFF",
  fg2: "rgba(255,255,255,0.72)",
  pink: "#F858C8",
};

export function CardLayout({
  model,
  shapesSrc,
  fontFamily,
}: {
  model: CardModel;
  shapesSrc: string;
  fontFamily: string;
}) {
  const micro = { fontSize: px(11), fontWeight: 800, letterSpacing: "0.06em", textTransform: "uppercase" as const };
  const caption = { fontSize: px(13), fontWeight: 500, color: C.fg2, lineHeight: 1.3 };
  const title = { fontSize: px(17), fontWeight: 700, lineHeight: 1.25 };
  const pairs: (typeof model.rows)[] = [];
  const COLS = 3;
  for (let i = 0; i < model.rows.length; i += COLS) pairs.push(model.rows.slice(i, i + COLS));

  return (
    <div
      style={{
        width: 1080,
        height: 1920,
        display: "flex",
        flexDirection: "column",
        position: "relative",
        background: C.bg,
        color: C.fg,
        fontFamily,
        overflow: "hidden",
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={shapesSrc} width={1080} height={1920} alt="" style={{ position: "absolute", top: -100, left: 0, width: 1080, height: 1920 }} />

      <div
        style={{
          display: "flex",
          flexDirection: "column",
          position: "relative",
          padding: `${px(112)}px ${px(32)}px ${px(24)}px`,
          height: "100%",
        }}
      >
        <div style={{ display: "flex", ...micro, color: C.fg2 }}>{model.eyebrow}</div>

        <div style={{ display: "flex", alignItems: "flex-end", marginTop: px(12) }}>
          <div style={{ display: "flex", fontSize: px(80), fontWeight: 800, letterSpacing: "-0.04em", lineHeight: 1 }}>
            {String(model.hero)}
          </div>
          <div style={{ display: "flex", flexDirection: "column", marginLeft: px(12), marginBottom: px(12) }}>
            <div style={{ display: "flex", ...title, fontWeight: 800 }}>{model.heroCaption}</div>
            <div style={{ display: "flex", ...title, fontWeight: 500, color: C.fg2 }}>{model.title}</div>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", marginTop: px(16) }}>
          {pairs.map((pair, i) => (
            <div key={i} style={{ display: "flex", marginTop: i === 0 ? 0 : px(12) }}>
              {pair.map((r) => (
                <div key={r.title} style={{ display: "flex", flexDirection: "column", width: "33.33%", paddingRight: px(12) }}>
                  <div style={{ display: "flex", ...caption }}>{r.title}</div>
                  <div style={{ display: "flex", ...title, marginTop: px(2) }}>{r.value}</div>
                  {r.detail ? (
                    <div style={{ display: "flex", alignItems: "center", ...caption, color: C.fg, marginTop: px(2) }}>
                      <div style={{ display: "flex", width: px(6), height: px(6), borderRadius: 9999, background: C.pink, marginRight: px(6) }} />
                      {r.detail}
                    </div>
                  ) : null}
                </div>
              ))}
            </div>
          ))}
        </div>

        {model.picks.length ? (
          <div style={{ display: "flex", flexDirection: "column", marginTop: px(24) }}>
            <div style={{ display: "flex", ...caption }}>{copy.card.picks}</div>
            <div style={{ display: "flex", ...title, marginTop: px(2) }}>{model.picks.join(" · ")}</div>
          </div>
        ) : null}

        {model.neverBeen.length ? (
          <div style={{ display: "flex", flexDirection: "column", marginTop: px(model.picks.length ? 16 : 24) }}>
            <div style={{ display: "flex", ...caption }}>{copy.card.neverBeen}</div>
            <div style={{ display: "flex", ...title, marginTop: px(2) }}>{model.neverBeen.join(" · ")}</div>
          </div>
        ) : null}

        {model.numbers.length ? (
          <div style={{ display: "flex", flexDirection: "column", marginTop: px(16) }}>
            <div style={{ display: "flex", ...caption }}>{copy.card.numbers}</div>
            <div style={{ display: "flex", ...title, fontWeight: 700, marginTop: px(2) }}>{model.numbers.join(" · ")}</div>
          </div>
        ) : null}

        {model.social.length ? (
          <div style={{ display: "flex", flexDirection: "column", marginTop: px(16) }}>
            <div style={{ display: "flex", ...caption }}>{copy.card.social}</div>
            <div style={{ display: "flex", ...title, fontWeight: 700, marginTop: px(2) }}>{model.social.join(" · ")}</div>
          </div>
        ) : null}

        <div style={{ display: "flex", flex: 1 }} />

        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", ...micro }}>
          <div style={{ display: "flex", color: C.fg2 }}>{model.footerLeft}</div>
          <div style={{ display: "flex" }}>{model.footerRight}</div>
        </div>
      </div>
    </div>
  );
}
