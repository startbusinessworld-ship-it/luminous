/**
 * v15: 16:9 YouTube long-form engine (1920x1080). Same Luminos codes as the approved reels (v4/v14 brand),
 * re-laid out for landscape: horizontal camera between scenes, bottom captions, framed real footage.
 */
import React from "react";
import { T } from "./i18n5";
import { AbsoluteFill, Audio, Img, interpolate, OffthreadVideo, Sequence, staticFile } from "remotion";
import { B, clamp, EASE_IO, F, LogoLockup, prog, useSpr, useT, WarpCtx } from "../v14/brand";

export const YT_FPS = 30;

/* ---------- timing ---------- */
export type Wd = [number, number, string];
export type Chunk = { s: number; e: number; words: { s: number; e: number; w: string }[] };
export const chunkWords = (raw: Wd[], maxWords = 6, maxChars = 34): Chunk[] => {
  const words = raw.map(([s, e, w]) => ({ s, e, w }));
  const groups: (typeof words)[] = [];
  let cur: typeof words = [];
  for (const w of words) {
    cur.push(w);
    const chars = cur.reduce((a, x) => a + x.w.length + 1, 0);
    if (cur.length >= maxWords || /[.?!:]$/.test(w.w) || (/,$/.test(w.w) && cur.length >= 3) || chars > maxChars) {
      groups.push(cur);
      cur = [];
    }
  }
  if (cur.length) groups.push(cur);
  return groups.map((g, i) => {
    const e = g[g.length - 1].e;
    const next = i + 1 < groups.length ? groups[i + 1][0].s : e + 0.6;
    return { s: g[0].s, e: Math.min(next, e + 0.45), words: g };
  });
};

/* ---------- background: site hero, landscape ---------- */
export const Stage16: React.FC = () => {
  const { t } = useT();
  const drift = (t * 12) % 96;
  const beam = (i: number, top: number, w: number, dur: number, delay: number) => {
    const p = ((t + delay) % dur) / dur;
    const x = interpolate(p, [0, 1], [-1500, 2300]);
    const op = interpolate(p, [0, 0.12, 0.75, 1], [0, 0.8, 0.8, 0]);
    return <div key={i} style={{ position: "absolute", left: 0, top, width: w, height: 3, transform: `translateX(${x}px) rotate(-14deg)`, opacity: op, background: `linear-gradient(90deg, transparent, ${B.beam} 45%, ${B.blush} 65%, transparent)`, boxShadow: "0 0 14px #ef386c90, 0 0 30px #d3093240" }} />;
  };
  return (
    <AbsoluteFill style={{ background: B.night, overflow: "hidden" }}>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 60% 70% at 8% 0%, rgba(211,9,50,0.30) 0%, rgba(211,9,50,0) 60%), radial-gradient(ellipse 55% 60% at 100% 100%, rgba(120,110,200,0.16) 0%, rgba(0,0,0,0) 60%), linear-gradient(180deg, #0C1425 0%, #111B30 100%)" }} />
      <AbsoluteFill style={{ backgroundImage: "linear-gradient(rgba(255,255,255,0.045) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.045) 1px, transparent 1px)", backgroundSize: "96px 96px", backgroundPosition: `${drift}px ${drift}px` }} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 75% 80% at 50% 45%, rgba(12,20,37,0) 35%, rgba(12,20,37,1) 95%)" }} />
      {beam(0, 260, 1000, 8, 0)}
      {beam(1, 700, 800, 10, 3.6)}
      {beam(2, 1000, 1200, 12, 1.4)}
    </AbsoluteFill>
  );
};

/* ---------- horizontal camera: next scene enters from the right as the previous leaves left ---------- */
export const SceneH: React.FC<{ from: number; to: number; children: React.ReactNode; first?: boolean; last?: boolean }> = ({ from, to, children, first, last }) => {
  const { t } = useT();
  const H = 0.3;
  if (t < from - H || t > to + H) return null;
  const pin = first ? 1 : prog(t, from - H, from + H, EASE_IO);
  const pout = last ? 0 : prog(t, to - H, to + H, EASE_IO);
  const x = (1 - pin) * 700 - pout * 700;
  return <AbsoluteFill style={{ transform: `translateX(${x}px)`, opacity: Math.min(pin * 1.6, 1) * (1 - pout * pout) }}>{children}</AbsoluteFill>;
};

/* ---------- chrome: logo + chapter tag ---------- */
export const Chrome: React.FC<{ tag: string }> = ({ tag }) => (
  <>
    <div style={{ position: "absolute", left: 70, top: 46 }}><LogoLockup h={58} /></div>
    <div style={{ position: "absolute", right: 76, top: 66, fontFamily: F, fontSize: 20, fontWeight: 650, letterSpacing: "0.16em", color: "#AEB9CD", display: "flex", alignItems: "center", gap: 14 }}>
      <span style={{ width: 10, height: 10, borderRadius: 5, background: B.red, boxShadow: "0 0 14px rgba(211,9,50,0.8)" }} />
      {tag}
    </div>
  </>
);

