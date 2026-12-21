/**
 * v23: "Your Base in Asia" re-cut as a cinema thriller trailer (16:9, 2.39:1 letterbox).
 * Mixes the landing-page motion design (brand cards, beams, logo) with the Luminos team footage
 * (graded, slowed down by scripts/v23_prep.py). Sound design + trailer voice = public/tr/trailer_audio.wav
 * (scripts/v23_score.py). All times in seconds and shared with the score.
 */
import React from "react";
import { AbsoluteFill, Audio, Img, interpolate, OffthreadVideo, Sequence, staticFile } from "remotion";
import { B, clamp, EASE, EASE_IO, F, Flag, HKFlag, LogoLockup, prog, useSpr, useT } from "../v14/brand";

export const TR_S = 90.6;
export const BAR = 138; // letterbox bar height (1080 - 804) / 2
export const IN_H = 804;

/* ---------- helpers ---------- */
export const Win: React.FC<{ a: number; b: number; children: React.ReactNode; fi?: number; fo?: number }> = ({ a, b, children, fi = 0, fo = 0 }) => {
  const { t } = useT();
  if (t < a || t >= b) return null;
  const o = Math.min(fi ? prog(t, a, a + fi, EASE_IO) : 1, fo ? 1 - prog(t, b - fo, b, EASE_IO) : 1);
  return <AbsoluteFill style={{ opacity: o }}>{children}</AbsoluteFill>;
};

/** Footage inside the 2.39 window, with slow push-in. */
export const Shot: React.FC<{ src: string; a: number; b: number; from?: number; z?: [number, number]; fi?: number; fo?: number; x?: number }> = ({ src, a, b, from = 0, z = [1.0, 1.07], fi = 0, fo = 0, x = 0 }) => {
  const { t, fps } = useT();
  if (t < a - 0.01 || t >= b) return null;
  const s = interpolate(t, [a, b], z, clamp);
  const o = Math.min(fi ? prog(t, a, a + fi, EASE_IO) : 1, fo ? 1 - prog(t, b - fo, b, EASE_IO) : 1);
  return (
    <Sequence from={Math.round(a * fps)} durationInFrames={Math.max(1, Math.round((b - a) * fps))} layout="none">
      <div style={{ position: "absolute", left: 0, top: BAR, width: 1920, height: IN_H, overflow: "hidden", opacity: o }}>
        <OffthreadVideo src={staticFile(`tr/${src}.mp4`)} startFrom={Math.round(from * fps)} muted style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${s}) translateX(${x}px)` }} />
      </div>
    </Sequence>
  );
};

export const Still: React.FC<{ src: string; a: number; b: number; z?: [number, number]; pos?: string; fo?: number }> = ({ src, a, b, z = [1.12, 1.0], pos = "50% 50%", fo = 0 }) => {
  const { t } = useT();
  if (t < a || t >= b) return null;
  const s = interpolate(t, [a, a + 0.35, b], [z[0] * 1.1, z[0], z[1]], clamp);
  const o = fo ? 1 - prog(t, b - fo, b) : 1;
  return (
    <div style={{ position: "absolute", left: 0, top: BAR, width: 1920, height: IN_H, overflow: "hidden", opacity: o }}>
      <Img src={staticFile(`tr/${src}`)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: pos, transform: `scale(${s})`, filter: "contrast(1.15) saturate(0.7) brightness(0.8)" }} />
    </div>
  );
};

/** Dark brand stage (site hero) inside the window. */
export const DarkStage: React.FC<{ danger?: number }> = ({ danger = 0 }) => {
  const { t } = useT();
  const beam = (i: number, top: number, w: number, dur: number, delay: number) => {
    const p = ((t + delay) % dur) / dur;
    const x = interpolate(p, [0, 1], [-1500, 2300]);
    const op = interpolate(p, [0, 0.12, 0.75, 1], [0, 0.7, 0.7, 0]);
    return <div key={i} style={{ position: "absolute", left: 0, top, width: w, height: 3, transform: `translateX(${x}px) rotate(-14deg)`, opacity: op, background: `linear-gradient(90deg, transparent, ${B.beam} 45%, ${B.blush} 65%, transparent)`, boxShadow: "0 0 14px #ef386c90" }} />;
  };
  const drift = (t * 10) % 96;
  return (
    <AbsoluteFill style={{ background: "#070B16", overflow: "hidden" }}>
      <AbsoluteFill style={{ background: `radial-gradient(ellipse 60% 70% at 10% 10%, rgba(211,9,50,${0.22 + danger * 0.25}) 0%, rgba(211,9,50,0) 60%), linear-gradient(180deg, #0A1020 0%, #0C1425 100%)` }} />
      <AbsoluteFill style={{ backgroundImage: "linear-gradient(rgba(255,255,255,0.035) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.035) 1px, transparent 1px)", backgroundSize: "96px 96px", backgroundPosition: `${drift}px ${drift}px` }} />
      {beam(0, 300, 1000, 8, 0)}
      {beam(1, 760, 900, 10, 3.6)}
    </AbsoluteFill>
  );
};

