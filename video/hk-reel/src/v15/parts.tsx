/** Shared 16:9 building blocks for the YouTube long-form videos. */
import React from "react";
import { AbsoluteFill } from "remotion";
import { T } from "./i18n5";
import { B, Card, Check, Cross, EASE_IO, Eyebrow, F, Flag, hl, KHead, prog, Tok, useSpr, useT } from "../v14/brand";

export const HeadBlock: React.FC<{ at: number; eyebrow?: string; words: Tok[]; size?: number; x?: number; y?: number; w?: number; align?: "left" | "center" }> = ({ at, eyebrow, words, size = 92, x = 160, y = 150, w = 1600, align = "left" }) => (
  <div style={{ position: "absolute", left: x, top: y, width: w, display: "flex", flexDirection: "column", alignItems: align === "center" ? "center" : "flex-start" }}>
    {eyebrow && <><Eyebrow at={at}>{T(eyebrow)}</Eyebrow><div style={{ height: 24 }} /></>}
    <KHead at={at + 0.05} size={size} words={words} align={align} />
  </div>
);

/** Row that reveals at a time, with a red check (or cross). */
export const RevealRow: React.FC<{ at: number; text: React.ReactNode; sub?: string; mark?: "check" | "cross" | "num" | "none"; n?: number; dark?: boolean; size?: number }> = ({ at, text, sub, mark = "check", n, dark, size = 40 }) => {
  const { t } = useT();
  const s = useSpr(at, { damping: 16, stiffness: 180 });
  const vis = t >= at - 0.05;
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 24, opacity: vis ? Math.min(1, s * 1.5) : 0.0, transform: `translateX(${(1 - (vis ? s : 0)) * 60}px)`, fontFamily: F }}>
      <div style={{ width: 64, height: 64, flexShrink: 0, borderRadius: 18, background: mark === "cross" ? "#FFF1F4" : dark ? "rgba(217,30,67,0.16)" : "#FFF1F4", display: "grid", placeItems: "center", color: B.red, fontSize: 30, fontWeight: 700 }}>
        {mark === "check" && <Check s={38} />}
        {mark === "cross" && <Cross s={34} />}
        {mark === "num" && n}
      </div>
      <div>
        <div style={{ fontSize: size, fontWeight: 600, letterSpacing: "-0.025em", lineHeight: 1.1, color: dark ? B.white : B.ink }}>{typeof text === "string" ? T(text) : text}</div>
        {sub && <div style={{ fontSize: size * 0.6, fontWeight: 500, color: dark ? "#AEB9CD" : B.muted, marginTop: 6 }}>{T(sub)}</div>}
      </div>
    </div>
  );
};

export const ListCard: React.FC<{ title?: string; children: React.ReactNode; w?: number; dark?: boolean }> = ({ title, children, w = 900, dark }) => (
  <Card dark={dark} style={{ width: w, padding: "40px 48px", display: "flex", flexDirection: "column", gap: 26 }}>
    {title && <div style={{ fontSize: 22, fontWeight: 650, letterSpacing: "0.14em", color: dark ? "#AEB9CD" : B.muted }}>{T(title)}</div>}
    {children}
  </Card>
);

/** Big white pill with a check or cross, optional strike. */
export const PillMark: React.FC<{ at: number; text: string; kind?: "yes" | "no"; strike?: boolean; size?: number; glow?: boolean }> = ({ at, text, kind = "yes", strike, size = 40, glow }) => {
  const { t } = useT();
  const st = strike ? prog(t, at + 0.35, at + 0.7) : 0;
  return (
    <div style={{ position: "relative", display: "inline-flex", alignItems: "center", gap: 16, padding: `${size * 0.5}px ${size * 0.85}px`, borderRadius: 999, background: glow ? B.red : B.white, color: glow ? B.white : B.ink, fontFamily: F, fontSize: size, fontWeight: 600, whiteSpace: "nowrap", boxShadow: glow ? "0 20px 50px rgba(211,9,50,0.5), 0 0 40px rgba(211,9,50,0.35)" : "0 24px 60px rgba(0,0,0,0.4)" }}>
      {kind === "yes" ? <Check s={size * 0.9} c={glow ? "#fff" : B.red} /> : <Cross s={size * 0.85} />}
      {T(text)}
      {strike && <div style={{ position: "absolute", left: 24, right: 24, top: "50%", height: 5, background: B.red, borderRadius: 3, transformOrigin: "left", transform: `scaleX(${st}) rotate(-2deg)` }} />}
    </div>
  );
};

