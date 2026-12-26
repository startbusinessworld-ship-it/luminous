/**
 * v13: "mix" reels. Navy motion-design scenes (v4/v5 base style) alternate with REAL Luminos footage and photos
 * (Guangzhou office, team, company kit). One continuous vertical camera (v4 Scene) runs through both kinds.
 * Media clips are pre-cut by scripts/v13_prep.py into public/x/ with PAD seconds of handle on each side.
 */
import React from "react";
import { AbsoluteFill, Audio, Img, interpolate, OffthreadVideo, Sequence, staticFile } from "remotion";
import { B, Card, clamp, EASE_IO, Eyebrow, F, KHead, LogoLockup, prog, Small, Stage, Tok, useSpr, useT } from "../v4/brand";
import { Music, Scene, Sfx } from "../v4/kit";
import { SceneCTA } from "../v5/lib";

export const PAD = 0.4;
export type Wd = [number, number, string];
export type Beat = { at: number; until: number; y: number; node: React.ReactNode; boom?: boolean; from?: "bottom" | "scale" | "left" | "right" };
export type Seg =
  | { kind: "video"; clip: string; from: number; to: number; zoom?: [number, number]; beats?: Beat[] }
  | { kind: "photo"; src: string; from: number; to: number; kb?: [number, number, number, number, number, number]; beats?: Beat[] }
  | { kind: "motion"; from: number; to: number; C: React.FC };
export type MixDef = {
  id: string;
  vo: string;
  voEnd: number;
  words: Wd[];
  hook: { eyebrow: React.ReactNode; head: Tok[]; until: number; y?: number; size?: number };
  segs: Seg[];
  ctaLine: React.ReactNode;
  danger?: [number, number][];
};
export const END = 3.8;
export const mixDuration = (d: MixDef) => d.segs[d.segs.length - 1].to + END;

/* ---------- beats on footage ---------- */
const Pop: React.FC<{ b: Beat }> = ({ b }) => {
  const { t } = useT();
  const s = useSpr(b.at, { damping: 15, stiffness: 170, mass: 0.8 });
  if (t < b.at - 0.05 || t > b.until + 0.4) return null;
  const out = prog(t, b.until, b.until + 0.3, EASE_IO);
  const from = b.from ?? "scale";
  const tx = from === "left" ? (1 - s) * -500 : from === "right" ? (1 - s) * 500 : 0;
  const ty = from === "bottom" ? (1 - s) * 220 : 0;
  const sc = from === "scale" ? 0.55 + 0.45 * s : 1;
  return (
    <div style={{ position: "absolute", left: 540, top: b.y, transform: `translate(-50%, -50%) translate(${tx}px, ${ty}px) scale(${sc * (1 - out * 0.15)})`, opacity: Math.min(1, s * 2) * (1 - out) }}>
      {b.node}
    </div>
  );
};

/** Brand grade over real footage: navy top/bottom for legibility + red corner glow. */
const Grade: React.FC = () => (
  <>
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(12,20,37,0.66) 0%, rgba(12,20,37,0) 20%, rgba(12,20,37,0) 48%, rgba(12,20,37,0.55) 70%, rgba(12,20,37,0.88) 100%)" }} />
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 70% 40% at 0% 0%, rgba(211,9,50,0.24), rgba(211,9,50,0) 70%)" }} />
  </>
);

const VideoSeg: React.FC<{ s: Extract<Seg, { kind: "video" }> }> = ({ s }) => {
  const { t, fps } = useT();
  const [z0, z1] = s.zoom ?? [1.0, 1.06];
  const z = interpolate(t, [s.from, s.to], [z0, z1], clamp);
  return (
    <AbsoluteFill style={{ background: B.night }}>
      <Sequence from={Math.round((s.from - PAD) * fps)} layout="none">
        <AbsoluteFill style={{ transform: `scale(${z})` }}>
          <OffthreadVideo src={staticFile(s.clip)} muted style={{ width: 1080, height: 1920 }} />
        </AbsoluteFill>
      </Sequence>
      <Grade />
      {(s.beats ?? []).map((b, i) => <Pop key={i} b={b} />)}
    </AbsoluteFill>
  );
};

const PhotoSeg: React.FC<{ s: Extract<Seg, { kind: "photo" }> }> = ({ s }) => {
  const { t } = useT();
  const [x0, y0, s0, x1, y1, s1] = s.kb ?? [0, 0, 1.04, 0, -30, 1.14];
  const p = interpolate(t, [s.from - 0.3, s.to + 0.3], [0, 1], clamp);
  const x = x0 + (x1 - x0) * p, y = y0 + (y1 - y0) * p, sc = s0 + (s1 - s0) * p;
  return (
    <AbsoluteFill style={{ background: B.night, overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `translate(${x}px, ${y}px) scale(${sc})` }}>
        <Img src={staticFile(s.src)} style={{ width: 1080, height: 1920, objectFit: "cover" }} />
      </AbsoluteFill>
      <Grade />
      {(s.beats ?? []).map((b, i) => <Pop key={i} b={b} />)}
    </AbsoluteFill>
  );
};