/** Camera shake after an impact. */
export const useShake = (hits: number[], amp = 14) => {
  const { t } = useT();
  let dx = 0, dy = 0;
  for (const h of hits) {
    const d = t - h;
    if (d >= 0 && d < 0.5) {
      const k = Math.exp(-d * 9) * amp;
      dx += Math.sin(d * 97) * k;
      dy += Math.cos(d * 83) * k;
    }
  }
  return `translate(${dx}px, ${dy}px)`;
};

/** Big trailer title (thin, very wide tracking). */
export const Title: React.FC<{ a: number; b: number; children: React.ReactNode; size?: number; color?: string; glow?: boolean; hard?: boolean }> = ({ a, b, children, size = 76, color = "#F2F4F8", glow, hard }) => {
  const { t } = useT();
  if (t < a || t >= b) return null;
  const p = hard ? 1 : prog(t, a, a + 0.6, EASE_IO);
  const o = Math.min(p, 1 - prog(t, b - 0.45, b, EASE_IO));
  const s = interpolate(t, [a, b], hard ? [1.1, 1.0] : [1.0, 1.06], { ...clamp, easing: hard ? EASE : undefined });
  const track = interpolate(t, [a, b], [0.34, 0.42], clamp);
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", opacity: o }}>
      <div style={{ transform: `scale(${s})`, fontFamily: F, fontWeight: 300, fontSize: size, letterSpacing: `${track}em`, color, textAlign: "center", lineHeight: 1.35, paddingLeft: `${track}em`, textShadow: glow ? `0 0 30px ${B.beam}, 0 0 80px rgba(211,9,50,0.6)` : "0 0 24px rgba(255,255,255,0.18)" }}>
        {children}
      </div>
    </AbsoluteFill>
  );
};

/** Subtitles live in the bottom letterbox bar (site autoplays muted). */
const SUBS: [number, number, string][] = [
  [7.2, 11.6, "Every business has a moment…"],
  [12.35, 14.2, "…when everything stops."],
  [20.3, 22.6, "Your clients are everywhere."],
  [23.0, 25.4, "Your suppliers are in China."],
  [25.7, 28.6, "And your business… has nowhere to call home."],
  [30.9, 32.3, "Until now."],
  [33.0, 35.9, "Between Hong Kong and Guangzhou…"],
  [36.2, 40.4, "a team knows every document. Every office. Every stamp."],
  [44.2, 46.9, "One company in Hong Kong."],
  [47.2, 49.9, "One company in China."],
  [50.2, 53.2, "And the visas to get you there."],
  [68.9, 72.4, "This time, your business has a base."],
  [75.8, 79.5, "Luminos. Your base in Asia."],
];
const Subs: React.FC = () => {
  const { t } = useT();
  const s = SUBS.find(([a, b]) => t >= a && t < b);
  if (!s) return null;
  const o = Math.min(prog(t, s[0], s[0] + 0.25), 1 - prog(t, s[1] - 0.25, s[1]));
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 1080 - BAR, height: BAR, display: "flex", alignItems: "center", justifyContent: "center", opacity: o }}>
      <span style={{ fontFamily: F, fontSize: 34, fontWeight: 400, fontStyle: "italic", letterSpacing: "0.02em", color: "#E8ECF3" }}>{s[2]}</span>
    </div>
  );
};

