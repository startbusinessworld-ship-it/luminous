/**
 * v7: talking-head reels from the presenter's rushes (81, 85, 169).
 * Live footage full frame + Luminos motion-design overlay, centred captions, Instagram-safe margins,
 * then the branded CTA end card.
 */
import React from "react";
import { AbsoluteFill, interpolate, OffthreadVideo, staticFile } from "remotion";
import { B, Card, Check, clamp, Cross, EASE, EASE_IO, Eyebrow, F, HKFlag, KHead, LogoLockup, prog, Small, Stage, Tok, useSpr, useT } from "../v4/brand";
import { Music, Sfx } from "../v4/kit";
import { Alert, BankIcon, hlSpan, Pill, Row, SceneCTA } from "../v5/lib";

export type Wd = [number, string]; // start (s, edited timeline), word
type Beat = { at: number; until: number; y: number; node: React.ReactNode; boom?: boolean; from?: "bottom" | "scale" | "left" | "right" };
export type TalkDef = {
  id: string;
  clip: string;
  clipDur: number;
  cuts: number[]; // jump-cut times in the edited clip
  words: Wd[];
  hook: { eyebrow: string; head: Tok[]; until: number };
  beats: Beat[];
  ctaLine: React.ReactNode;
};

const END = 3.8; // end-card length
export const talkDuration = (d: TalkDef) => d.clipDur + END;

/* ---------- pieces ---------- */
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

export const NCard: React.FC<{ icon: React.ReactNode; label: string; text: React.ReactNode; labelColor?: string; w?: number }> = ({ icon, label, text, labelColor = B.red, w = 860 }) => (
  <Card style={{ width: w, padding: "26px 32px", display: "flex", gap: 24, alignItems: "center" }}>
    {icon}
    <div>
      <Small color={labelColor}>{label}</Small>
      <div style={{ fontSize: 38, fontWeight: 600, letterSpacing: "-0.02em", lineHeight: 1.18, marginTop: 4 }}>{text}</div>
    </div>
  </Card>
);
export const HKIcon: React.FC = () => (
  <div style={{ width: 74, height: 74, borderRadius: 20, background: B.soft, display: "grid", placeItems: "center", flexShrink: 0 }}><HKFlag h={40} /></div>
);
export const ChatIcon: React.FC<{ s?: number }> = ({ s = 40 }) => (
  <svg width={s} height={s} viewBox="0 0 24 24"><path d="M3 4 h18 v12 h-10 l-5 4 v-4 h-3 z" fill="#fff" /></svg>
);
export { Alert, BankIcon, Check, Cross, Pill, Row, hlSpan };

/** Captions: centred block (top ~1330 px), well inside Instagram's UI margins. */
const Captions: React.FC<{ words: Wd[]; hideFrom: number }> = ({ words, hideFrom }) => {
  const { t } = useT();
  if (t > hideFrom - 0.05) return null;
  const W = words.map(([s, w], i) => ({ s, w, e: Math.min(i + 1 < words.length ? words[i + 1][0] : s + 0.6, s + 0.7) }));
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
    <div style={{ position: "absolute", left: 100, right: 100, top: 1310, display: "flex", justifyContent: "center", flexWrap: "wrap", gap: 18, fontFamily: F, opacity: p, transform: `translateY(${(1 - p) * 14}px) scale(${0.94 + 0.06 * p})` }}>
      {g.map((w, i) => {
        const active = t >= w.s - 0.03 && t < w.e + 0.05;
        const spoken = t >= w.s - 0.03;
        return (
          <span key={i} style={{ position: "relative", fontSize: 66, fontWeight: 700, letterSpacing: "-0.025em", color: spoken ? B.white : "rgba(255,255,255,0.55)", textShadow: "0 3px 0 rgba(12,20,37,0.55), 0 6px 26px rgba(0,0,0,0.75)", transform: `scale(${active ? 1.06 : 1})` }}>
            {w.w}
            <span style={{ position: "absolute", left: 0, right: 0, bottom: -4, height: 7, borderRadius: 4, background: B.red, transformOrigin: "left", transform: `scaleX(${active ? 1 : 0})`, boxShadow: "0 0 14px rgba(211,9,50,0.8)" }} />
          </span>
        );
      })}
    </div>
  );
};

