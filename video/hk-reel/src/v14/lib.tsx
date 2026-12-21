import React from "react";
import { AbsoluteFill, Audio, interpolate, staticFile } from "remotion";
import { Arrow, B, Card, Check, clamp, Cross, EASE, Eyebrow, F, HKFlag, KHead, prog, Small, Stage, Tok, useSpr, useT } from "./brand";
import { Logo, Music, Scene, Sfx } from "./kit";

/* ---------------- timing from ElevenLabs word list ---------------- */
export type W = { s: number; e: number; w: string };
export type Chunk = { s: number; e: number; words: W[] };
const norm = (x: string) => x.toLowerCase().replace(/[^a-z0-9%]/g, "");
export const makeTiming = (raw: [number, number, string][]) => {
  const words: W[] = raw.map(([s, e, w]) => ({ s, e, w: w.replace(/[“”"]/g, "") }));
  /** start time of the nth occurrence of a word */
  const at = (word: string, n = 0) => {
    const k = norm(word);
    const hits = words.filter((x) => norm(x.w) === k);
    if (!hits[n]) throw new Error(`word not found: ${word} #${n}`);
    return hits[n].s;
  };
  /** first occurrence of a word starting at or after t0 */
  const aa = (word: string, t0: number) => {
    const k = norm(word);
    const h = words.find((x) => norm(x.w) === k && x.s >= t0 - 0.001);
    if (!h) throw new Error(`word not found: ${word} after ${t0}`);
    return h.s;
  };
  const end = (word: string, n = 0) => {
    const k = norm(word);
    return words.filter((x) => norm(x.w) === k)[n].e;
  };
  const groups: W[][] = [];
  let cur: W[] = [];
  for (const w of words) {
    cur.push(w);
    const chars = cur.reduce((a, x) => a + x.w.length, 0);
    if (cur.length === 3 || /[,.?:!…]$/.test(w.w) || chars > 16) {
      groups.push(cur);
      cur = [];
    }
  }
  if (cur.length) groups.push(cur);
  const chunks: Chunk[] = groups.map((g, i) => {
    const e = g[g.length - 1].e;
    const next = i + 1 < groups.length ? groups[i + 1][0].s : e + 0.6;
    return { s: g[0].s, e: Math.min(next, e + 0.4), words: g };
  });
  return { words, at, aa, end, chunks, voEnd: words[words.length - 1].e };
};
export type Timing = ReturnType<typeof makeTiming>;

/* ---------------- layout helpers ---------------- */
export const Top: React.FC<{ children: React.ReactNode }> = ({ children }) => <div style={{ position: "absolute", left: 64, right: 64, top: 360 }}>{children}</div>;
export const Gap: React.FC<{ h?: number }> = ({ h = 34 }) => <div style={{ height: h }} />;

export const Arrive: React.FC<{ at: number; x?: number; y: number; w?: number; from?: "bottom" | "top" | "right" | "left" | "scale"; children: React.ReactNode; rot?: number }> = ({ at, x = 540, y, w, from = "bottom", children, rot = 0 }) => {
  const { t } = useT();
  const s = useSpr(at, { damping: 15, stiffness: 160, mass: 0.8 });
  if (t < at - 0.05) return null;
  let tx = 0, ty = 0, sc = 1;
  if (from === "bottom") ty = (1 - s) * 260;
  if (from === "top") ty = (1 - s) * -260;
  if (from === "right") tx = (1 - s) * 500;
  if (from === "left") tx = (1 - s) * -500;
  if (from === "scale") sc = 0.5 + 0.5 * s;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, transform: `translateX(-50%) translate(${tx}px, ${ty}px) scale(${sc}) rotate(${rot * (1 - s)}deg)`, opacity: Math.min(1, s * 2) }}>
      {children}
    </div>
  );
};

export const Pill: React.FC<{ children: React.ReactNode; bg?: string; color?: string; size?: number; icon?: React.ReactNode; glow?: boolean }> = ({ children, bg = B.white, color = B.ink, size = 34, icon, glow }) => (
  <div style={{ display: "inline-flex", alignItems: "center", gap: 14, background: bg, color, borderRadius: 999, padding: `${size * 0.48}px ${size * 0.95}px`, fontFamily: F, fontWeight: 600, fontSize: size, letterSpacing: "-0.01em", whiteSpace: "nowrap", boxShadow: glow ? "0 20px 50px rgba(211,9,50,0.5), 0 0 40px rgba(211,9,50,0.35)" : "0 20px 50px rgba(0,0,0,0.35)" }}>
    {icon}
    {children}
  </div>
);

export const Row: React.FC<{ at: number; l: React.ReactNode; r: React.ReactNode; rc?: string; last?: boolean; size?: number }> = ({ at, l, r, rc = B.ink, last, size = 33 }) => {
  const { t } = useT();
  const s = prog(t, at, at + 0.4);
  return (
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 20, padding: "20px 2px", borderBottom: last ? undefined : `1.5px solid ${B.line}`, opacity: s, transform: `translateY(${(1 - s) * 20}px)`, fontFamily: F }}>
      <span style={{ fontSize: size, fontWeight: 500, color: B.muted, display: "flex", alignItems: "center", gap: 12 }}>{l}</span>
      <span style={{ fontSize: size, fontWeight: 650, color: rc, display: "flex", alignItems: "center", gap: 8 }}>{r}</span>
    </div>
  );
};

