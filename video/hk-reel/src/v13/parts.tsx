/** Shared motion pieces for the v13 mix reels. All `at` values are absolute reel times (s). */
import React from "react";
import { B, Card, clamp, EASE, Eyebrow, F, Flag, HKFlag, KHead, Small, Tok, useSpr, useT } from "../v4/brand";
import { interpolate } from "remotion";
import { Arrive } from "../v5/lib";
import { Top } from "./mix";

export const Globe: React.FC<{ s?: number }> = ({ s = 44 }) => (
  <svg width={s} height={s} viewBox="0 0 24 24"><circle cx={12} cy={12} r={10} fill="none" stroke={B.red} strokeWidth={1.8} /><ellipse cx={12} cy={12} rx={4.5} ry={10} fill="none" stroke={B.red} strokeWidth={1.8} /><path d="M2 12 H22 M4 7 H20 M4 17 H20" stroke={B.red} strokeWidth={1.5} /></svg>
);
export const Pin: React.FC<{ s?: number; c?: string }> = ({ s = 36, c = B.red }) => (
  <svg width={s} height={s} viewBox="0 0 24 24"><path d="M12 2 a7 7 0 0 1 7 7 c0 5 -7 13 -7 13 S5 14 5 9 a7 7 0 0 1 7 -7z" fill={c} /><circle cx={12} cy={9} r={2.6} fill="#fff" /></svg>
);
export const Doc: React.FC<{ s?: number; c?: string }> = ({ s = 40, c = B.red }) => (
  <svg width={s} height={s} viewBox="0 0 24 24"><path d="M6 2 h8 l5 5 v15 h-13 z" fill="none" stroke={c} strokeWidth={1.8} strokeLinejoin="round" /><path d="M14 2 v5 h5 M9 12 h7 M9 15.5 h7 M9 19 h4" stroke={c} strokeWidth={1.6} /></svg>
);
export const Home: React.FC<{ s?: number; c?: string }> = ({ s = 40, c = B.red }) => (
  <svg width={s} height={s} viewBox="0 0 24 24"><path d="M3 11 L12 3 L21 11 V21 H3 Z" fill="none" stroke={c} strokeWidth={2} strokeLinejoin="round" /><path d="M9.5 21 v-6 h5 v6" fill="none" stroke={c} strokeWidth={2} /></svg>
);
export const Plane: React.FC<{ s?: number; c?: string }> = ({ s = 40, c = B.red }) => (
  <svg width={s} height={s} viewBox="0 0 24 24"><path d="M2 13 l20 -8 l-5 15 l-4 -5 l-5 3 l1 -5 z" fill={c} /></svg>
);

/** Big step / number badge + title, used as a scene head. */
export const StepHead: React.FC<{ at: number; n: string; eyebrow: string; words: Tok[]; size?: number }> = ({ at, n, eyebrow, words, size = 88 }) => {
  const s = useSpr(at, { damping: 12, stiffness: 170 });
  return (
    <Top y={340}>
      <div style={{ display: "flex", alignItems: "center", gap: 26 }}>
        <div style={{ width: 120, height: 120, borderRadius: 60, background: B.red, color: "#fff", display: "grid", placeItems: "center", fontFamily: F, fontSize: 64, fontWeight: 650, transform: `scale(${s})`, boxShadow: "0 18px 50px rgba(211,9,50,0.55)" }}>{n}</div>
        <Eyebrow at={at + 0.1}>{eyebrow}</Eyebrow>
      </div>
      <div style={{ height: 30 }} />
      <KHead at={at + 0.1} size={size} words={words} />
    </Top>
  );
};

