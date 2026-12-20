/** YouTube thumbnail for YT1 (1920x1080 still, exported 1280x720). */
import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { B, Check, F, Flag, HKFlag, hl, LogoLockup } from "../v14/brand";
import { AEFlag } from "./chapters2";
import { SGFlag, UKFlag } from "./chapters4";

const TH1: Record<string, { badge: string; l1: string; l2: string; l3: string; y: string; chips: string[] }> = {
  en: { badge: "COMPLETE GUIDE", l1: "Open your", l2: "Hong Kong", l3: "company", y: "2027", chips: ["Offshore", "Documents", "Timeline"] },
  fr: { badge: "GUIDE COMPLET", l1: "Créez votre", l2: "société à", l3: "Hong Kong", y: "2027", chips: ["Offshore", "Documents", "Délais"] },
  es: { badge: "GUÍA COMPLETA", l1: "Abra su", l2: "empresa en", l3: "Hong Kong", y: "2027", chips: ["Offshore", "Documentos", "Plazos"] },
  zh: { badge: "完整指南", l1: "注册您的", l2: "香港公司", l3: "指南", y: "2027", chips: ["离岸", "文件", "时间"] },
};
const Thumb1: React.FC<{ l: string }> = ({ l }) => { const c = TH1[l]; return (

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
        <div style={{ fontSize: 44, fontWeight: 700, letterSpacing: "0.14em", color: "#C9D2E3" }}>{c.badge}</div>
      </div>
      <div style={{ fontSize: 150, fontWeight: 650, letterSpacing: "-0.05em", lineHeight: 0.98, color: B.white }}>{c.l1}</div>
      <div style={{ fontSize: 150, fontWeight: 650, letterSpacing: "-0.05em", lineHeight: 0.98, color: B.white }}>{c.l2}</div>
      <div style={{ fontSize: 150, fontWeight: 650, letterSpacing: "-0.05em", lineHeight: 1.05, color: B.white }}>
        {l === "zh" ? <><span style={{ ...hl, paddingRight: 8 }}>{c.y}</span> {c.l3}</> : <>{c.l3} <span style={{ ...hl, paddingRight: 8 }}>{c.y}</span></>}
      </div>
      <div style={{ display: "flex", gap: 18, marginTop: 40 }}>
        {c.chips.map((s) => (
          <div key={s} style={{ display: "flex", alignItems: "center", gap: 10, background: "#FFFFFF", borderRadius: 14, padding: "14px 26px 14px 18px", fontSize: 44, fontWeight: 650, color: "#0A0A0A", letterSpacing: "-0.02em" }}>
            <Check s={44} />{s}
          </div>
        ))}
      </div>
    </div>
  </AbsoluteFill>
); };
export const YT1Thumb: React.FC = () => <Thumb1 l="en" />;
export const YT1FRThumb: React.FC = () => <Thumb1 l="fr" />;
export const YT1ESThumb: React.FC = () => <Thumb1 l="es" />;
export const YT1ZHThumb: React.FC = () => <Thumb1 l="zh" />;