export const BankIcon: React.FC<{ s?: number; bg?: string }> = ({ s = 74, bg = B.ink }) => (
  <div style={{ width: s, height: s, borderRadius: s * 0.28, background: bg, display: "grid", placeItems: "center", flexShrink: 0 }}>
    <svg width={s * 0.6} height={s * 0.6} viewBox="0 0 44 44"><path d="M4 16 L22 6 L40 16 Z M8 18 h4 v14 h-4z M20 18 h4 v14 h-4z M32 18 h4 v14 h-4z M4 34 h36 v4 h-36z" fill="#fff" /></svg>
  </div>
);

export const Alert: React.FC<{ s?: number }> = ({ s = 74 }) => (
  <div style={{ width: s, height: s, borderRadius: s * 0.27, background: "#FFF1F4", display: "grid", placeItems: "center", flexShrink: 0 }}>
    <svg width={s * 0.62} height={s * 0.62} viewBox="0 0 44 44"><path d="M22 5 L41 39 H3 Z" fill={B.red} /><rect x={20} y={16} width={4} height={12} rx={2} fill="#fff" /><rect x={20} y={31} width={4} height={4} rx={2} fill="#fff" /></svg>
  </div>
);

/** Notification card (bank / supplier / system). */
export const Notif: React.FC<{ icon: React.ReactNode; label: string; text: string; labelColor?: string }> = ({ icon, label, text, labelColor = B.red }) => (
  <Card style={{ width: 900, padding: "30px 34px", display: "flex", gap: 24, alignItems: "center" }}>
    {icon}
    <div>
      <Small color={labelColor}>{label}</Small>
      <div style={{ fontSize: 38, fontWeight: 600, letterSpacing: "-0.02em", lineHeight: 1.2, marginTop: 4 }}>{text}</div>
    </div>
  </Card>
);

/** Strike-through on a card, drawn left to right. */
export const Strike: React.FC<{ p: number }> = ({ p }) => (
  <div style={{ position: "absolute", left: 30, right: 30, top: "50%", height: 6, background: B.red, borderRadius: 3, transformOrigin: "left", transform: `scaleX(${p}) rotate(-3deg)`, boxShadow: "0 0 16px rgba(211,9,50,0.8)" }} />
);

