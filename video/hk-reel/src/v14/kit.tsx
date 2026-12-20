import React from "react";
import { AbsoluteFill, Audio, interpolate, Sequence, staticFile } from "remotion";
import { CHUNKS } from "../data";
import { B, EASE_IO, FreezeCtx, F, LogoLockup, prog, useT } from "./brand";

/** Continuous vertical camera: a scene enters from below as the previous one leaves upward, same curve. */
export const Scene: React.FC<{ from: number; to: number; children: React.ReactNode; first?: boolean; last?: boolean; freeze?: number | null }> = ({ from, to, children, first, last, freeze }) => {
  const { t } = useT();
  const H = 0.28;
  if (t < from - H || t > to + H) return null;
  const pin = first ? 1 : prog(t, from - H, from + H, EASE_IO);
  const pout = last ? 0 : prog(t, to - H, to + H, EASE_IO);
  const y = (1 - pin) * 520 - pout * 520;
  const v = Math.abs(Math.sin(pin * Math.PI)) + Math.abs(Math.sin(pout * Math.PI));
  return (
    <AbsoluteFill style={{ transform: `translateY(${y}px)`, opacity: Math.min(pin * 1.6, 1) * (1 - pout * pout) }}>
      {first && freeze !== null ? <FreezeCtx.Provider value={freeze ?? to - 0.3}>{children}</FreezeCtx.Provider> : children}
    </AbsoluteFill>
  );
};

export const Logo: React.FC = () => (
  <div style={{ position: "absolute", top: 240, left: 110 }}>
    <LogoLockup h={84} />
  </div>
);

/** Sound-off captions in the brand style: clean white words, active word in Luminos red. */
export const Captions: React.FC<{ hideFrom?: number }> = ({ hideFrom = 999 }) => {
  const { t } = useT();
  if (t > hideFrom) return null;
  const c = CHUNKS.find((x) => t >= x.s && t < x.e);
  if (!c) return null;
  const p = prog(t, c.s, c.s + 0.22);
  return (
    <div style={{ position: "absolute", left: 60, right: 60, top: 1530, display: "flex", justifyContent: "center", gap: 18, fontFamily: F, opacity: p, transform: `translateY(${(1 - p) * 18}px)` }}>
      {c.words.map((w, i) => {
        const active = t >= w.s && t < w.e + 0.05;
        return (
          <span key={i} style={{ position: "relative", fontSize: 60, fontWeight: 650, letterSpacing: "-0.02em", color: active ? B.white : "rgba(255,255,255,0.62)", textShadow: "0 4px 24px rgba(0,0,0,0.55)" }}>
            {w.w}
            <span style={{ position: "absolute", left: 0, right: 0, bottom: -6, height: 6, borderRadius: 3, background: B.red, transformOrigin: "left", transform: `scaleX(${active ? 1 : 0})`, boxShadow: "0 0 14px rgba(211,9,50,0.8)" }} />
          </span>
        );
      })}
    </div>
  );
};

export const Sfx: React.FC<{ at: number; src: string; vol?: number }> = ({ at, src, vol = 1 }) => {
  const { fps } = useT();
  return (
    <Sequence from={Math.max(0, Math.round(at * fps))} layout="none">
      <Audio src={staticFile(src)} volume={vol} />
    </Sequence>
  );
};

export const Music: React.FC<{ dur: number; vol?: number; src?: string; voEnd?: number }> = ({ dur, vol = 0.15, src = "music.mp3", voEnd = 999 }) => (
  <Audio
    src={staticFile(src)}
    volume={(f) => {
      const t = f / 30;
      const c = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
      const fade = interpolate(t, [0, 0.15, dur - 1.0, dur], [0, 1, 1, 0], c);
      const lift = interpolate(t, [voEnd, voEnd + 0.4], [1, 2.2], c); // music comes up once the voice is done
      return vol * fade * lift;
    }}
  />
);