/** Chapter title card. */
export const ChapterCard: React.FC<{ n: string; title: Tok[]; eyebrow: string }> = ({ n, title, eyebrow }) => (
  <AbsoluteFill style={{ display: "flex", alignItems: "center", justifyContent: "center" }}>
    <div style={{ display: "flex", alignItems: "center", gap: 50 }}>
      <div style={{ fontSize: 230, fontWeight: 550, letterSpacing: "-0.06em", lineHeight: 1, fontFamily: F, ...hl }}>{n}</div>
      <div>
        <Eyebrow at={0.1}>{eyebrow}</Eyebrow>
        <div style={{ height: 14 }} />
        <KHead at={0.2} size={104} words={title} />
      </div>
    </div>
  </AbsoluteFill>
);

/** Document card (sample). */
export const DocCard: React.FC<{ icon: React.ReactNode; title: string; lines: string[]; at: number; w?: number }> = ({ icon, title, lines, at, w = 480 }) => {
  const { t } = useT();
  return (
    <Card style={{ width: w, padding: "38px 38px 34px", display: "flex", flexDirection: "column", gap: 20, position: "relative", overflow: "hidden" }}>
      {icon}
      <div style={{ fontSize: 44, fontWeight: 600, letterSpacing: "-0.03em", lineHeight: 1.05 }}>{T(title)}</div>
      {lines.map((l, i) => {
        const p = prog(t, at + 0.6 + i * 0.5, at + 1.0 + i * 0.5);
        return (
          <div key={i} style={{ display: "flex", gap: 12, alignItems: "flex-start", opacity: p, transform: `translateY(${(1 - p) * 10}px)`, fontSize: 26, fontWeight: 500, color: B.muted, lineHeight: 1.3 }}>
            <span style={{ marginTop: 2 }}><Check s={26} /></span>{T(l)}
          </div>
        );
      })}
    </Card>
  );
};

export const IconBox: React.FC<{ children: React.ReactNode; s?: number; bg?: string }> = ({ children, s = 92, bg = "#FFF1F4" }) => (
  <div style={{ width: s, height: s, borderRadius: s * 0.28, background: bg, display: "grid", placeItems: "center", flexShrink: 0 }}>{children}</div>
);

const ic = (d: React.ReactNode, s = 50) => (
  <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={B.red} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">{d}</svg>
);
export const I = {
  passport: ic(<><rect x={5} y={3} width={14} height={18} rx={2} /><circle cx={12} cy={10} r={3} /><path d="M9 16 H15" /></>),
  home: ic(<><path d="M4 11 L12 4 L20 11" /><path d="M6 10 V20 H18 V10" /><path d="M10 20 V14 H14 V20" /></>),
  note: ic(<><rect x={5} y={3} width={14} height={18} rx={2} /><path d="M8 8 H16 M8 12 H16 M8 16 H13" /></>),
  name: ic(<><path d="M4 7 H20 M4 12 H14 M4 17 H11" /><circle cx={18} cy={16} r={3} /></>),
  pie: ic(<><circle cx={12} cy={12} r={9} /><path d="M12 3 V12 H21" /></>),
  person: ic(<><circle cx={12} cy={8} r={4} /><path d="M4 21 C4 16 8 14 12 14 C16 14 20 16 20 21" /></>),
  clock: ic(<><circle cx={12} cy={12} r={9} /><path d="M12 7 V12 L15.5 14" /></>),
  bank: ic(<><path d="M3 10 L12 4 L21 10 Z" /><path d="M6 11 V18 M10 11 V18 M14 11 V18 M18 11 V18 M3 20 H21" /></>),
  chat: ic(<><path d="M4 5 H20 V16 H9 L5 20 V16 H4 Z" /></>),
  upload: ic(<><path d="M12 16 V4 M7 9 L12 4 L17 9" /><path d="M4 16 V20 H20 V16" /></>),
  doc: ic(<><path d="M6 3 H14 L19 8 V21 H6 Z" /><path d="M14 3 V8 H19" /></>),
  calendar: ic(<><rect x={3} y={5} width={18} height={16} rx={2} /><path d="M3 10 H21 M8 3 V7 M16 3 V7" /></>),
  shield: ic(<><path d="M12 3 L20 6 V12 C20 17 16 20 12 21 C8 20 4 17 4 12 V6 Z" /><path d="M8.5 12 L11 14.5 L15.5 9.5" /></>),
  globe: ic(<><circle cx={12} cy={12} r={9} /><path d="M3 12 H21 M12 3 C 8 7, 8 17, 12 21 M12 3 C 16 7, 16 17, 12 21" /></>),
  laptop: ic(<><rect x={5} y={5} width={14} height={10} rx={1.5} /><path d="M3 19 H21" /></>),
  seal: ic(<><circle cx={12} cy={9} r={6} /><path d="M9 14 L7 21 L12 18 L17 21 L15 14" /></>),
};