/* ---------------- flags ---------------- */
const flagBox = (h: number): React.CSSProperties => ({ display: "block", borderRadius: h * 0.1, boxShadow: "0 6px 18px rgba(0,0,0,0.35)" });
export const USFlag: React.FC<{ h?: number }> = ({ h = 60 }) => (
  <svg height={h} viewBox="0 0 38 20" style={flagBox(h)}>
    <rect width={38} height={20} fill="#B22234" />
    {[1, 3, 5, 7, 9, 11].map((i) => <rect key={i} y={(i * 20) / 13} width={38} height={20 / 13} fill="#fff" />)}
    <rect width={15.2} height={(20 * 7) / 13} fill="#3C3B6E" />
    {Array.from({ length: 12 }, (_, k) => <circle key={k} cx={1.6 + (k % 4) * 3.9} cy={1.6 + Math.floor(k / 4) * 3.5} r={0.7} fill="#fff" />)}
  </svg>
);
export const EUFlag: React.FC<{ h?: number }> = ({ h = 60 }) => (
  <svg height={h} viewBox="0 0 30 20" style={flagBox(h)}>
    <rect width={30} height={20} fill="#003399" />
    {Array.from({ length: 12 }, (_, k) => { const a = (k / 12) * Math.PI * 2; return <circle key={k} cx={15 + 6 * Math.cos(a)} cy={10 + 6 * Math.sin(a)} r={0.9} fill="#FFCC00" />; })}
  </svg>
);
export const UAEFlag: React.FC<{ h?: number }> = ({ h = 60 }) => (
  <svg height={h} viewBox="0 0 30 15" style={flagBox(h)}>
    <rect width={30} height={5} fill="#00732F" />
    <rect y={5} width={30} height={5} fill="#fff" />
    <rect y={10} width={30} height={5} fill="#000" />
    <rect width={8} height={15} fill="#FF0000" />
  </svg>
);

/* ---------------- shared scenes ---------------- */

/** Big centred statement ("What you need is a real company"). */
export const SceneStatement: React.FC<{ at: number; eyebrow: string; lead: Tok[]; big: Tok[]; bigAt: number; sub?: string; subAt?: number }> = ({ at, eyebrow, lead, big, bigAt, sub, subAt = 0 }) => {
  const { t } = useT();
  const ring = prog(t, at + 0.6, at + 2.0);
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <circle cx={540} cy={900} r={420} fill="none" stroke="rgba(255,156,170,0.35)" strokeWidth={2} pathLength={1} strokeDasharray={`${ring} 1`} transform="rotate(-90 540 900)" />
        <circle cx={540} cy={900} r={470} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth={2} strokeDasharray="4 16" />
      </svg>
      <div style={{ marginTop: -140, width: 920, textAlign: "center", display: "flex", flexDirection: "column", alignItems: "center" }}>
        <Eyebrow at={at}>{eyebrow}</Eyebrow>
        <Gap h={40} />
        <KHead at={at + 0.1} size={92} align="center" words={lead} />
        <KHead at={bigAt} size={170} align="center" stagger={0.12} words={big} />
        {sub && (
          <div style={{ marginTop: 30, fontFamily: F, fontSize: 46, fontWeight: 550, color: B.mutedDark, letterSpacing: "-0.02em", opacity: prog(t, subAt, subAt + 0.4), transform: `translateY(${(1 - prog(t, subAt, subAt + 0.4)) * 20}px)` }}>{sub}</div>
        )}
      </div>
    </AbsoluteFill>
  );
};

