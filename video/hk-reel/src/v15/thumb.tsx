/** YouTube thumbnail for YT1 (1920x1080 still, exported 1280x720). */
import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { B, Check, F, HKFlag, hl, LogoLockup } from "../v14/brand";

export const YT1Thumb: React.FC = () => (
  <AbsoluteFill style={{ background: B.night, overflow: "hidden", fontFamily: F }}>
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 60% 80% at 0% 0%, rgba(211,9,50,0.35) 0%, rgba(211,9,50,0) 60%), linear-gradient(180deg, #0C1425 0%, #111B30 100%)" }} />
    <AbsoluteFill style={{ backgroundImage: "linear-gradient(rgba(255,255,255,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.05) 1px, transparent 1px)", backgroundSize: "96px 96px" }} />
    {/* real photo, right */}
    <div style={{ position: "absolute", right: 0, top: 0, width: 760, height: 1080, overflow: "hidden" }}>
      <Img src={staticFile("yt/thumb_staff.jpg")} style={{ position: "absolute", width: 760, height: 1351, top: -180, objectFit: "cover" }} />
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(90deg, #0E172A 0%, rgba(14,23,42,0.55) 18%, rgba(14,23,42,0) 40%)" }} />
    </div>
    {/* beam */}
    <div style={{ position: "absolute", left: -200, top: 880, width: 1600, height: 4, transform: "rotate(-10deg)", background: `linear-gradient(90deg, transparent, ${B.beam} 45%, ${B.blush} 65%, transparent)`, boxShadow: "0 0 18px #ef386c" }} />
    <div style={{ position: "absolute", left: 90, top: 70 }}><LogoLockup h={86} /></div>
    <div style={{ position: "absolute", left: 96, top: 230, width: 1180 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 22, marginBottom: 18 }}>
        <HKFlag h={64} />
        <div style={{ fontSize: 44, fontWeight: 700, letterSpacing: "0.14em", color: "#C9D2E3" }}>COMPLETE GUIDE</div>
      </div>
      <div style={{ fontSize: 150, fontWeight: 650, letterSpacing: "-0.05em", lineHeight: 0.98, color: B.white }}>Open your</div>
      <div style={{ fontSize: 150, fontWeight: 650, letterSpacing: "-0.05em", lineHeight: 0.98, color: B.white }}>Hong Kong</div>
      <div style={{ fontSize: 150, fontWeight: 650, letterSpacing: "-0.05em", lineHeight: 1.05, color: B.white }}>
        company <span style={{ ...hl, paddingRight: 8 }}>2027</span>
      </div>
      <div style={{ display: "flex", gap: 18, marginTop: 40 }}>
        {["Offshore", "Documents", "Timeline"].map((s) => (
          <div key={s} style={{ display: "flex", alignItems: "center", gap: 10, background: "#FFFFFF", borderRadius: 14, padding: "14px 26px 14px 18px", fontSize: 44, fontWeight: 650, color: "#0A0A0A", letterSpacing: "-0.02em" }}>
            <Check s={44} />{s}
          </div>
        ))}
      </div>
    </div>
  </AbsoluteFill>
);