/** Certificate of Incorporation, illustrative SAMPLE (no real client data). */
export const CertCard: React.FC<{ stampAt: number; stamp?: string; w?: number }> = ({ stampAt, stamp = "OFFICIALLY EXISTS ✓", w = 860 }) => {
  const { t } = useT();
  const st = useSpr(stampAt, { damping: 11, stiffness: 180 });
  return (
    <Card style={{ width: w, padding: "44px 50px 50px", position: "relative", overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: 16, border: `3px solid #E2C766`, borderRadius: 16 }} />
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <Small>COMPANIES REGISTRY · HONG KONG</Small>
        <HKFlag h={40} />
      </div>
      <div style={{ fontSize: 44, fontWeight: 650, letterSpacing: "-0.02em", marginTop: 26, textAlign: "center" }}>CERTIFICATE OF INCORPORATION</div>
      <div style={{ fontSize: 24, color: B.muted, textAlign: "center", marginTop: 14 }}>I hereby certify that</div>
      <div style={{ fontSize: 50, fontWeight: 650, letterSpacing: "-0.03em", textAlign: "center", marginTop: 12 }}>YOUR BRAND LIMITED</div>
      <div style={{ fontSize: 24, color: B.muted, textAlign: "center", marginTop: 12, lineHeight: 1.4 }}>is this day incorporated in Hong Kong<br />under the Companies Ordinance.</div>
      <div style={{ display: "flex", justifyContent: "space-between", marginTop: 34, fontSize: 22, color: B.muted }}>
        <span>No. ••••••••</span>
        <span style={{ color: B.red, fontWeight: 650, letterSpacing: "0.14em" }}>SAMPLE</span>
      </div>
      <div style={{ position: "absolute", right: 60, bottom: 70, transform: `rotate(-14deg) scale(${t < stampAt ? 0 : 1.6 - 0.6 * st})`, opacity: t < stampAt ? 0 : Math.min(1, st * 2), border: `5px solid ${B.red}`, color: B.red, borderRadius: 14, padding: "10px 22px", fontSize: 34, fontWeight: 700, letterSpacing: "0.06em", background: "rgba(255,255,255,0.85)" }}>
        {stamp}
      </div>
    </Card>
  );
};

/** 0% counter with the honest footnote (tax wording rule). */
export const ZeroBlock: React.FC<{ at: number; zeroAt: number; noteAt: number; y?: number }> = ({ at, zeroAt, noteAt, y = 760 }) => {
  const { t } = useT();
  const z = useSpr(zeroAt, { damping: 10, stiffness: 150 });
  const v = interpolate(t, [zeroAt, zeroAt + 0.9], [16.5, 0], { ...clamp, easing: EASE });
  const label = t < zeroAt ? "16.5%" : v > 0.05 ? `${v.toFixed(1)}%` : "0%";
  const op = interpolate(t, [at, at + 0.4], [0, 1], clamp);
  return (
    <>
      <div style={{ position: "absolute", left: 0, right: 0, top: y, textAlign: "center", fontFamily: F, opacity: op }}>
        <div style={{ fontSize: 300, fontWeight: 600, letterSpacing: "-0.07em", lineHeight: 1, transform: `scale(${t < zeroAt ? 0.7 : interpolate(z, [0, 1], [0.7, 1])})`, ...(t > zeroAt ? { background: `linear-gradient(100deg, #FF4D6D, ${B.pink} 60%, ${B.blush})`, WebkitBackgroundClip: "text", color: "transparent" } : { color: "rgba(255,255,255,0.35)" }) }}>{label}</div>
        <div style={{ fontSize: 44, fontWeight: 550, color: "#fff", letterSpacing: "-0.02em", marginTop: 6, opacity: interpolate(t, [zeroAt + 0.4, zeroAt + 0.8], [0, 1], clamp) }}>profits tax… only if offshore*</div>
      </div>
      <div style={{ position: "absolute", left: 90, right: 90, top: y + 470, textAlign: "center", fontFamily: F, fontSize: 25, lineHeight: 1.45, color: B.mutedDark, opacity: interpolate(t, [noteAt, noteAt + 0.4], [0, 1], clamp) }}>
        *Only if your profits are sourced outside Hong Kong and the tax office (IRD) accepts it. Otherwise 8.25% on the first HK$2M, then 16.5%. Personal tax depends on where you live.
      </div>
    </>
  );
};

/** WhatsApp-style chat bubble. */
export const Bubble: React.FC<{ at: number; me?: boolean; children: React.ReactNode; y: number }> = ({ at, me, children, y }) => {
  const s = useSpr(at, { damping: 14, stiffness: 190 });
  const { t } = useT();
  if (t < at - 0.05) return null;
  return (
    <div style={{ position: "absolute", top: y, left: me ? undefined : 90, right: me ? 90 : undefined, maxWidth: 760, transform: `scale(${0.6 + 0.4 * s})`, transformOrigin: me ? "right bottom" : "left bottom", opacity: Math.min(1, s * 2) }}>
      <div style={{ background: me ? "#DCF8C6" : "#fff", color: B.ink, borderRadius: 30, borderBottomRightRadius: me ? 8 : 30, borderBottomLeftRadius: me ? 30 : 8, padding: "24px 32px", fontFamily: F, fontSize: 38, fontWeight: 500, lineHeight: 1.3, boxShadow: "0 20px 50px rgba(0,0,0,0.35)" }}>
        {children}
      </div>
    </div>
  );
};

export { Arrive, Flag, HKFlag };