/** 0% counter with honest footnote. */
export const SceneZero: React.FC<{ at: number; zeroAt: number; title: Tok[]; noteAt: number }> = ({ at, zeroAt, title, noteAt }) => {
  const { t } = useT();
  const z = useSpr(zeroAt, { damping: 10, stiffness: 150 });
  const v = interpolate(t, [zeroAt, zeroAt + 0.9], [16.5, 0], { ...clamp, easing: EASE });
  const label = t < zeroAt ? "16.5%" : v > 0.05 ? `${v.toFixed(1)}%` : "0%";
  return (
    <AbsoluteFill>
      <Top>
        <Eyebrow at={at}>HONG KONG TAX</Eyebrow>
        <Gap />
        <KHead at={at + 0.05} size={96} words={title} />
      </Top>
      <div style={{ position: "absolute", left: 0, right: 0, top: 820, textAlign: "center", fontFamily: F, opacity: prog(t, at + 0.6, at + 1.0) }}>
        <div style={{ fontSize: 330, fontWeight: 600, letterSpacing: "-0.07em", lineHeight: 1, transform: `scale(${t < zeroAt ? 0.7 : interpolate(z, [0, 1], [0.7, 1])})`, ...(t > zeroAt ? { background: `linear-gradient(100deg, #FF4D6D, ${B.pink} 60%, ${B.blush})`, WebkitBackgroundClip: "text", color: "transparent" } : { color: "rgba(255,255,255,0.35)" }) }}>{label}</div>
        <div style={{ fontSize: 46, fontWeight: 550, color: "#fff", letterSpacing: "-0.02em", marginTop: 10, opacity: prog(t, zeroAt + 0.5, zeroAt + 0.9) }}>profits tax in Hong Kong*</div>
      </div>
      <div style={{ position: "absolute", left: 80, right: 80, top: 1310, textAlign: "center", fontFamily: F, fontSize: 25, lineHeight: 1.45, color: B.mutedDark, opacity: prog(t, noteAt, noteAt + 0.4) }}>
        *Only if the offshore conditions are met and accepted by the Hong Kong tax office (IRD). Otherwise 8.25% on the first HK$2M, then 16.5%. Personal tax depends on where you live.
      </div>
    </AbsoluteFill>
  );
};