/** Typewriter location / character tags (thriller style). */
export const Tag: React.FC<{ a: number; b: number; lines: string[]; x?: number; y?: number; red?: boolean }> = ({ a, b, lines, x = 90, y = BAR + IN_H - 150, red }) => {
  const { t } = useT();
  if (t < a || t >= b) return null;
  const o = 1 - prog(t, b - 0.3, b);
  let budget = Math.floor((t - a) * 34);
  return (
    <div style={{ position: "absolute", left: x, top: y, opacity: o, fontFamily: "'DM Sans Var', monospace", color: "#fff" }}>
      {lines.map((l, i) => {
        const shown = l.slice(0, Math.max(0, budget));
        budget -= l.length;
        return (
          <div key={i} style={{ fontSize: i === 0 ? 34 : 22, fontWeight: i === 0 ? 600 : 500, letterSpacing: i === 0 ? "0.18em" : "0.22em", color: i === 0 ? "#fff" : red ? B.pink : "#C9D2E3", marginTop: i ? 10 : 0, display: "flex", alignItems: "center", gap: 14 }}>
            {i === 0 && <span style={{ width: 12, height: 12, borderRadius: 6, background: B.red, boxShadow: "0 0 14px rgba(211,9,50,0.9)" }} />}
            {shown}
            {shown.length < l.length && shown.length > 0 && <span style={{ width: 14, height: i === 0 ? 30 : 20, background: "#fff", opacity: 0.8 }} />}
          </div>
        );
      })}
    </div>
  );
};

/* ---------- motion design pieces (landing-page cards, dark & tense) ---------- */
export const Alert: React.FC<{ at: number; x: number; y: number; rot: number; who: string; msg: string; pill: string; icon?: React.ReactNode }> = ({ at, x, y, rot, who, msg, pill, icon }) => {
  const { t } = useT();
  const s = useSpr(at, { damping: 13, stiffness: 220, mass: 0.7 });
  if (t < at) return null;
  const g = t - at < 0.18; // RGB split glitch right on the hit
  const card = (dx: number, col?: string) => (
    <div style={{ position: "absolute", left: x + dx, top: y, width: 760, transform: `translate(-50%, -50%) rotate(${rot}deg) scale(${1.35 - 0.35 * s})`, opacity: col ? 0.55 : Math.min(1, s * 2), mixBlendMode: col ? "screen" : undefined }}>
      <div style={{ background: col ?? "#FFFFFF", borderRadius: 24, padding: "28px 34px", display: "flex", alignItems: "center", gap: 26, fontFamily: F, boxShadow: col ? undefined : "0 40px 90px rgba(0,0,0,0.6), 0 0 50px rgba(211,9,50,0.25)" }}>
        <div style={{ width: 78, height: 78, borderRadius: 18, background: "#FFF1F4", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>{icon ?? <span style={{ color: B.red, fontSize: 44, fontWeight: 700 }}>!</span>}</div>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 20, fontWeight: 650, letterSpacing: "0.14em", color: B.muted }}>{who}</div>
          <div style={{ fontSize: 38, fontWeight: 600, letterSpacing: "-0.015em", color: B.ink, marginTop: 6 }}>{msg}</div>
        </div>
        <div style={{ padding: "10px 18px", borderRadius: 999, background: B.red, color: "#fff", fontSize: 20, fontWeight: 700, letterSpacing: "0.1em" }}>{pill}</div>
      </div>
    </div>
  );
  return (
    <>
      {g && card(-16, "#ff2050")}
      {g && card(16, "#20e0ff")}
      {card(0)}
    </>
  );
};

export const Countdown: React.FC<{ a: number }> = ({ a }) => {
  const { t } = useT();
  const left = Math.max(0, 72 * 3600 - (t - a) * 3600 * 1.7);
  const hh = String(Math.floor(left / 3600)).padStart(2, "0");
  const mm = String(Math.floor((left % 3600) / 60)).padStart(2, "0");
  const ss = String(Math.floor(left % 60)).padStart(2, "0");
  return (
    <div style={{ position: "absolute", right: 90, top: BAR + 50, fontFamily: F, fontVariantNumeric: "tabular-nums", fontSize: 40, fontWeight: 500, letterSpacing: "0.12em", color: B.red, textShadow: "0 0 18px rgba(211,9,50,0.8)" }}>
      {hh}:{mm}:{ss}
    </div>
  );
};