export const YT2Thumb: React.FC = () => (
  <AbsoluteFill style={{ background: B.night, overflow: "hidden", fontFamily: F }}>
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 60% 80% at 0% 0%, rgba(211,9,50,0.35) 0%, rgba(211,9,50,0) 60%), linear-gradient(180deg, #0C1425 0%, #111B30 100%)" }} />
    <AbsoluteFill style={{ backgroundImage: "linear-gradient(rgba(255,255,255,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.05) 1px, transparent 1px)", backgroundSize: "96px 96px" }} />
    <div style={{ position: "absolute", left: -200, top: 900, width: 2400, height: 4, transform: "rotate(-8deg)", background: `linear-gradient(90deg, transparent, ${B.beam} 45%, ${B.blush} 65%, transparent)`, boxShadow: "0 0 18px #ef386c" }} />
    <div style={{ position: "absolute", left: 90, top: 70 }}><LogoLockup h={86} /></div>
    <div style={{ position: "absolute", left: 90, top: 210, display: "flex", alignItems: "center", gap: 22 }}>
      <HKFlag h={64} />
      <div style={{ fontSize: 46, fontWeight: 700, letterSpacing: "0.12em", color: "#C9D2E3" }}>HONG KONG COMPANY</div>
    </div>
    <div style={{ position: "absolute", left: 70, top: 280, fontSize: 470, fontWeight: 650, letterSpacing: "-0.07em", lineHeight: 1, ...hl, paddingRight: 60 }}>0%</div>
    <div style={{ position: "absolute", left: 100, top: 745, fontSize: 130, fontWeight: 650, letterSpacing: "-0.05em", color: B.white }}>TAX?</div>
    <div style={{ position: "absolute", right: 110, top: 300, display: "flex", flexDirection: "column", gap: 50, alignItems: "center" }}>
      {[["TRUE", "#22C55E"], ["or", ""], ["FALSE", B.red]].map(([w, c], i) => c ? (
        <div key={w} style={{ display: "flex", alignItems: "center", gap: 20, padding: "16px 44px", border: `9px solid ${c}`, borderRadius: 22, color: c, fontSize: 130, fontWeight: 750, letterSpacing: "0.03em", transform: `rotate(${i ? 5 : -6}deg)`, background: "rgba(12,20,37,0.7)", boxShadow: `0 0 50px ${c}66` }}>{w}</div>
      ) : <div key={w} style={{ fontSize: 60, fontWeight: 650, color: B.white, margin: "-30px 0" }}>or</div>)}
    </div>
  </AbsoluteFill>
);