/** Luminos does it: remote set-up + yearly filings. */
export const SceneLuminos: React.FC<{ at: number; doneAt: number; filingsAt: number }> = ({ at, doneAt, filingsAt }) => (
  <AbsoluteFill>
    <Top>
      <KHead at={at} size={104} words={[{ w: "Luminos", hl: true }, "sets", "it", "all", "up,", { w: "remotely.", hl: true }]} />
    </Top>
    <Arrive at={at + 0.5} y={720}>
      <Card style={{ width: 900, padding: "24px 40px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 8 }}>
          <Small>YOUR BRAND LIMITED · HONG KONG</Small>
          <HKFlag h={34} />
        </div>
        <Row at={at + 0.7} l="Company set up, 100% remote" r={<Check s={34} />} />
        <Row at={filingsAt} l="Annual return" r={<Check s={34} />} />
        <Row at={filingsAt + 0.2} l="Profits tax return" r={<Check s={34} />} />
        <Row at={filingsAt + 0.4} l="Company secretary & address" r={<Check s={34} />} last />
      </Card>
    </Arrive>
    <Arrive at={doneAt} y={1300} from="scale"><Pill bg={B.red} color="#fff" glow size={42} icon={<Check s={38} c="#fff" />}>We take care of it</Pill></Arrive>
  </AbsoluteFill>
);

/** End card: logo, line, typed URL, button, WhatsApp. */
export const SceneCTA: React.FC<{ at: number; urlAt: number; waAt: number; line: React.ReactNode }> = ({ at, urlAt, waAt, line }) => {
  const { t } = useT();
  const card = useSpr(at, { damping: 16, stiffness: 120 });
  const url = "luminoscorp.com";
  const typed = Math.round(interpolate(t, [urlAt, urlAt + 1.1], [0, url.length], clamp));
  const wa = useSpr(waAt, { damping: 13, stiffness: 160 });
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 70, right: 70, top: 300, transform: `translateY(${(1 - card) * 700}px)`, opacity: card }}>
        <div style={{ borderRadius: 40, padding: "64px 56px", background: "linear-gradient(160deg, rgba(255,255,255,0.10), rgba(255,255,255,0.03))", border: "1.5px solid rgba(255,255,255,0.16)", boxShadow: "0 40px 120px rgba(0,0,0,0.5), 0 0 80px rgba(211,9,50,0.18)", fontFamily: F, color: "#fff", textAlign: "center" }}>
          <div style={{ display: "flex", justifyContent: "center" }}>
            <svg height={150} viewBox="0 0 420 130"><g transform="translate(8,8)"><g transform="translate(56,56)"><ellipse cx="0" cy="4" rx="50" ry="15" fill="none" stroke="white" strokeWidth="3" transform="rotate(-22)" /><path d="M2,0 L2,-30 A30,30 0 0,1 32,0 Z" fill="white" /><path d="M-2,0 L-2,30 A30,30 0 0,1 -32,0 Z" fill="white" /><line x1="0" y1="-34" x2="0" y2="34" stroke="#121A2C" strokeWidth="3.5" /><line x1="-34" y1="0" x2="34" y2="0" stroke="#121A2C" strokeWidth="3.5" /></g><text x="124" y="50" fontFamily={F} fontSize="52" fontWeight={300} fill="white" letterSpacing="-0.5">Luminos</text><text x="126" y="96" fontFamily="'Luminos Han', sans-serif" fontSize="30" fontWeight={300} fill="white" letterSpacing="7">徕米诺</text></g></svg>
          </div>
          <div style={{ fontSize: 76, fontWeight: 550, letterSpacing: "-0.05em", lineHeight: 1.06, marginTop: 40 }}>{line}</div>
          <div style={{ fontSize: 66, fontWeight: 600, letterSpacing: "-0.03em", marginTop: 44, minHeight: 80 }}>
            {url.slice(0, typed)}
            {typed < url.length && <span style={{ color: B.red }}>|</span>}
          </div>
          <div style={{ display: "inline-flex", alignItems: "center", gap: 30, marginTop: 34, background: B.red, borderRadius: 18, padding: "30px 48px", fontSize: 40, fontWeight: 600, boxShadow: "0 18px 50px rgba(211,9,50,0.5)", transform: `scale(${1 + Math.max(0, Math.sin((t - urlAt - 1.2) * 5)) * 0.03 * (t > urlAt + 1.2 ? 1 : 0)})` }}>
            Set up my company <Arrow s={40} />
          </div>
          <div style={{ display: "flex", justifyContent: "center", marginTop: 40, opacity: wa, transform: `translateY(${(1 - wa) * 30}px)` }}>
            <div style={{ display: "flex", alignItems: "center", gap: 20, background: "rgba(255,255,255,0.08)", border: "1.5px solid rgba(255,255,255,0.14)", borderRadius: 999, padding: "18px 36px 18px 20px" }}>
              <div style={{ width: 64, height: 64, borderRadius: 32, background: "#25D366", display: "grid", placeItems: "center" }}>
                <svg width={36} height={36} viewBox="0 0 32 32"><path d="M16 4a12 12 0 0 0-10.4 18L4 28l6.2-1.6A12 12 0 1 0 16 4z" fill="#fff" /><path d="M11.5 10.5c.4-.9 1-.9 1.4-.9l1 .1c.3.7 1 2.4 1.1 2.6.1.2.1.5-.1.7l-.6.8c-.2.2-.3.4-.1.8.6 1.1 1.6 2.2 2.9 2.9.4.2.6.1.8-.1l.8-1c.2-.3.5-.3.8-.2l2.4 1.1c.3.2.3 1.2-.2 1.9-.6.7-1.8 1.2-2.9.9-3.2-.9-6.2-3.8-7.1-6.9-.3-1.1-.1-2.1.6-2.7z" fill="#25D366" /></svg>
              </div>
              <div style={{ textAlign: "left" }}>
                <div style={{ fontSize: 24, fontWeight: 600, color: B.mutedDark, letterSpacing: "0.1em" }}>QUESTIONS? WHATSAPP</div>
                <div style={{ fontSize: 44, fontWeight: 600, letterSpacing: "-0.02em" }}>+852 6645 5426</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const hlSpan = (s: string) => <span style={{ background: `linear-gradient(100deg, #FF4D6D, ${B.pink} 55%, ${B.blush})`, WebkitBackgroundClip: "text", color: "transparent" }}>{s}</span>;

/* ---------------- captions + reel shell ---------------- */
const CaptionsT: React.FC<{ chunks: Chunk[]; hideFrom: number }> = ({ chunks, hideFrom }) => {
  const { t } = useT();
  if (t > hideFrom - 0.1) return null;
  const c = chunks.find((x) => t >= x.s && t < x.e) ?? (chunks.length && t < chunks[0].s && chunks[0].s < 0.5 ? chunks[0] : undefined);
  if (!c) return null;
  const p = c.s < 0.5 && c === chunks[0] ? 1 : interpolate(t, [c.s, c.s + 0.2], [0, 1], clamp);
  return (
    <div style={{ position: "absolute", left: 110, right: 110, top: 1350, display: "flex", justifyContent: "center", flexWrap: "wrap", gap: 16, fontFamily: F, opacity: p, transform: `translateY(${(1 - p) * 16}px)` }}>
      {c.words.map((w, i) => {
        const active = t >= w.s - 0.03 && t < w.e + 0.08;
        return (
          <span key={i} style={{ position: "relative", fontSize: 54, fontWeight: 650, letterSpacing: "-0.02em", color: active ? B.white : "rgba(255,255,255,0.6)", textShadow: "0 4px 24px rgba(0,0,0,0.6)" }}>
            {w.w}
            <span style={{ position: "absolute", left: 0, right: 0, bottom: -6, height: 6, borderRadius: 3, background: B.red, transformOrigin: "left", transform: `scaleX(${active ? 1 : 0})`, boxShadow: "0 0 14px rgba(211,9,50,0.8)" }} />
          </span>
        );
      })}
    </div>
  );
};

export type ReelDef = {
  dur: number;
  vo: string;
  timing: Timing;
  cuts: number[]; // scene start times (first = 0)
  scenes: React.FC[];
  danger: [number, number][]; // red-palette windows
  pops: number[];
  booms: number[];
  musicFrom?: number;
  freeze?: number | null;
  full?: boolean[];
};

export const ReelShell: React.FC<{ def: ReelDef }> = ({ def }) => {
  const { t } = useT();
  const { dur, cuts, scenes, timing } = def;
  const bounds = [...cuts, dur];
  let danger = 0;
  for (const [a, b] of def.danger) danger = Math.max(danger, interpolate(t, [a - 0.3, a + 0.3, b - 0.3, b + 0.2], [0, 1, 1, 0], clamp));
  let sx = 0, sy = 0;
  for (const at of def.booms) {
    const d = t - at;
    if (d >= 0 && d < 0.5) {
      const a = 12 * Math.exp(-d * 9);
      sx += a * Math.sin(d * 90);
      sy += a * Math.cos(d * 70);
    }
  }
  return (
    <AbsoluteFill>
      <Stage danger={danger} />
      {scenes.map((C, i) => def.full?.[i] ? (
        <Scene key={`f${i}`} from={bounds[i]} to={bounds[i + 1]} first={i === 0} last={i === scenes.length - 1} freeze={def.freeze}>
          <C />
        </Scene>
      ) : null)}
      <AbsoluteFill style={{ transform: `translate(${sx}px, ${sy}px) scale(0.86)`, transformOrigin: "540px 900px" }}>
        {scenes.map((C, i) => def.full?.[i] ? null : (
          <Scene key={i} from={bounds[i]} to={bounds[i + 1]} first={i === 0} last={i === scenes.length - 1} freeze={def.freeze}>
            <C />
          </Scene>
        ))}
      </AbsoluteFill>
      <Logo />
      <CaptionsT chunks={timing.chunks} hideFrom={cuts[cuts.length - 1]} />
      <AbsoluteFill style={{ background: "#000", opacity: interpolate(t, [dur - 0.4, dur], [0, 1], clamp) }} />
      <Audio src={staticFile(def.vo)} />
      <Music dur={dur} vol={0.05} src="music4.mp3" voEnd={timing.voEnd} />
      {cuts.slice(1).map((a) => <Sfx key={a} at={a - 0.2} src="sfx/whoosh.wav" vol={0.35} />)}
      {def.pops.map((a, i) => <Sfx key={`p${i}`} at={a} src="sfx/pop.wav" vol={0.28} />)}
      {def.booms.map((a, i) => <Sfx key={`b${i}`} at={a} src="sfx/boom.wav" vol={0.6} />)}
    </AbsoluteFill>
  );
};

export { Cross, Check };
