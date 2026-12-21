/** Channel artwork for the trailer: YouTube thumbnail (1280x720) and channel banner (2560x1440, safe area 1546x423). */
import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { B, F, Flag, LogoLockup } from "../v14/brand";

/** Hong Kong flag with full bauhinia petals (stamen line + star), for large sizes. */
const HKFlag: React.FC<{ h: number }> = ({ h }) => (
  <svg height={h} viewBox="0 0 900 600" style={{ display: "block", borderRadius: h * 0.1, boxShadow: "0 6px 18px rgba(0,0,0,0.35)" }}>
    <rect width={900} height={600} fill="#DE2910" />
    {[0, 72, 144, 216, 288].map((r) => (
      <g key={r} transform={`translate(450 300) rotate(${r})`}>
        <path d="M0 -14 C -72 -40 -88 -122 -34 -176 C -12 -198 22 -200 44 -186 C 14 -172 8 -150 24 -126 C 48 -90 34 -44 0 -14 Z" fill="#fff" />
        <path d="M-2 -26 C -34 -62 -36 -104 -18 -132" fill="none" stroke="#DE2910" strokeWidth={6} />
        <polygon points="-18,-150 -13.5,-138 -1,-137.500 -11,-129.500 -7.500,-117 -18,-124.500 -28.500,-117 -25,-129.500 -35,-137.500 -22.500,-138" fill="#DE2910" />
      </g>
    ))}
  </svg>
);
const GRAD: React.CSSProperties = { background: "linear-gradient(90deg, #FF2D55, #FF8FA8)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" };
const Skyline: React.FC = () => (
  <>
    <Img src={staticFile("tr/ai2_peak.jpg")} style={{ position: "absolute", width: "100%", height: "100%", objectFit: "cover" }} />
    <AbsoluteFill style={{ background: "linear-gradient(90deg, rgba(5,8,20,0.93) 0%, rgba(5,8,20,0.72) 42%, rgba(5,8,20,0.12) 100%)" }} />
  </>
);

export const TrailerThumb: React.FC = () => (
  <AbsoluteFill style={{ background: "#070B18", fontFamily: F, color: "#fff" }}>
    <Skyline />
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 42% 62% at 76% 60%, rgba(211,9,50,0.6), rgba(211,9,50,0) 100%)" }} />
    <Img src={staticFile("tr/p_ailoun_phone.png")} style={{ position: "absolute", right: -80, bottom: 0, height: 660, filter: "drop-shadow(0 14px 34px rgba(0,0,0,0.55))" }} />
    <AbsoluteFill style={{ background: "linear-gradient(0deg, rgba(5,8,20,0.55), rgba(5,8,20,0) 22%)" }} />
    <div style={{ position: "absolute", left: 56, top: 40 }}><LogoLockup h={92} /></div>
    <div style={{ position: "absolute", left: 62, top: 488, display: "flex", gap: 22 }}><HKFlag h={92} /><Flag h={92} /></div>
    <div style={{ position: "absolute", left: 60, top: 176, fontSize: 92, fontWeight: 750, letterSpacing: "-0.035em", lineHeight: 1.04 }}>
      Your company<br /><span style={{ color: "#fff" }}>in </span><span style={GRAD}>Hong Kong</span><br /><span style={GRAD}>&amp; China</span>
    </div>
    <div style={{ position: "absolute", left: 62, bottom: 44, padding: "10px 26px", borderRadius: 10, background: B.red, fontSize: 28, fontWeight: 700, letterSpacing: "0.14em" }}>OFFICIAL TRAILER</div>
  </AbsoluteFill>
);

export const ChannelBanner: React.FC = () => (
  <AbsoluteFill style={{ background: "#070B18", fontFamily: F, color: "#fff" }}>
    <Skyline />
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 30% 45% at 82% 55%, rgba(211,9,50,0.45), rgba(211,9,50,0) 100%)" }} />
    <div style={{ position: "absolute", left: 540, top: 548, width: 1480 }}>
      <div style={{ fontSize: 112, fontWeight: 750, letterSpacing: "-0.035em", lineHeight: 1.06 }}>Your company<br />in <span style={GRAD}>Hong Kong &amp; China</span></div>
      <div style={{ display: "flex", gap: 44, marginTop: 34, fontSize: 36, fontWeight: 550, alignItems: "center" }}>
        <span style={{ display: "flex", gap: 14, alignItems: "center" }}><HKFlag h={34} />Hong Kong company</span>
        <span style={{ display: "flex", gap: 14, alignItems: "center" }}><Flag h={34} />China company</span>
        <span style={{ display: "flex", gap: 14, alignItems: "center" }}><Flag h={34} />China visas</span>
      </div>
    </div>
    <div style={{ position: "absolute", left: 1640, top: 566, padding: "22px 34px", borderRadius: 14, background: B.red, fontSize: 38, fontWeight: 700 }}>luminoscorp.com</div>
  </AbsoluteFill>
);

/** Poster of the explainer video in the home "about" section, one per site language (1280x720). */
const EXPLAINER: Record<string, [string, string, string, string, string]> = {
  en: ["Hong Kong", "or China?", "Hong Kong company", "China company", "China visas"],
  fr: ["Hong Kong", "ou Chine ?", "Société à Hong Kong", "Société en Chine", "Visas Chine"],
  es: ["¿Hong Kong", "o China?", "Empresa en Hong Kong", "Empresa en China", "Visados China"],
  zh: ["香港公司，", "内地公司？", "香港公司", "中国内地公司", "中国签证"],
};
export const ExplainerPoster: React.FC<{ l: string }> = ({ l }) => {
  const x = EXPLAINER[l];
  return (
    <AbsoluteFill style={{ background: B.night, overflow: "hidden", fontFamily: F, color: "#fff" }}>
      <Img src={staticFile("tr/w_team.jpg")} style={{ position: "absolute", right: -150, top: 0, height: 720 }} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 60% 80% at 0% 0%, rgba(211,9,50,0.35) 0%, rgba(211,9,50,0) 60%), linear-gradient(90deg, #0C1425 0%, #0C1425 38%, rgba(12,20,37,0.35) 72%, rgba(12,20,37,0.05) 100%)" }} />
      <div style={{ position: "absolute", left: 58, top: 40 }}><LogoLockup h={76} /></div>
      <div style={{ position: "absolute", left: 60, top: 146, fontSize: 108, fontWeight: 700, letterSpacing: "-0.045em", lineHeight: 1.04 }}>{x[0]}<br /><span style={GRAD}>{x[1]}</span></div>
      <div style={{ position: "absolute", left: 62, top: 402, display: "flex", flexDirection: "column", gap: 16 }}>
        {[<HKFlag h={42} />, <Flag h={42} />, <Flag h={42} />].map((f, i) => (
          <div key={i} style={{ display: "flex", alignItems: "center", gap: 18, fontSize: 40, fontWeight: 650, letterSpacing: "-0.02em" }}>{f}{x[i + 2]}</div>
        ))}
      </div>
    </AbsoluteFill>
  );
};