export const YT3Thumb: React.FC = () => (
  <AbsoluteFill style={{ background: B.night, overflow: "hidden", fontFamily: F }}>
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 60% 80% at 0% 0%, rgba(211,9,50,0.35) 0%, rgba(211,9,50,0) 60%), linear-gradient(180deg, #0C1425 0%, #111B30 100%)" }} />
    <AbsoluteFill style={{ backgroundImage: "linear-gradient(rgba(255,255,255,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.05) 1px, transparent 1px)", backgroundSize: "96px 96px" }} />
    <div style={{ position: "absolute", right: 0, top: 0, width: 700, height: 1080, overflow: "hidden" }}>
      <Img src={staticFile("yt/thumb_staff.jpg")} style={{ position: "absolute", width: 700, height: 1244, top: -120, objectFit: "cover" }} />
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(90deg, #0E172A 0%, rgba(14,23,42,0.55) 18%, rgba(14,23,42,0) 40%)" }} />
    </div>
    <div style={{ position: "absolute", left: -200, top: 900, width: 1700, height: 4, transform: "rotate(-9deg)", background: `linear-gradient(90deg, transparent, ${B.beam} 45%, ${B.blush} 65%, transparent)`, boxShadow: "0 0 18px #ef386c" }} />
    <div style={{ position: "absolute", left: 90, top: 70 }}><LogoLockup h={86} /></div>
    <div style={{ position: "absolute", left: 96, top: 230, width: 1200 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 22, marginBottom: 18 }}>
        <HKFlag h={64} />
        <div style={{ fontSize: 44, fontWeight: 700, letterSpacing: "0.14em", color: "#C9D2E3" }}>HONG KONG</div>
      </div>
      <div style={{ fontSize: 150, fontWeight: 650, letterSpacing: "-0.05em", lineHeight: 0.98, color: B.white }}>Business</div>
      <div style={{ fontSize: 150, fontWeight: 650, letterSpacing: "-0.05em", lineHeight: 1.02, color: B.white }}>account</div>
      <div style={{ fontSize: 112, fontWeight: 650, letterSpacing: "-0.045em", lineHeight: 1.1, marginTop: 10, ...hl, paddingRight: 20, display: "inline-block" }}>without living there?</div>
    </div>
  </AbsoluteFill>
);

export const YT4Thumb: React.FC = () => (
  <AbsoluteFill style={{ background: B.night, overflow: "hidden", fontFamily: F }}>
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 60% 80% at 0% 0%, rgba(211,9,50,0.35) 0%, rgba(211,9,50,0) 60%), linear-gradient(180deg, #0C1425 0%, #111B30 100%)" }} />
    <AbsoluteFill style={{ backgroundImage: "linear-gradient(rgba(255,255,255,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.05) 1px, transparent 1px)", backgroundSize: "96px 96px" }} />
    <div style={{ position: "absolute", left: 90, top: 70 }}><LogoLockup h={86} /></div>
    <div style={{ position: "absolute", left: 90, top: 220, display: "flex", gap: 34 }}>
      {[<HKFlag h={150} />, <AEFlag h={150} />, <UKFlag h={150} />, <SGFlag h={150} />].map((f, i) => <div key={i} style={{ marginRight: i === 0 ? 20 : 0, boxShadow: i === 0 ? "0 0 0 8px #fff, 0 0 60px rgba(211,9,50,0.6)" : "none", borderRadius: 14 }}>{f}</div>)}
    </div>
    <div style={{ position: "absolute", left: 90, top: 470, fontSize: 132, fontWeight: 650, letterSpacing: "-0.05em", lineHeight: 1, color: B.white }}>Hong Kong vs Dubai,</div>
    <div style={{ position: "absolute", left: 90, top: 610, fontSize: 132, fontWeight: 650, letterSpacing: "-0.05em", lineHeight: 1, color: B.white }}>UK, Singapore</div>
    <div style={{ position: "absolute", left: 90, top: 790, fontSize: 104, fontWeight: 650, letterSpacing: "-0.045em", lineHeight: 1.1, ...hl, paddingRight: 20 }}>Which one for YOU?</div>
  </AbsoluteFill>
);

const TH5: Record<string, [string, string, string, string, string]> = {
  en: ["Your base", "in Asia", "Hong Kong company", "China company", "China visas"],
  fr: ["Votre base", "en Asie", "Société à Hong Kong", "Société en Chine", "Visas Chine"],
  es: ["Su base", "en Asia", "Empresa en Hong Kong", "Empresa en China", "Visados China"],
  zh: ["您在亚洲的", "业务基地", "香港公司", "中国内地公司", "中国签证"],
};
const Thumb5: React.FC<{ l: string }> = ({ l }) => { const x = TH5[l]; return (
  <AbsoluteFill style={{ background: B.night, overflow: "hidden", fontFamily: F }}>
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 60% 80% at 0% 0%, rgba(211,9,50,0.35) 0%, rgba(211,9,50,0) 60%), linear-gradient(180deg, #0C1425 0%, #111B30 100%)" }} />
    <AbsoluteFill style={{ backgroundImage: "linear-gradient(rgba(255,255,255,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.05) 1px, transparent 1px)", backgroundSize: "96px 96px" }} />
    <div style={{ position: "absolute", right: 0, top: 0, width: 760, height: 1080, overflow: "hidden" }}>
      <Img src={staticFile("yt/team.png")} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(90deg, #0C1425 0%, rgba(12,20,37,0.2) 35%, rgba(12,20,37,0) 60%)" }} />
    </div>
    <div style={{ position: "absolute", left: 90, top: 70 }}><LogoLockup h={86} /></div>
    <div style={{ position: "absolute", left: 90, top: 250, fontSize: 150, fontWeight: 650, letterSpacing: "-0.05em", lineHeight: 1, color: B.white }}>{x[0]}</div>
    <div style={{ position: "absolute", left: 90, top: 400, fontSize: 150, fontWeight: 650, letterSpacing: "-0.05em", lineHeight: 1, ...hl, paddingRight: 24 }}>{x[1]}</div>
    <div style={{ position: "absolute", left: 90, top: 640, display: "flex", flexDirection: "column", gap: 22 }}>
      {[[<HKFlag h={60} />, x[2]], [<Flag h={60} />, x[3]], [<Flag h={60} />, x[4]]].map(([f, l], i) => (
        <div key={i} style={{ display: "flex", alignItems: "center", gap: 22, fontSize: 58, fontWeight: 650, color: B.white, letterSpacing: "-0.02em" }}>{f}{l}</div>
      ))}
    </div>
  </AbsoluteFill>
);};
export const YT5Thumb: React.FC = () => <Thumb5 l="en" />;
export const YT5FRThumb: React.FC = () => <Thumb5 l="fr" />;
export const YT5ESThumb: React.FC = () => <Thumb5 l="es" />;
export const YT5ZHThumb: React.FC = () => <Thumb5 l="zh" />;

export const YT6Thumb: React.FC = () => (
  <AbsoluteFill style={{ background: B.night, overflow: "hidden", fontFamily: F }}>
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 60% 80% at 0% 0%, rgba(211,9,50,0.35) 0%, rgba(211,9,50,0) 60%), linear-gradient(180deg, #0C1425 0%, #111B30 100%)" }} />
    <AbsoluteFill style={{ backgroundImage: "linear-gradient(rgba(255,255,255,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.05) 1px, transparent 1px)", backgroundSize: "96px 96px" }} />
    <div style={{ position: "absolute", left: -200, top: 930, width: 1600, height: 4, transform: "rotate(-10deg)", background: `linear-gradient(90deg, transparent, ${B.beam} 45%, ${B.blush} 65%, transparent)`, boxShadow: "0 0 18px #ef386c" }} />
    <div style={{ position: "absolute", left: 90, top: 70 }}><LogoLockup h={86} /></div>
    <div style={{ position: "absolute", left: 90, top: 250, display: "flex", alignItems: "center", gap: 34 }}>
      <Flag h={130} />
      <div style={{ fontSize: 140, fontWeight: 650, letterSpacing: "-0.05em", lineHeight: 1, color: B.white }}>Buying from China?</div>
    </div>
    <div style={{ position: "absolute", left: 90, top: 450, fontSize: 150, fontWeight: 650, letterSpacing: "-0.05em", lineHeight: 1, ...hl, paddingRight: 24 }}>7 checks</div>
    <div style={{ position: "absolute", left: 90, top: 620, fontSize: 96, fontWeight: 650, letterSpacing: "-0.04em", lineHeight: 1, color: B.white }}>before you pay</div>
    <div style={{ position: "absolute", left: 90, top: 790, display: "flex", gap: 22 }}>
      {["Real company?", "Samples", "Pay safely"].map((c) => (
        <div key={c} style={{ display: "flex", alignItems: "center", gap: 14, padding: "18px 30px", borderRadius: 999, background: B.white, color: B.ink, fontSize: 44, fontWeight: 650 }}><Check s={40} />{c}</div>
      ))}
    </div>
    <div style={{ position: "absolute", right: 90, top: 470, padding: "14px 44px", border: `12px solid ${B.red}`, borderRadius: 28, color: B.red, fontSize: 170, fontWeight: 800, letterSpacing: "0.04em", transform: "rotate(-10deg)", background: "rgba(12,20,37,0.6)", boxShadow: "0 0 80px rgba(211,9,50,0.6)" }}>STOP</div>
  </AbsoluteFill>
);

export const YT7Thumb: React.FC = () => (
  <AbsoluteFill style={{ background: B.night, overflow: "hidden", fontFamily: F }}>
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 60% 80% at 0% 0%, rgba(211,9,50,0.35) 0%, rgba(211,9,50,0) 60%), linear-gradient(180deg, #0C1425 0%, #111B30 100%)" }} />
    <AbsoluteFill style={{ backgroundImage: "linear-gradient(rgba(255,255,255,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.05) 1px, transparent 1px)", backgroundSize: "96px 96px" }} />
    <div style={{ position: "absolute", left: -200, top: 930, width: 1600, height: 4, transform: "rotate(-10deg)", background: `linear-gradient(90deg, transparent, ${B.beam} 45%, ${B.blush} 65%, transparent)`, boxShadow: "0 0 18px #ef386c" }} />
    <div style={{ position: "absolute", left: 90, top: 70 }}><LogoLockup h={86} /></div>
    <div style={{ position: "absolute", left: 90, top: 230, fontSize: 330, fontWeight: 650, letterSpacing: "-0.06em", lineHeight: 1, ...hl, paddingRight: 30 }}>10</div>
    <div style={{ position: "absolute", left: 520, top: 255, fontSize: 130, fontWeight: 650, letterSpacing: "-0.05em", lineHeight: 1, color: B.white }}>mistakes</div>
    <div style={{ position: "absolute", left: 520, top: 395, fontSize: 84, fontWeight: 600, letterSpacing: "-0.04em", lineHeight: 1, color: "#C9D2E3" }}>in your first year</div>
    <div style={{ position: "absolute", left: 90, top: 610, display: "flex", alignItems: "center", gap: 30 }}>
      <HKFlag h={110} />
      <div style={{ fontSize: 110, fontWeight: 650, letterSpacing: "-0.05em", lineHeight: 1, color: B.white }}>Hong Kong company</div>
    </div>
    <div style={{ position: "absolute", left: 90, top: 790, display: "flex", gap: 22 }}>
      {["Annual return", "Audit", "Bank"].map((c) => (
        <div key={c} style={{ display: "flex", alignItems: "center", gap: 14, padding: "18px 30px", borderRadius: 999, background: B.white, color: B.ink, fontSize: 44, fontWeight: 650 }}>{c}</div>
      ))}
    </div>
    <div style={{ position: "absolute", right: 110, top: 160, width: 300, height: 300, borderRadius: 150, background: B.red, display: "grid", placeItems: "center", boxShadow: "0 0 90px rgba(211,9,50,0.7)", transform: "rotate(-8deg)" }}>
      <svg width={170} height={170} viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth={2.6} strokeLinecap="round"><path d="M12 6 V13" /><circle cx={12} cy={17.5} r={0.6} fill="#fff" /></svg>
    </div>
  </AbsoluteFill>
);

import { ICONS as IC8 } from "./icons6";
const L8: React.FC<{ k: string; s: number }> = ({ k, s }) => k === "amazon"
  ? <div style={{ width: s * 1.5, height: s * 1.5, borderRadius: s * 0.3, background: "#FF9900", display: "grid", placeItems: "center", fontSize: s * 0.3, fontWeight: 800, color: "#131A22" }}>amazon</div>
  : <div style={{ width: s * 1.5, height: s * 1.5, borderRadius: s * 0.3, background: IC8[k].hex, display: "grid", placeItems: "center" }}><svg width={s} height={s} viewBox="0 0 24 24"><path d={IC8[k].path} fill="#fff" /></svg></div>;
export const YT8Thumb: React.FC = () => (
  <AbsoluteFill style={{ background: B.night, overflow: "hidden", fontFamily: F }}>
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 60% 80% at 0% 0%, rgba(211,9,50,0.35) 0%, rgba(211,9,50,0) 60%), linear-gradient(180deg, #0C1425 0%, #111B30 100%)" }} />
    <AbsoluteFill style={{ backgroundImage: "linear-gradient(rgba(255,255,255,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.05) 1px, transparent 1px)", backgroundSize: "96px 96px" }} />
    <div style={{ position: "absolute", left: -200, top: 930, width: 1600, height: 4, transform: "rotate(-10deg)", background: `linear-gradient(90deg, transparent, ${B.beam} 45%, ${B.blush} 65%, transparent)`, boxShadow: "0 0 18px #ef386c" }} />
    <div style={{ position: "absolute", left: 90, top: 70 }}><LogoLockup h={86} /></div>
    <div style={{ position: "absolute", left: 90, top: 250, fontSize: 140, fontWeight: 650, letterSpacing: "-0.05em", lineHeight: 1, color: B.white }}>Sell online</div>
    <div style={{ position: "absolute", left: 90, top: 400, fontSize: 140, fontWeight: 650, letterSpacing: "-0.05em", lineHeight: 1, ...hl, paddingRight: 24 }}>worldwide</div>
    <div style={{ position: "absolute", left: 90, top: 580, display: "flex", alignItems: "center", gap: 26 }}>
      <HKFlag h={90} /><div style={{ fontSize: 80, fontWeight: 600, letterSpacing: "-0.04em", color: "#C9D2E3" }}>with a Hong Kong company</div>
    </div>
    <div style={{ position: "absolute", left: 90, top: 740, display: "flex", gap: 30 }}>
      {["stripe", "paypal", "shopify", "amazon"].map((k) => <div key={k} style={{ boxShadow: "0 20px 50px rgba(0,0,0,0.45)", borderRadius: 40 }}><L8 k={k} s={150 / 1.5 * 1.0} /></div>)}
    </div>
  </AbsoluteFill>
);
