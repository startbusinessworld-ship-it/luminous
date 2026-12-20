import React from "react";
import { T as TR_, W as WR_ } from "../v15/i18n5";
import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";

/** Luminos brand tokens, taken from luminoscorp.com (fintech.css). */
export const B = {
  night: "#0C1425",
  night2: "#101827",
  panel: "#141B2A",
  ink: "#101827",
  red: "#D91E43",
  redDeep: "#AA0E2B",
  beam: "#D30932",
  pink: "#FF9CAA",
  blush: "#FFB8CE",
  lilac: "#B7B0E7",
  muted: "#59667B",
  mutedDark: "#AEB9CD",
  line: "#D8DFEB",
  soft: "#F0F4FA",
  page: "#F6F8FC",
  white: "#FFFFFF",
  green: "#1E8E5A",
  greenSoft: "#D7ECE3",
};
export const F = "'DM Sans Var', 'DM Sans', 'Noto Sans SC', sans-serif";
export const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const EASE = Easing.bezier(0.22, 1, 0.36, 1); // expo-out feel
export const EASE_IO = Easing.bezier(0.65, 0, 0.35, 1);

/** While t < freeze, children see time = freeze (used to show the first scene fully built from frame 0). */
export const FreezeCtx = React.createContext<number | null>(null);
/** Optional time warp (seconds -> seconds): used by translated versions so EN-timed animations follow a dubbed voice. */
export type Warp = { fwd: (s: number) => number; inv: (s: number) => number };
export const WarpCtx = React.createContext<Warp | null>(null);
export const useT = () => {
  const raw = useCurrentFrame();
  const { fps } = useVideoConfig();
  const fz = React.useContext(FreezeCtx);
  const wp = React.useContext(WarpCtx);
  let frame = fz !== null && raw < Math.round(fz * fps) ? Math.round(fz * fps) : raw;
  if (wp) frame = wp.fwd(frame / fps) * fps;
  return { frame, fps, t: frame / fps };
};
/** 0..1 progress between two times, eased. */
export const prog = (t: number, a: number, b: number, e = EASE) => interpolate(t, [a, b], [0, 1], { ...clamp, easing: e });
export const useSpr = (at: number, cfg: { damping?: number; stiffness?: number; mass?: number } = { damping: 16, stiffness: 170 }) => {
  const { frame, fps } = useT();
  return spring({ frame: frame - Math.round(at * fps), fps, config: cfg });
};

/** Real Luminos logo (logo.svg from the site): white mark, wordmark weight 300 and 徕米诺. */
export const LogoLockup: React.FC<{ h?: number }> = ({ h = 74 }) => (
  <svg height={h} viewBox="0 0 420 130" style={{ display: "block" }}>
    <g transform="translate(8,8)">
      <g transform="translate(56,56)">
        <ellipse cx="0" cy="4" rx="50" ry="15" fill="none" stroke="white" strokeWidth="3" transform="rotate(-22)" />
        <path d="M2,0 L2,-30 A30,30 0 0,1 32,0 Z" fill="white" />
        <path d="M-2,0 L-2,30 A30,30 0 0,1 -32,0 Z" fill="white" />
        <line x1="0" y1="-34" x2="0" y2="34" stroke={B.night} strokeWidth="3.5" />
        <line x1="-34" y1="0" x2="34" y2="0" stroke={B.night} strokeWidth="3.5" />
      </g>
      <text x="124" y="50" fontFamily={F} fontSize="52" fontWeight={300} fill="white" letterSpacing="-0.5">Luminos</text>
      <text x="126" y="96" fontFamily="'Luminos Han', sans-serif" fontSize="30" fontWeight={300} fill="white" letterSpacing="7">徕米诺</text>
    </g>
  </svg>
);