/** Real photo/video framed as a card inside a motion scene (the "mix" look). */
export const MediaCard: React.FC<{ at: number; x?: number; y: number; w: number; h: number; src: string; video?: boolean; segFrom?: number; rot?: number; label?: string }> = ({ at, x = 540, y, w, h, src, video, segFrom = 0, rot = 0, label }) => {
  const { t, fps } = useT();
  const s = useSpr(at, { damping: 15, stiffness: 150, mass: 0.9 });
  if (t < at - 0.05) return null;
  const kb = 1.04 + 0.06 * interpolate(t, [at, at + 6], [0, 1], clamp);
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: h, transform: `translate(-50%, 0) translateY(${(1 - s) * 240}px) rotate(${rot * s}deg) scale(${0.85 + 0.15 * s})`, opacity: Math.min(1, s * 2) }}>
      <div style={{ position: "absolute", inset: 0, borderRadius: 30, overflow: "hidden", border: "6px solid #fff", boxShadow: "0 40px 90px rgba(0,0,0,0.55), 0 0 60px rgba(211,9,50,0.22)", background: B.night2 }}>
        <div style={{ position: "absolute", inset: 0, transform: `scale(${kb})` }}>
          {video ? (
            <Sequence from={Math.round((segFrom - PAD) * fps)} layout="none">
              <OffthreadVideo src={staticFile(src)} muted style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            </Sequence>
          ) : (
            <Img src={staticFile(src)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          )}
        </div>
      </div>
      {label && (
        <div style={{ position: "absolute", left: 22, top: 22, display: "flex", alignItems: "center", gap: 10, background: "rgba(12,20,37,0.82)", borderRadius: 999, padding: "10px 20px 10px 14px", fontFamily: F, fontSize: 22, fontWeight: 650, letterSpacing: "0.1em", color: "#fff" }}>
          <span style={{ width: 12, height: 12, borderRadius: 6, background: B.red, boxShadow: "0 0 12px rgba(211,9,50,0.9)" }} />
          {label}
        </div>
      )}
    </div>
  );
};

/* ---------- captions (v7 style, readable on footage and on navy) ---------- */
const Captions: React.FC<{ words: Wd[]; hideFrom: number }> = ({ words, hideFrom }) => {
  const { t } = useT();
  if (t > hideFrom - 0.05) return null;
  const W = words.map(([s, e, w]) => ({ s, e: Math.max(e, s + 0.12), w }));
  const groups: typeof W[] = [];
  let cur: typeof W = [];
  for (const w of W) {
    cur.push(w);
    const chars = cur.reduce((a, x) => a + x.w.length, 0);
    if (cur.length === 3 || /[,.?:!]$/.test(w.w) || chars > 15) { groups.push(cur); cur = []; }
  }
  if (cur.length) groups.push(cur);
  const g = groups.find((x, i) => t >= (i === 0 ? -1 : x[0].s - 0.04) && t < (i + 1 < groups.length ? groups[i + 1][0].s - 0.04 : x[x.length - 1].e + 0.5));
  if (!g) return null;
  const p = g === groups[0] ? 1 : interpolate(t, [g[0].s - 0.04, g[0].s + 0.14], [0, 1], clamp);
  return (
    <div style={{ position: "absolute", left: 90, right: 90, top: 1450, display: "flex", justifyContent: "center", flexWrap: "wrap", gap: 18, fontFamily: F, opacity: p, transform: `translateY(${(1 - p) * 14}px) scale(${0.94 + 0.06 * p})` }}>
      {g.map((w, i) => {
        const active = t >= w.s - 0.03 && t < w.e + 0.05;
        const spoken = t >= w.s - 0.03;
        return (
          <span key={i} style={{ position: "relative", fontSize: 64, fontWeight: 700, letterSpacing: "-0.025em", color: spoken ? B.white : "rgba(255,255,255,0.55)", textShadow: "0 3px 0 rgba(12,20,37,0.55), 0 6px 26px rgba(0,0,0,0.75)", transform: `scale(${active ? 1.06 : 1})` }}>
            {w.w}
            <span style={{ position: "absolute", left: 0, right: 0, bottom: -4, height: 7, borderRadius: 4, background: B.red, transformOrigin: "left", transform: `scaleX(${active ? 1 : 0})`, boxShadow: "0 0 14px rgba(211,9,50,0.8)" }} />
          </span>
        );
      })}
    </div>
  );
};

/** Hook card: fully visible from frame 0 (cover + thumbnail rule). */
const Hook: React.FC<{ h: MixDef["hook"] }> = ({ h }) => {
  const { t } = useT();
  if (t > h.until + 0.5) return null;
  const out = prog(t, h.until, h.until + 0.35, EASE_IO);
  return (
    <div style={{ position: "absolute", left: 80, right: 80, top: h.y ?? 860, opacity: 1 - out, transform: `translateY(${-out * 40}px)` }}>
      <div style={{ background: "rgba(12,20,37,0.8)", border: "1.5px solid rgba(255,255,255,0.14)", borderRadius: 30, padding: "30px 38px 36px", boxShadow: "0 30px 80px rgba(0,0,0,0.45), 0 0 60px rgba(211,9,50,0.25)" }}>
        <Eyebrow at={-1}>{h.eyebrow}</Eyebrow>
        <div style={{ height: 18 }} />
        <KHead at={-1} size={h.size ?? 72} words={h.head} stagger={0.045} />
      </div>
    </div>
  );
};