/** Simple country node for maps. */
export const Node: React.FC<{ label: string; sub?: string; flag?: React.ReactNode; dim?: boolean; hiColor?: string }> = ({ label, sub, flag, dim }) => (
  <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 14, fontFamily: F, opacity: dim ? 0.55 : 1 }}>
    <div style={{ width: 150, height: 150, borderRadius: 75, background: dim ? "#1A2234" : B.white, border: dim ? "2px dashed rgba(255,255,255,0.35)" : "none", display: "grid", placeItems: "center", boxShadow: dim ? "none" : "0 20px 50px rgba(0,0,0,0.4)" }}>
      {flag}
    </div>
    <div style={{ fontSize: 36, fontWeight: 600, color: B.white, letterSpacing: "-0.02em" }}>{T(label)}</div>
    {sub && <div style={{ fontSize: 24, fontWeight: 500, color: "#AEB9CD" }}>{T(sub)}</div>}
  </div>
);

/** Animated dashed connector. */
export const Link: React.FC<{ at: number; x1: number; y1: number; x2: number; y2: number; color?: string }> = ({ at, x1, y1, x2, y2, color = B.red }) => {
  const { t } = useT();
  const p = prog(t, at, at + 0.8, EASE_IO);
  const dx = x2 - x1, dy = y2 - y1;
  const len = Math.sqrt(dx * dx + dy * dy);
  const ang = (Math.atan2(dy, dx) * 180) / Math.PI;
  const dash = (t * 60) % 40;
  return (
    <div style={{ position: "absolute", left: x1, top: y1, width: len * p, height: 5, transformOrigin: "0 50%", transform: `rotate(${ang}deg)`, backgroundImage: `repeating-linear-gradient(90deg, ${color} 0 22px, transparent 22px 40px)`, backgroundPosition: `${dash}px 0`, filter: "drop-shadow(0 0 8px rgba(211,9,50,0.7))" }} />
  );
};

export const FRFlag: React.FC<{ h?: number }> = ({ h = 60 }) => (
  <svg height={h} viewBox="0 0 30 20" style={{ display: "block", borderRadius: h * 0.1 }}><rect width={10} height={20} fill="#0055A4" /><rect x={10} width={10} height={20} fill="#fff" /><rect x={20} width={10} height={20} fill="#EF4135" /></svg>
);
export const EUFlagS: React.FC<{ h?: number }> = ({ h = 60 }) => (
  <svg height={h} viewBox="0 0 30 20" style={{ display: "block", borderRadius: h * 0.1 }}>
    <rect width={30} height={20} fill="#003399" />
    {Array.from({ length: 12 }, (_, k) => { const a = (k / 12) * Math.PI * 2; return <circle key={k} cx={15 + 6 * Math.cos(a)} cy={10 + 6 * Math.sin(a)} r={0.9} fill="#FFCC00" />; })}
  </svg>
);
export { Flag };

/** Phone frame. */
export const Phone: React.FC<{ children: React.ReactNode; w?: number; h?: number }> = ({ children, w = 440, h = 820 }) => (
  <div style={{ width: w, height: h, borderRadius: 56, background: "#0A0F1C", padding: 16, boxShadow: "0 40px 100px rgba(0,0,0,0.6), 0 0 0 2px rgba(255,255,255,0.12)" }}>
    <div style={{ width: "100%", height: "100%", borderRadius: 42, background: B.page, overflow: "hidden", position: "relative", fontFamily: F }}>{children}</div>
  </div>
);

export const Bar: React.FC<{ p: number; w?: number }> = ({ p, w = 300 }) => (
  <div style={{ width: w, height: 10, borderRadius: 5, background: "#E2E8F2", overflow: "hidden" }}>
    <div style={{ width: `${p * 100}%`, height: "100%", background: `linear-gradient(90deg, ${B.red}, ${B.pink})` }} />
  </div>
);