export const BigCard: React.FC<{ at: number; flag: React.ReactNode; eyebrow: string; title: string; stamp: string; stampAt: number; side?: React.ReactNode }> = ({ at, flag, eyebrow, title, stamp, stampAt, side }) => {
  const { t } = useT();
  const s = useSpr(at, { damping: 15, stiffness: 170 });
  const st = useSpr(stampAt, { damping: 9, stiffness: 260, mass: 0.6 });
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 70, transform: `translateY(${(1 - s) * 120}px)`, opacity: Math.min(1, s * 2) }}>
        <div style={{ position: "relative", width: 880, background: "#fff", borderRadius: 28, padding: "44px 50px", fontFamily: F, boxShadow: "0 50px 120px rgba(0,0,0,0.6), 0 0 70px rgba(211,9,50,0.22)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 22 }}>
            {flag}
            <div style={{ fontSize: 22, fontWeight: 650, letterSpacing: "0.16em", color: B.muted }}>{eyebrow}</div>
          </div>
          <div style={{ fontSize: 70, fontWeight: 550, letterSpacing: "-0.03em", color: B.ink, marginTop: 22 }}>{title}</div>
          <div style={{ display: "flex", gap: 14, marginTop: 26 }}>
            {[0, 1, 2].map((i) => <div key={i} style={{ height: 14, borderRadius: 7, background: "#E6EBF3", width: [300, 220, 160][i] }} />)}
          </div>
          {t >= stampAt && (
            <div style={{ position: "absolute", right: 40, bottom: 34, transform: `rotate(-12deg) scale(${2.2 - 1.2 * st})`, opacity: Math.min(1, st * 1.5), border: `5px solid ${B.red}`, borderRadius: 14, padding: "10px 22px", color: B.red, fontSize: 34, fontWeight: 800, letterSpacing: "0.12em" }}>
              {stamp}
            </div>
          )}
        </div>
        {side}
      </div>
    </AbsoluteFill>
  );
};

