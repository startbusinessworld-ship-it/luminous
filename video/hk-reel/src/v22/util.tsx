/** Helpers for the v22 pinned reels: scene bounds and word lookups from the VO timings. */
import React from "react";
import { Img, staticFile } from "remotion";
import { B, Card, F, Small, useSpr, useT } from "../v4/brand";
import { Wd } from "../v13/mix";

/** Scene boundary just before line i starts (line 0 = reel start). */
export const bound = (L: [number, number][], i: number) => (i === 0 ? 0 : +(L[i][0] - 0.12).toFixed(3));
/** Start time of the first word containing `w` at or after time `after`. */
export const at = (W: Wd[], w: string, after = 0) => {
  const x = W.find(([s, , t]) => s >= after - 0.01 && t.toLowerCase().replace(/[^a-z']/g, "").startsWith(w.toLowerCase()));
  if (!x) throw new Error(`word ${w} after ${after} not found`);
  return x[0];
};

export const Stars: React.FC<{ s?: number }> = ({ s = 34 }) => (
  <div style={{ display: "flex", gap: 6 }}>
    {[0, 1, 2, 3, 4].map((i) => (
      <svg key={i} width={s} height={s} viewBox="0 0 24 24"><rect width={24} height={24} rx={4} fill="#00B67A" /><path d="M12 4.5 L14.1 9.6 L19.6 10 L15.4 13.5 L16.7 18.9 L12 16 L7.3 18.9 L8.6 13.5 L4.4 10 L9.9 9.6 Z" fill="#fff" /></svg>
    ))}
  </div>
);

/** A real client review (text as published on luminoscorp.com). */
export const Review: React.FC<{ name: string; country: string; title: string; text: string; initials?: string }> = ({ name, country, title, text, initials }) => (
  <Card style={{ width: 900, padding: "28px 36px 30px", fontFamily: F }}>
    <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
      <div style={{ width: 64, height: 64, borderRadius: 32, background: "#E3F4D7", color: "#2B5A12", display: "grid", placeItems: "center", fontSize: 26, fontWeight: 650 }}>{initials ?? name.slice(0, 2).toUpperCase()}</div>
      <div style={{ flex: 1 }}>
        <div style={{ fontSize: 32, fontWeight: 650, letterSpacing: "-0.01em" }}>{name}</div>
        <Small>{country}</Small>
      </div>
      <Stars />
    </div>
    <div style={{ fontSize: 36, fontWeight: 650, letterSpacing: "-0.02em", marginTop: 18 }}>{title}</div>
    <div style={{ fontSize: 30, color: B.muted, lineHeight: 1.35, marginTop: 6 }}>{text}</div>
  </Card>
);

/** Round photo badge (e.g. visa stamp). */
export const RoundImg: React.FC<{ src: string; s?: number }> = ({ src, s = 74 }) => (
  <div style={{ width: s, height: s, borderRadius: s / 2, overflow: "hidden", flexShrink: 0, border: `3px solid ${B.red}` }}>
    <Img src={staticFile(src)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
  </div>
);

/** Big service card: icon, label, title, check that pops when `doneAt` is reached. */
export const ServiceCard: React.FC<{ icon: React.ReactNode; label: string; title: React.ReactNode; doneAt: number }> = ({ icon, label, title, doneAt }) => {
  const s = useSpr(doneAt, { damping: 11, stiffness: 200 });
  const { t } = useT();
  return (
    <Card style={{ width: 900, padding: "26px 34px", display: "flex", alignItems: "center", gap: 26 }}>
      {icon}
      <div style={{ flex: 1 }}>
        <Small color={B.red}>{label}</Small>
        <div style={{ fontSize: 44, fontWeight: 600, letterSpacing: "-0.025em", marginTop: 4 }}>{title}</div>
      </div>
      <div style={{ width: 58, height: 58, borderRadius: 29, background: B.red, display: "grid", placeItems: "center", transform: `scale(${t < doneAt ? 0 : s})` }}>
        <svg width={32} height={32} viewBox="0 0 24 24"><path d="M5 12.5 L10 17 L19 7" fill="none" stroke="#fff" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" /></svg>
      </div>
    </Card>
  );
};

/** Upload row with a filling progress bar and a check at the end. */
export const Up: React.FC<{ at: number; label: string; y: number; icon: React.ReactNode }> = ({ at: a, label, y, icon }) => {
  const { t } = useT();
  const p = Math.min(1, Math.max(0, (t - a - 0.3) / 1.1));
  const s = useSpr(a, { damping: 15, stiffness: 160, mass: 0.8 });
  if (t < a - 0.05) return null;
  return (
    <div style={{ position: "absolute", left: 540, top: y, transform: `translateX(-50%) translateY(${(1 - s) * 260}px)`, opacity: Math.min(1, s * 2) }}>
      <Card style={{ width: 880, padding: "24px 30px" }}>
        <div style={{ display: "flex", gap: 22, alignItems: "center" }}>
          <div style={{ width: 74, height: 74, borderRadius: 20, background: B.soft, display: "grid", placeItems: "center" }}>{icon}</div>
          <div style={{ flex: 1 }}>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <div style={{ fontSize: 38, fontWeight: 600, letterSpacing: "-0.02em" }}>{label}</div>
              <div style={{ opacity: p >= 1 ? 1 : 0, color: B.red, fontSize: 36, fontWeight: 700 }}>✓</div>
            </div>
            <div style={{ height: 12, borderRadius: 6, background: B.soft, marginTop: 14, overflow: "hidden" }}>
              <div style={{ height: "100%", width: `${p * 100}%`, background: `linear-gradient(90deg, ${B.red}, ${B.pink})` }} />
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
};

/** Checklist card: rows tick one by one at their times. */
export const CheckList: React.FC<{ title: React.ReactNode; label: string; rows: [number, string][]; w?: number }> = ({ title, label, rows, w = 900 }) => {
  const { t } = useT();
  return (
    <Card style={{ width: w, padding: "30px 40px 20px", fontFamily: F }}>
      <Small color={B.red}>{label}</Small>
      <div style={{ fontSize: 42, fontWeight: 650, letterSpacing: "-0.02em", marginTop: 6, marginBottom: 10 }}>{title}</div>
      {rows.map(([a, txt], i) => {
        const on = t >= a;
        const p = Math.min(1, Math.max(0, (t - a + 0.4) / 0.4));
        return (
          <div key={i} style={{ display: "flex", alignItems: "center", gap: 20, padding: "18px 0", borderTop: `1.5px solid ${B.line}`, opacity: 0.35 + 0.65 * p }}>
            <div style={{ width: 46, height: 46, borderRadius: 23, border: `3px solid ${on ? B.red : B.line}`, background: on ? B.red : "transparent", display: "grid", placeItems: "center", flexShrink: 0 }}>
              {on && <svg width={26} height={26} viewBox="0 0 24 24"><path d="M5 12.5 L10 17 L19 7" fill="none" stroke="#fff" strokeWidth={3.2} strokeLinecap="round" strokeLinejoin="round" /></svg>}
            </div>
            <div style={{ fontSize: 36, fontWeight: 550, letterSpacing: "-0.02em" }}>{txt}</div>
          </div>
        );
      })}
    </Card>
  );
};