export const MixReel: React.FC<{ d: MixDef }> = ({ d }) => {
  const { t } = useT();
  const dur = mixDuration(d);
  const endAt = d.segs[d.segs.length - 1].to;
  const allBeats = d.segs.flatMap((s) => (s.kind === "motion" ? [] : s.beats ?? []));
  let danger = 0;
  for (const [a, b] of d.danger ?? []) danger = Math.max(danger, interpolate(t, [a - 0.3, a + 0.3, b - 0.3, b + 0.2], [0, 1, 1, 0], clamp));
  let sx = 0, sy = 0;
  for (const b of allBeats.filter((x) => x.boom)) {
    const dd = t - b.at;
    if (dd >= 0 && dd < 0.45) {
      const a = 10 * Math.exp(-dd * 9);
      sx += a * Math.sin(dd * 90);
      sy += a * Math.cos(dd * 70);
    }
  }
  const cta = prog(t, endAt - 0.3, endAt + 0.35, EASE_IO);
  return (
    <AbsoluteFill style={{ background: B.night }}>
      <Stage danger={danger} />
      <AbsoluteFill style={{ transform: `translate(${sx}px, ${sy}px)` }}>
        {d.segs.map((s, i) => (
          <Scene key={i} from={s.from} to={s.to} first={i === 0}>
            {s.kind === "video" ? <VideoSeg s={s} /> : s.kind === "photo" ? <PhotoSeg s={s} /> : <s.C />}
          </Scene>
        ))}
      </AbsoluteFill>
      {t > endAt - 0.4 && (
        <AbsoluteFill style={{ transform: `translateY(${(1 - cta) * 900}px)`, opacity: Math.min(1, cta * 1.6) }}>
          <AbsoluteFill style={{ transform: "scale(0.86)", transformOrigin: "540px 900px" }}>
            <SceneCTA at={endAt + 0.05} urlAt={endAt + 0.55} waAt={endAt + 1.6} line={d.ctaLine} />
          </AbsoluteFill>
        </AbsoluteFill>
      )}
      <Hook h={d.hook} />
      <div style={{ position: "absolute", top: 200, left: 90, opacity: 1 - prog(t, endAt - 0.3, endAt) }}>
        <LogoLockup h={96} />
      </div>
      <Captions words={d.words} hideFrom={endAt - 0.1} />
      <AbsoluteFill style={{ background: "#000", opacity: interpolate(t, [dur - 0.35, dur], [0, 1], clamp) }} />
      <Audio src={staticFile(d.vo)} />
      <Music dur={dur} vol={0.06} src="music4.mp3" voEnd={d.voEnd} />
      {d.segs.slice(1).map((s) => <Sfx key={s.from} at={s.from - 0.2} src="sfx/whoosh.wav" vol={0.3} />)}
      {allBeats.map((b, i) => <Sfx key={`b${i}`} at={b.at} src={b.boom ? "sfx/boom.wav" : "sfx/pop.wav"} vol={b.boom ? 0.45 : 0.25} />)}
    </AbsoluteFill>
  );
};

/* ---------- small shared motion pieces ---------- */
export const Top: React.FC<{ children: React.ReactNode; y?: number }> = ({ children, y = 380 }) => <div style={{ position: "absolute", left: 80, right: 80, top: y }}>{children}</div>;
export const Tile: React.FC<{ bg?: string; children: React.ReactNode; s?: number }> = ({ bg = B.soft, children, s = 74 }) => (
  <div style={{ width: s, height: s, borderRadius: s * 0.27, background: bg, display: "grid", placeItems: "center", flexShrink: 0 }}>{children}</div>
);
export const NCard: React.FC<{ icon: React.ReactNode; label: string; text: React.ReactNode; w?: number }> = ({ icon, label, text, w = 880 }) => (
  <Card style={{ width: w, padding: "26px 32px", display: "flex", gap: 24, alignItems: "center" }}>
    {icon}
    <div>
      <Small color={B.red}>{label}</Small>
      <div style={{ fontSize: 38, fontWeight: 600, letterSpacing: "-0.02em", lineHeight: 1.18, marginTop: 4 }}>{text}</div>
    </div>
  </Card>
);
export const Num: React.FC<{ n: number | string; s?: number }> = ({ n, s = 74 }) => (
  <div style={{ width: s, height: s, borderRadius: s / 2, background: B.red, color: "#fff", display: "grid", placeItems: "center", fontFamily: F, fontSize: s * 0.5, fontWeight: 650, flexShrink: 0, boxShadow: "0 10px 30px rgba(211,9,50,0.5)" }}>{n}</div>
);