/** Site hero background: deep night navy, red glow, drifting grid, travelling neon beams. */
export const Stage: React.FC<{ danger?: number }> = ({ danger = 0 }) => {
  const { t } = useT();
  const drift = (t * 14) % 96;
  const beam = (i: number, top: number, w: number, dur: number, delay: number) => {
    const p = (((t + delay) % dur) / dur);
    const x = interpolate(p, [0, 1], [-1400, 1600]);
    const op = interpolate(p, [0, 0.12, 0.75, 1], [0, 0.85, 0.85, 0]);
    return (
      <div key={i} style={{ position: "absolute", left: 0, top, width: w, height: 3, transform: `translateX(${x}px) rotate(-18deg)`, opacity: op, background: `linear-gradient(90deg, transparent, ${B.beam} 45%, ${B.blush} 65%, transparent)`, boxShadow: "0 0 14px #ef386c90, 0 0 30px #d3093240" }} />
    );
  };
  return (
    <AbsoluteFill style={{ background: B.night, overflow: "hidden" }}>
      <AbsoluteFill style={{ background: `radial-gradient(ellipse 90% 55% at 15% 8%, rgba(211,9,50,${0.28 + danger * 0.25}) 0%, rgba(211,9,50,0) 60%), radial-gradient(ellipse 80% 50% at 100% 100%, rgba(120,110,200,${0.16 * (1 - danger)}) 0%, rgba(0,0,0,0) 60%), linear-gradient(180deg, #0C1425 0%, #111B30 100%)` }} />
      <AbsoluteFill style={{ backgroundImage: "linear-gradient(rgba(255,255,255,0.045) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.045) 1px, transparent 1px)", backgroundSize: "96px 96px", backgroundPosition: `${drift}px ${drift}px` }} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 85% 70% at 50% 40%, rgba(12,20,37,0) 30%, rgba(12,20,37,1) 92%)" }} />
      {beam(0, 380, 900, 7, 0)}
      {beam(1, 1020, 700, 9, 3.6)}
      {beam(2, 1640, 1100, 11, 1.4)}
    </AbsoluteFill>
  );
};

/** Eyebrow label with the pulsing red status dot, as on the site. */
export const Eyebrow: React.FC<{ children: React.ReactNode; at: number; color?: string }> = ({ children, at, color = "#C9D2E3" }) => {
  const { t } = useT();
  const p = prog(t, at, at + 0.5);
  const pulse = 6 + Math.sin(t * 4) * 3;
  if (typeof children === "string") children = TR_(children);
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 18, fontFamily: F, fontSize: 25, fontWeight: 650, letterSpacing: "0.13em", color, opacity: p, transform: `translateX(${(1 - p) * -30}px)` }}>
      <span style={{ width: 12, height: 12, borderRadius: 6, background: B.red, boxShadow: `0 0 0 ${pulse}px rgba(205,18,56,0.16), 0 0 18px rgba(211,9,50,0.6)` }} />
      {children}
    </div>
  );
};

/** Gradient highlight used on the site hero ("in Hong Kong"). */
export const hl: React.CSSProperties = {
  background: `linear-gradient(100deg, #FF4D6D 0%, ${B.pink} 55%, ${B.blush} 100%)`,
  WebkitBackgroundClip: "text",
  backgroundClip: "text",
  color: "transparent",
};

export type Tok = string | { w: string; hl?: boolean; node?: React.ReactNode };

/** Kinetic headline: words rise out of a mask, staggered (site h1 style: weight 550, tight tracking). */
export const KHead: React.FC<{ at: number; words: Tok[]; size?: number; color?: string; out?: number; align?: "left" | "center"; stagger?: number }> = ({ at, words: words0, size = 104, color = B.white, out, align = "left", stagger = 0.055 }) => {
  const words = WR_(words0);
  const { t } = useT();
  const ex = out !== undefined ? prog(t, out, out + 0.35, EASE_IO) : 0;
  return (
    <div style={{ display: "flex", flexWrap: "wrap", justifyContent: align === "center" ? "center" : "flex-start", columnGap: size * 0.26, rowGap: 0, fontFamily: F, fontSize: size, fontWeight: 550, letterSpacing: "-0.045em", lineHeight: 1.08, color }}>
      {words.map((tok, i) => {
        const w = typeof tok === "string" ? tok : tok.w;
        const isHl = typeof tok !== "string" && tok.hl;
        const node = typeof tok !== "string" ? tok.node : null;
        const p = prog(t, at + i * stagger, at + i * stagger + 0.6);
        const e = prog(t, (out ?? 999) + i * 0.025, (out ?? 999) + i * 0.025 + 0.35, EASE_IO);
        return (
          <span key={i} style={{ display: "inline-flex", alignItems: "center", overflow: "hidden", paddingBottom: size * 0.12, marginBottom: -size * 0.12 }}>
            <span style={{ display: "inline-block", transform: `translateY(${(1 - p) * 110 - e * 110}%)`, ...(isHl ? hl : {}) }}>{w}</span>
            {node && <span style={{ display: "inline-block", marginLeft: size * 0.18, transform: `scale(${p * (1 - e)})` }}>{node}</span>}
          </span>
        );
      })}
      <span style={{ display: "none" }}>{ex}</span>
    </div>
  );
};

