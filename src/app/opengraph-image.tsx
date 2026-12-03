import { ImageResponse } from "next/og";
import { copy, site } from "@config/survey";
import { ogFonts } from "@/lib/fonts";
import { Extruded500 } from "@/lib/og";

export const alt = `${site.name}: how Stanford's frosh actually spent fall quarter`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          position: "relative",
          background: "#000",
          color: "#fff",
          fontFamily: "Figtree",
          overflow: "hidden",
        }}
      >
        <Extruded500 fontSize={340} layers={12} step={16} left={590} bottom={250} />
        <div
          style={{
            position: "absolute",
            left: 72,
            bottom: 72,
            display: "flex",
            flexDirection: "column",
            width: 600,
          }}
        >
          <div style={{ display: "flex", fontSize: 22, fontWeight: 800, letterSpacing: "0.06em", color: "rgba(255,255,255,0.72)" }}>
            STANFORD · CLASS OF 2030
          </div>
          <div style={{ display: "flex", flexDirection: "column", marginTop: 16, fontSize: 84, fontWeight: 800, letterSpacing: "-0.04em", lineHeight: 1.02 }}>
            <span>Frosh Fall</span>
            <span>Wrapped</span>
          </div>
          <div style={{ display: "flex", marginTop: 24, fontSize: 30, fontWeight: 500, color: "rgba(255,255,255,0.72)", lineHeight: 1.3 }}>
            {copy.landing.lines[0]}
          </div>
        </div>
      </div>
    ),
    { ...size, fonts: await ogFonts() },
  );
}