/* ---------- captions: bottom, one line, active word underlined in red ---------- */
export const Captions16: React.FC<{ chunks: Chunk[] }> = ({ chunks }) => {
  const { t } = useT();
  const c = chunks.find((x) => t >= x.s && t < x.e);
  if (!c) return null;
  const p = prog(t, c.s, c.s + 0.2);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, bottom: 58, display: "flex", justifyContent: "center", opacity: p, transform: `translateY(${(1 - p) * 12}px)` }}>
      <div style={{ display: "flex", gap: 14, padding: "12px 28px", borderRadius: 16, background: "rgba(8,13,26,0.62)", backdropFilter: "blur(6px)", fontFamily: F }}>
        {c.words.map((w, i) => {
          const active = t >= w.s && t < w.e + 0.05;
          return (
            <span key={i} style={{ position: "relative", fontSize: 40, fontWeight: 600, letterSpacing: "-0.015em", color: active ? B.white : "rgba(255,255,255,0.66)" }}>
              {w.w}
              <span style={{ position: "absolute", left: 0, right: 0, bottom: -4, height: 4, borderRadius: 2, background: B.red, transformOrigin: "left", transform: `scaleX(${active ? 1 : 0})` }} />
            </span>
          );
        })}
      </div>
    </div>
  );
};

/* ---------- pop-in wrapper ---------- */
export const Pop: React.FC<{ at: number; x: number; y: number; from?: "bottom" | "left" | "right" | "scale" | "top"; children: React.ReactNode; out?: number; center?: boolean; inline?: boolean }> = ({ at, x, y, from = "bottom", children, out, center = true, inline }) => {
  const { t } = useT();
  const s = useSpr(at, { damping: 15, stiffness: 160, mass: 0.8 });
  if (t < at - 0.05) return null;
  const o = out !== undefined ? prog(t, out, out + 0.3, EASE_IO) : 0;
  let tx = 0, ty = 0, sc = 1;
  if (from === "bottom") ty = (1 - s) * 200;
  if (from === "top") ty = (1 - s) * -200;
  if (from === "left") tx = (1 - s) * -400;
  if (from === "right") tx = (1 - s) * 400;
  if (from === "scale") sc = 0.5 + 0.5 * s;
  return (
    <div style={{ position: inline ? "relative" : "absolute", left: inline ? 0 : x, top: inline ? 0 : y, transform: `${center && !inline ? "translate(-50%, -50%)" : ""} translate(${tx}px, ${ty}px) scale(${sc * (1 - o * 0.1)})`, opacity: Math.min(1, s * 2) * (1 - o) }}>
      {children}
    </div>
  );
};

/* ---------- real media framed inside the motion scene ---------- */
export const MediaFrame: React.FC<{ w: number; h: number; children: React.ReactNode; label?: string }> = ({ w, h, children, label }) => (
  <div style={{ width: w, height: h, borderRadius: 28, overflow: "hidden", position: "relative", border: "2px solid rgba(255,255,255,0.18)", boxShadow: "0 40px 100px rgba(0,0,0,0.55), 0 0 60px rgba(211,9,50,0.18)" }}>
    {children}
    {label && (
      <div style={{ position: "absolute", left: 22, bottom: 22, display: "flex", alignItems: "center", gap: 10, padding: "10px 18px", borderRadius: 999, background: "rgba(12,20,37,0.78)", color: B.white, fontFamily: F, fontSize: 20, fontWeight: 600, letterSpacing: "0.04em" }}>
        <span style={{ width: 9, height: 9, borderRadius: 5, background: B.red }} />
        {T(label)}
      </div>
    )}
  </div>
);

export const Clip: React.FC<{ src: string; start: number; at: number; zoom?: [number, number]; dur?: number }> = ({ src, start, at, zoom = [1, 1.06], dur = 6 }) => {
  const { t, fps } = useT();
  const z = interpolate(t, [at, at + dur], zoom, clamp);
  const wp = React.useContext(WarpCtx);
  const realAt = wp ? wp.inv(at) : at;
  return (
    <Sequence from={Math.round(realAt * fps)} layout="none">
      <OffthreadVideo src={staticFile(src)} startFrom={Math.round(start * fps)} muted style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${z})` }} />
    </Sequence>
  );
};

export const Photo: React.FC<{ src: string; at: number; dur?: number; kb?: [number, number] }> = ({ src, at, dur = 6, kb = [1.02, 1.1] }) => {
  const { t } = useT();
  const z = interpolate(t, [at, at + dur], kb, clamp);
  return <Img src={staticFile(src)} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${z})` }} />;
};

/* ---------- audio ---------- */
export const Sfx: React.FC<{ at: number; src: string; vol?: number }> = ({ at, src, vol = 1 }) => {
  const { fps } = useT();
  const wp = React.useContext(WarpCtx);
  const realAt = wp ? wp.inv(at) : at;
  return (
    <Sequence from={Math.max(0, Math.round(realAt * fps))} layout="none">
      <Audio src={staticFile(src)} volume={vol} />
    </Sequence>
  );
};

export const Bed: React.FC<{ src: string; dur: number; vol: number; voEnd: number; loopLen?: number }> = ({ src, dur, vol, voEnd }) => (
  <Audio
    src={staticFile(src)}
    loop
    volume={(f) => {
      const t = f / YT_FPS;
      const fade = interpolate(t, [0, 0.4, dur - 1.2, dur], [0, 1, 1, 0], clamp);
      const lift = interpolate(t, [voEnd, voEnd + 0.5], [1, 2.2], clamp);
      return vol * fade * lift;
    }}
  />
);