export const Card: React.FC<{ children: React.ReactNode; style?: React.CSSProperties; dark?: boolean }> = ({ children, style, dark }) => (
  <div style={{ background: dark ? "#1A2234" : B.white, border: `1.5px solid ${dark ? "rgba(255,255,255,0.14)" : "#FFFFFF"}`, borderRadius: 26, boxShadow: dark ? "0 30px 80px rgba(0,0,0,0.35)" : "0 30px 80px rgba(7,23,35,0.45), 0 0 40px rgba(211,9,50,0.10)", fontFamily: F, color: dark ? B.white : B.ink, ...style }}>
    {children}
  </div>
);

export const Small: React.FC<{ children: React.ReactNode; color?: string; style?: React.CSSProperties }> = ({ children, color = B.muted, style }) => (
  <div style={{ fontFamily: F, fontSize: 20, fontWeight: 650, letterSpacing: "0.12em", color, ...style }}>{typeof children === "string" ? TR_(children) : children}</div>
);

export const Flag: React.FC<{ h?: number }> = ({ h = 60 }) => {
  const star = (cx: number, cy: number, r: number) => {
    const pts = Array.from({ length: 10 }, (_, k) => {
      const a = (Math.PI / 5) * k - Math.PI / 2;
      const rr = k % 2 ? r * 0.38 : r;
      return `${cx + rr * Math.cos(a)},${cy + rr * Math.sin(a)}`;
    }).join(" ");
    return <polygon points={pts} fill="#FFDE00" />;
  };
  return (
    <svg height={h} viewBox="0 0 30 20" style={{ display: "block", borderRadius: h * 0.1, boxShadow: "0 6px 18px rgba(0,0,0,0.35)" }}>
      <rect width={30} height={20} fill="#DE2910" />
      {star(5, 5, 3)}
      {star(10, 2, 1)}
      {star(12, 4, 1)}
      {star(12, 7, 1)}
      {star(10, 9, 1)}
    </svg>
  );
};

export const HKFlag: React.FC<{ h?: number }> = ({ h = 60 }) => (
  <svg height={h} viewBox="0 0 30 20" style={{ display: "block", borderRadius: h * 0.1, boxShadow: "0 6px 18px rgba(0,0,0,0.35)" }}>
    <rect width={30} height={20} fill="#DE2910" />
    {[0, 72, 144, 216, 288].map((r) => (
      <path key={r} d="M15 10 C 13.2 7.6, 13.6 5.4, 15.6 4.4 C 14.6 6.2, 15.6 7.8, 15 10 Z" fill="#fff" transform={`rotate(${r} 15 10)`} />
    ))}
  </svg>
);

export const Check: React.FC<{ s?: number; c?: string }> = ({ s = 34, c = B.red }) => (
  <svg width={s} height={s} viewBox="0 0 24 24"><path d="M4 12.5 L9.5 18 L20 6.5" fill="none" stroke={c} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" /></svg>
);
export const Cross: React.FC<{ s?: number; c?: string }> = ({ s = 34, c = B.red }) => (
  <svg width={s} height={s} viewBox="0 0 24 24"><path d="M6 6 L18 18 M18 6 L6 18" fill="none" stroke={c} strokeWidth={3} strokeLinecap="round" /></svg>
);
export const Arrow: React.FC<{ s?: number; c?: string }> = ({ s = 30, c = "#fff" }) => (
  <svg width={s} height={s} viewBox="0 0 24 24"><path d="M7 17 L17 7 M9 7 H17 V15" fill="none" stroke={c} strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" /></svg>
);