const Hook: React.FC<{ h: TalkDef["hook"] }> = ({ h }) => {
  const { t } = useT();
  if (t > h.until + 0.5) return null;
  const inP = 1; // visible from the very first frame (cover + no blank start)
  const out = prog(t, h.until, h.until + 0.35, EASE_IO);
  return (
    <div style={{ position: "absolute", left: 90, right: 90, top: 860, opacity: inP * (1 - out), transform: `translateY(${(1 - inP) * 60 - out * 40}px)` }}>
      <div style={{ background: "rgba(12,20,37,0.78)", border: "1.5px solid rgba(255,255,255,0.14)", borderRadius: 30, padding: "30px 38px 36px", boxShadow: "0 30px 80px rgba(0,0,0,0.45), 0 0 60px rgba(211,9,50,0.25)" }}>
        <Eyebrow at={-1}>{h.eyebrow}</Eyebrow>
        <div style={{ height: 18 }} />
        <KHead at={-1} size={70} words={h.head} stagger={0.045} />
      </div>
    </div>
  );
};

/** Live footage with punch-in on every jump cut, slow push-in, then pushed up by the end card. */
const Footage: React.FC<{ d: TalkDef }> = ({ d }) => {
  const { t } = useT();
  const seg = d.cuts.filter((c) => t >= c).length;
  const zoom = (seg % 2 === 1 ? 1.08 : 1.0) + 0.03 * (t / d.clipDur);
  const leave = prog(t, d.clipDur - 0.3, d.clipDur + 0.35, EASE_IO);
  return (
    <AbsoluteFill style={{ transform: `translateY(${-leave * 520}px)`, opacity: 1 - leave * leave }}>
      <AbsoluteFill style={{ transform: `scale(${zoom})`, transformOrigin: "50% 32%" }}>
        <OffthreadVideo src={staticFile(d.clip)} style={{ width: 1080, height: 1920 }} endAt={Math.round(d.clipDur * 30) - 1} />
      </AbsoluteFill>
      {/* brand grade: navy vignette top + bottom for legibility */}
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(12,20,37,0.62) 0%, rgba(12,20,37,0) 22%, rgba(12,20,37,0) 50%, rgba(12,20,37,0.55) 75%, rgba(12,20,37,0.82) 100%)" }} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 70% 40% at 0% 0%, rgba(211,9,50,0.22), rgba(211,9,50,0) 70%)" }} />
    </AbsoluteFill>
  );
};

export const TalkReel: React.FC<{ d: TalkDef }> = ({ d }) => {
  const { t } = useT();
  const dur = talkDuration(d);
  const endAt = d.clipDur;
  const cta = prog(t, endAt - 0.3, endAt + 0.35, EASE_IO);
  let sx = 0, sy = 0;
  for (const b of d.beats.filter((x) => x.boom)) {
    const dd = t - b.at;
    if (dd >= 0 && dd < 0.45) {
      const a = 10 * Math.exp(-dd * 9);
      sx += a * Math.sin(dd * 90);
      sy += a * Math.cos(dd * 70);
    }
  }
  return (
    <AbsoluteFill style={{ background: B.night }}>
      {t > endAt - 0.4 && <Stage />}
      {t < endAt + 0.5 && (
        <AbsoluteFill style={{ transform: `translate(${sx}px, ${sy}px)` }}>
          <Footage d={d} />
          <AbsoluteFill style={{ opacity: 1 - prog(t, endAt - 0.35, endAt - 0.05) }}>
            <Hook h={d.hook} />
            {d.beats.map((b, i) => <Pop key={i} b={b} />)}
          </AbsoluteFill>
        </AbsoluteFill>
      )}
      {t > endAt - 0.4 && (
        <AbsoluteFill style={{ transform: `translateY(${(1 - cta) * 900}px)`, opacity: Math.min(1, cta * 1.6) }}>
          <AbsoluteFill style={{ transform: "scale(0.86)", transformOrigin: "540px 900px" }}>
            <SceneCTA at={endAt + 0.05} urlAt={endAt + 0.55} waAt={endAt + 1.6} line={d.ctaLine} />
          </AbsoluteFill>
        </AbsoluteFill>
      )}
      <div style={{ position: "absolute", top: 230, left: 100, opacity: 1 - prog(t, endAt - 0.3, endAt) }}>
        <LogoLockup h={100} />
      </div>
      <Captions words={d.words} hideFrom={endAt - 0.1} />
      <AbsoluteFill style={{ background: "#000", opacity: interpolate(t, [dur - 0.35, dur], [0, 1], clamp) }} />
      <Music dur={dur} vol={0.3} src="music_work.mp3" voEnd={endAt} />
      <Sfx at={endAt - 0.35} src="sfx/whoosh.wav" vol={0.35} />
      {d.beats.map((b, i) => <Sfx key={i} at={b.at} src={b.boom ? "sfx/boom.wav" : "sfx/pop.wav"} vol={b.boom ? 0.45 : 0.25} />)}
    </AbsoluteFill>
  );
};
