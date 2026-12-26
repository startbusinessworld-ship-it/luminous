/** Shared pieces for the v26 reels (Dec 26 2026): one all-motion reel, one team-footage reel, one mix. */
import React from "react";
import { B, Card, F, Small, useSpr, useT } from "../v4/brand";

/** Currency chip: big symbol + code. */
export const Chip: React.FC<{ sym: string; code: string }> = ({ sym, code }) => (
  <Card style={{ width: 270, padding: "22px 0 24px", textAlign: "center" }}>
    <div style={{ fontSize: 92, fontWeight: 600, letterSpacing: "-0.04em", lineHeight: 1, color: B.red }}>{sym}</div>
    <Small style={{ marginTop: 8, fontSize: 26 }}>{code}</Small>
  </Card>
);

/** Rubber stamp that slams in (ON HOLD, RELEASED…). */
export const Stamp: React.FC<{ at: number; children: React.ReactNode; size?: number }> = ({ at, children, size = 120 }) => {
  const { t } = useT();
  const s = useSpr(at, { damping: 11, stiffness: 190 });
  return (
    <div style={{ transform: `rotate(-9deg) scale(${t < at ? 0 : 1.7 - 0.7 * s})`, border: `10px solid ${B.red}`, color: B.red, background: "rgba(255,255,255,0.94)", borderRadius: 26, padding: "14px 44px", fontFamily: F, fontSize: size, fontWeight: 700, letterSpacing: "0.04em", whiteSpace: "nowrap", boxShadow: "0 30px 80px rgba(0,0,0,0.55)" }}>
      {children}
    </div>
  );
};

export const Phone: React.FC<{ s?: number; c?: string }> = ({ s = 44, c = B.red }) => (
  <svg width={s} height={s} viewBox="0 0 24 24"><rect x={6} y={2} width={12} height={20} rx={2.6} fill="none" stroke={c} strokeWidth={2} /><circle cx={12} cy={18.4} r={1.1} fill={c} /></svg>
);
export const Box: React.FC<{ s?: number; c?: string }> = ({ s = 44, c = B.red }) => (
  <svg width={s} height={s} viewBox="0 0 24 24"><path d="M3 7.5 L12 3 L21 7.5 V16.5 L12 21 L3 16.5 Z M3 7.5 L12 12 L21 7.5 M12 12 V21" fill="none" stroke={c} strokeWidth={1.9} strokeLinejoin="round" /></svg>
);
export const Money: React.FC<{ s?: number; c?: string }> = ({ s = 44, c = B.red }) => (
  <svg width={s} height={s} viewBox="0 0 24 24"><circle cx={12} cy={12} r={9.5} fill="none" stroke={c} strokeWidth={2} /><path d="M15 8.6 c-.6-1-1.7-1.5-3-1.5 c-1.8 0-3 .9-3 2.3 c0 3.2 6.2 1.6 6.2 4.9 c0 1.500-1.300 2.500-3.200 2.500 c-1.500 0-2.700-.6-3.300-1.700 M12 5.300 V7 M12 17 v1.700" fill="none" stroke={c} strokeWidth={1.9} strokeLinecap="round" /></svg>
);
export const Person: React.FC<{ s?: number; c?: string }> = ({ s = 44, c = B.red }) => (
  <svg width={s} height={s} viewBox="0 0 24 24"><circle cx={12} cy={8} r={4} fill="none" stroke={c} strokeWidth={2} /><path d="M4 21 c0-4.500 3.600-7 8-7 s8 2.500 8 7" fill="none" stroke={c} strokeWidth={2} strokeLinecap="round" /></svg>
);
export const Building: React.FC<{ s?: number; c?: string }> = ({ s = 44, c = B.red }) => (
  <svg width={s} height={s} viewBox="0 0 24 24"><path d="M5 21 V4 h10 v17 M15 9 h4 v12 M3 21 h18 M8 8 h4 M8 12 h4 M8 16 h4" fill="none" stroke={c} strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round" /></svg>
);