export const VisaCards: React.FC<{ at: number }> = ({ at }) => {
  const s1 = useSpr(at, { damping: 14, stiffness: 200 });
  const s2 = useSpr(at + 0.15, { damping: 14, stiffness: 200 });
  const v = (s: number, L: string, name: string, sub: string) => (
    <div style={{ width: 400, background: "#fff", borderRadius: 26, padding: "34px 36px", fontFamily: F, transform: `translateY(${(1 - s) * 140}px)`, opacity: Math.min(1, s * 2), boxShadow: "0 40px 100px rgba(0,0,0,0.6)" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <span style={{ fontSize: 90, fontWeight: 300, color: B.red, lineHeight: 1 }}>{L}</span>
        <Flag h={44} />
      </div>
      <div style={{ fontSize: 40, fontWeight: 600, color: B.ink, marginTop: 18 }}>{name}</div>
      <div style={{ fontSize: 22, color: B.muted, marginTop: 6 }}>{sub}</div>
    </div>
  );
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", flexDirection: "row", gap: 50 }}>
      {v(s1, "M", "Business visa", "meet suppliers, trade fairs")}
      {v(s2, "L", "Tourist visa", "travel and discover China")}
    </AbsoluteFill>
  );
};

/* ---------- overlays ---------- */
export const Grain: React.FC = () => {
  const { frame } = useT();
  return (
    <AbsoluteFill style={{ opacity: 0.11, mixBlendMode: "overlay", pointerEvents: "none" }}>
      <svg width="1920" height="1080">
        <filter id="g">
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed={frame % 12} />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="1920" height="1080" filter="url(#g)" />
      </svg>
    </AbsoluteFill>
  );
};
const FLASHES = [19.6, 28.6, 39.7, 44.0, 53.5, 54.5, 55.5, 56.25, 57.0, 57.5, 58.0, 58.5, 59.0, 59.25, 59.5, 59.75, 61.6, 63.8, 66.0, 74.5, 86.8];
const Flash: React.FC = () => {
  const { t } = useT();
  let o = 0;
  for (const f of FLASHES) if (t >= f && t < f + 0.2) o = Math.max(o, 1 - (t - f) / 0.2);
  return o > 0 ? <AbsoluteFill style={{ background: "#fff", opacity: o * 0.85 }} /> : null;
};

/* ---------- the trailer ---------- */
const CUTS: [number, number, string, number?][] = [
  [53.5, 54.5, "m1_wall"], [54.5, 55.5, "m3_lift"], [55.5, 56.25, "m4_street"], [56.25, 57.0, "m5_papers"],
  [57.0, 57.5, "m6_book"], [57.5, 58.0, "m8_desk"], [58.0, 58.5, "v1_visa", 1.2], [58.5, 59.0, "c03_box", 2.0],
  [59.0, 59.25, "c02_face", 2.0], [59.25, 59.5, "m1_wall", 0.5], [59.5, 59.75, "c06_look", 2.5], [59.75, 60.0, "m4_street", 0.6],
];

export const Trailer: React.FC = () => {
  const { t } = useT();
  const shake = useShake([12.2, 14.4, 16.4, 19.6, 28.6, 39.7, 61.6, 63.8, 66.0, 74.5, 86.8]);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Audio src={staticFile("tr/trailer_audio.wav")} />
      <AbsoluteFill style={{ transform: shake }}>
        {/* 1. preview card */}
        <Win a={0.2} b={3.8} fi={0.4} fo={0.5}>
          <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
            <div style={{ width: 1180, border: `3px solid ${B.red}`, borderRadius: 10, fontFamily: F, color: "#fff", textAlign: "center", background: "#0A1020" }}>
              <div style={{ background: B.red, padding: "14px 0", fontSize: 26, fontWeight: 700, letterSpacing: "0.3em" }}>PREVIEW</div>
              <div style={{ padding: "40px 60px 46px" }}>
                <div style={{ fontSize: 26, fontWeight: 500, letterSpacing: "0.18em", color: "#C9D2E3" }}>THE FOLLOWING PREVIEW HAS BEEN APPROVED FOR</div>
                <div style={{ fontSize: 66, fontWeight: 650, letterSpacing: "0.08em", margin: "18px 0" }}>ALL ENTREPRENEURS</div>
                <div style={{ fontSize: 22, fontWeight: 500, letterSpacing: "0.2em", color: "#8D99AE" }}>WHO SELL, BUY OR TRAVEL ACROSS BORDERS</div>
              </div>
            </div>
          </AbsoluteFill>
        </Win>
        {/* 2. presents */}
        <Win a={4.4} b={6.5} fi={0.6} fo={0.5}>
          <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", flexDirection: "column", gap: 26 }}>
            <LogoLockup h={86} />
            <div style={{ fontFamily: F, fontSize: 24, fontWeight: 400, letterSpacing: "0.6em", color: "#AEB9CD", paddingLeft: "0.6em" }}>PRESENTS</div>
          </AbsoluteFill>
        </Win>
        {/* 3. the empty office */}
        <Shot src="c01_office" a={6.5} b={12.0} z={[1.0, 1.1]} fi={0.8} fo={0.15} />
        {/* 4. everything stops: alerts */}
        <Win a={12.0} b={19.6}>
          <div style={{ position: "absolute", left: 0, top: BAR, width: 1920, height: IN_H, overflow: "hidden" }}>
            <DarkStage danger={prog(t, 12, 19)} />
            <Alert at={12.2} x={760} y={230} rot={-3} who="PAYMENT PROVIDER" msg="Your account is under review" pill="ON HOLD" />
            <Alert at={14.4} x={1160} y={410} rot={2.5} who="SUPPLIER · GUANGZHOU" msg="Payment still not received" pill="OVERDUE" icon={<Flag h={40} />} />
            <Alert at={16.4} x={820} y={590} rot={-1.5} who="BANK" msg="Application declined" pill="DECLINED" />
            <Countdown a={12.0} />
          </div>
        </Win>
        {/* 6. the problem, in titles */}
        <Title a={20.2} b={22.9}>YOUR CLIENTS<br />ARE EVERYWHERE</Title>
        <Win a={23.0} b={25.6} fi={0.5} fo={0.4}>
          <div style={{ position: "absolute", left: 0, right: 0, top: 330, display: "flex", justifyContent: "center" }}><Flag h={54} /></div>
        </Win>
        <Title a={23.0} b={25.6}>YOUR SUPPLIERS<br />ARE IN CHINA</Title>
        <Title a={25.7} b={28.6}>AND YOUR BUSINESS<br />HAS NOWHERE TO CALL HOME</Title>
        <Title a={28.6} b={29.8} size={150} color="#fff" glow hard>NO HOME.</Title>
        {/* 7. until now: a thin beam of light */}
        <Win a={30.6} b={32.4} fo={0.2}>
          <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
            <div style={{ height: 3, width: interpolate(t, [30.8, 32.4], [0, 1700], { ...clamp, easing: EASE }), background: `linear-gradient(90deg, transparent, ${B.beam} 30%, ${B.blush} 50%, ${B.beam} 70%, transparent)`, boxShadow: "0 0 24px #ef386c, 0 0 60px #d30932" }} />
          </AbsoluteFill>
        </Win>
        {/* 8-12. the team */}
        <Shot src="c02_face" a={32.4} b={36.0} z={[1.04, 1.12]} fi={0.5} />
        <Tag a={32.9} b={35.9} lines={["GUANGZHOU, CHINA", "LUMINOS OFFICE · 09:14"]} />
        <Shot src="c03_box" a={36.0} b={38.5} z={[1.0, 1.08]} />
        <Shot src="c04_hall" a={38.5} b={39.7} z={[1.0, 1.05]} />
        <Tag a={38.55} b={39.7} lines={["YUEXIU TAX BUREAU"]} />
        <Still src="company-seals.webp" a={39.7} b={41.6} pos="50% 62%" />
        <Win a={39.75} b={41.6}>
          <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
            <div style={{ transform: `rotate(-10deg) scale(${interpolate(t, [39.75, 39.95], [2.4, 1], { ...clamp, easing: EASE })})`, border: `6px solid ${B.red}`, borderRadius: 16, padding: "14px 34px", fontFamily: F, fontSize: 64, fontWeight: 800, letterSpacing: "0.14em", color: B.red, background: "rgba(255,255,255,0.86)" }}>APPROVED ✓</div>
          </AbsoluteFill>
        </Win>
        <Shot src="c06_look" a={41.6} b={44.0} z={[1.02, 1.1]} />
        <Tag a={41.9} b={44.0} lines={["LINA", "LUMINOS TEAM · SHE KNOWS EVERY FILE"]} y={BAR + 90} red />
        {/* 13-15. the offer, motion design */}
        <Win a={44.0} b={47.0}>
          <div style={{ position: "absolute", left: 0, top: BAR, width: 1920, height: IN_H, overflow: "hidden" }}>
            <DarkStage />
            <BigCard at={44.05} flag={<HKFlag h={52} />} eyebrow="HONG KONG" title="Your Hong Kong company" stamp="INCORPORATED" stampAt={45.4} />
          </div>
        </Win>
        <Win a={47.0} b={50.0}>
          <div style={{ position: "absolute", left: 0, top: BAR, width: 1920, height: IN_H, overflow: "hidden" }}>
            <DarkStage />
            <BigCard at={47.05} flag={<Flag h={52} />} eyebrow="MAINLAND CHINA" title="Your China company" stamp="REGISTERED" stampAt={48.4}
              side={<div style={{ width: 330, height: 440, borderRadius: 22, overflow: "hidden", transform: `rotate(4deg) translateY(${(1 - prog(t, 47.3, 47.9)) * 300}px)`, boxShadow: "0 40px 100px rgba(0,0,0,0.6)", border: "2px solid rgba(255,255,255,0.2)" }}><Img src={staticFile("tr/business-licence-v2.webp")} style={{ width: "100%", height: "100%", objectFit: "cover", filter: "contrast(1.1) saturate(0.75) brightness(0.85)" }} /></div>} />
          </div>
        </Win>
        <Shot src="v1_visa" a={50.0} b={52.9} z={[1.0, 1.06]} />
        <Tag a={50.2} b={52.9} lines={["VISA DESK", "GUANGZHOU · LUMINOS TEAM"]} x={1250} />
        <Win a={52.9} b={53.5}>
          <div style={{ position: "absolute", left: 0, top: BAR, width: 1920, height: IN_H, overflow: "hidden" }}>
            <DarkStage />
            <VisaCards at={52.9} />
          </div>
        </Win>
        {/* 16. montage */}
        {CUTS.map(([a, b, src, from], i) => <Shot key={i} src={src} a={a} b={b} from={from ?? 0} z={[1.08, 1.0]} />)}
        {/* 18. one team, two countries, no borders */}
        <Title a={61.6} b={63.7} size={110} hard>ONE TEAM.</Title>
        <Title a={63.8} b={65.9} size={110} hard>TWO COUNTRIES.</Title>
        <Title a={66.0} b={68.4} size={128} glow hard>NO BORDERS.</Title>
        {/* 19. resolve */}
        <Shot src="s1_offer" a={68.5} b={72.9} z={[1.0, 1.06]} fi={0.6} fo={0.6} />
        {/* 20. logo */}
        <Win a={73.4} b={81.0} fi={0.3} fo={0.6}>
          <DarkStage />
          <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", flexDirection: "column" }}>
            {t >= 74.5 && (
              <div style={{ transform: `scale(${interpolate(t, [74.5, 74.9, 81], [1.25, 1.0, 1.05], { ...clamp, easing: EASE })})`, filter: `drop-shadow(0 0 ${interpolate(t, [74.5, 76], [60, 18], clamp)}px rgba(211,9,50,0.9))` }}>
                <LogoLockup h={190} />
              </div>
            )}
            <div style={{ marginTop: 40, opacity: prog(t, 75.8, 76.6), fontFamily: F, fontSize: 38, fontWeight: 300, letterSpacing: "0.5em", paddingLeft: "0.5em", color: "#fff" }}>YOUR BASE IN ASIA</div>
            <div style={{ marginTop: 22, opacity: prog(t, 76.8, 77.6), display: "flex", alignItems: "center", gap: 22, fontFamily: F, fontSize: 22, fontWeight: 600, letterSpacing: "0.24em", color: "#AEB9CD" }}>
              <HKFlag h={28} /> HONG KONG · MAINLAND CHINA · VISAS <Flag h={28} />
            </div>
          </AbsoluteFill>
          {t < 74.5 && (
            <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
              {[-1, 1].map((d) => (
                <div key={d} style={{ position: "absolute", top: 540, left: 960 + d * interpolate(t, [73.4, 74.5], [1100, 0], { ...clamp, easing: EASE_IO }) - 400, width: 800, height: 3, background: `linear-gradient(90deg, transparent, ${B.beam}, ${B.blush}, transparent)`, boxShadow: "0 0 24px #ef386c" }} />
              ))}
            </AbsoluteFill>
          )}
        </Win>
        {/* 21. billing block */}
        <Win a={81.0} b={86.8} fi={0.5} fo={0.3}>
          <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", flexDirection: "column", fontFamily: F, color: "#fff", textAlign: "center" }}>
            <div style={{ fontSize: 108, fontWeight: 300, letterSpacing: "0.3em", paddingLeft: "0.3em", textShadow: "0 0 40px rgba(211,9,50,0.55)" }}>NOW OPEN</div>
            <div style={{ marginTop: 30, fontSize: 40, fontWeight: 500, letterSpacing: "0.08em" }}>luminoscorp.com</div>
            <div style={{ marginTop: 18, display: "flex", alignItems: "center", gap: 12, padding: "12px 26px", borderRadius: 10, background: B.red, fontSize: 28, fontWeight: 600 }}>WhatsApp +852 6645 5426 ↗</div>
            <div style={{ marginTop: 60, maxWidth: 1300, fontSize: 19, fontWeight: 500, letterSpacing: "0.16em", lineHeight: 1.9, color: "#8D99AE" }}>
              LUMINOS 徕米诺 PRESENTS · A LUMINOS PRODUCTION · "YOUR BASE IN ASIA" · STARRING THE LUMINOS TEAM<br />
              FILMED IN GUANGZHOU · HONG KONG COMPANY · CHINA COMPANY · CHINA VISAS · ONE TEAM FROM START TO FINISH
            </div>
          </AbsoluteFill>
        </Win>
        {/* 22. stinger */}
        <Shot src="s2_thumb" a={86.8} b={89.2} z={[1.0, 1.05]} />
        <Win a={87.2} b={89.2} fi={0.3}>
          <div style={{ position: "absolute", right: 90, top: BAR + IN_H - 120, fontFamily: F, fontSize: 40, fontWeight: 600, color: "#fff", textShadow: "0 4px 20px rgba(0,0,0,0.7)" }}>luminoscorp.com</div>
        </Win>
        <Win a={89.3} b={TR_S} fi={0.2}>
          <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}><LogoLockup h={70} /></AbsoluteFill>
        </Win>
      </AbsoluteFill>
      {/* vignette + grain + bars + flashes + subtitles */}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 80% 75% at 50% 50%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.55) 100%)" }} />
      <Grain />
      <Flash />
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: BAR, background: "#000" }} />
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: BAR, background: "#000" }} />
      <Subs />
    </AbsoluteFill>
  );
};
