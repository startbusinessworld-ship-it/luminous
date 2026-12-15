/**
 * Data-driven Luminos reels (v6). A reel = word timings + a list of scene specs.
 * Times are word references resolved against the voiceover: "word" = first occurrence of that word
 * at or after the scene start, "word+0.3" adds an offset, "word#2" = the 3rd occurrence after the scene start.
 */
import React from "react";
import { AbsoluteFill, interpolate } from "remotion";
import { B, Card, Check, clamp, Cross, EASE, Eyebrow, F, Flag, HKFlag, KHead, prog, Small, Tok, useSpr, useT } from "../v4/brand";
import { Alert, Arrive, BankIcon, EUFlag, Gap, hlSpan, makeTiming, Pill, ReelDef, ReelShell, Row, SceneCTA, SceneStatement, SceneZero, Strike, Top, UAEFlag, USFlag } from "../v5/lib";

/* ---------- icons ---------- */
export const UKFlag: React.FC<{ h?: number }> = ({ h = 60 }) => (
  <svg height={h} viewBox="0 0 60 30" style={{ display: "block", borderRadius: h * 0.1, boxShadow: "0 6px 18px rgba(0,0,0,0.35)" }}>
    <clipPath id="ukc"><rect width={60} height={30} /></clipPath>
    <g clipPath="url(#ukc)">
      <rect width={60} height={30} fill="#012169" />
      <path d="M0 0 L60 30 M60 0 L0 30" stroke="#fff" strokeWidth={6} />
      <path d="M0 0 L60 30 M60 0 L0 30" stroke="#C8102E" strokeWidth={2.4} />
      <path d="M30 0 V30 M0 15 H60" stroke="#fff" strokeWidth={10} />
      <path d="M30 0 V30 M0 15 H60" stroke="#C8102E" strokeWidth={6} />
    </g>
  </svg>
);
const Glyph: React.FC<{ d: React.ReactNode; s: number; bg?: string }> = ({ d, s, bg = B.ink }) => (
  <div style={{ width: s, height: s, borderRadius: s * 0.28, background: bg, display: "grid", placeItems: "center", flexShrink: 0 }}>
    <svg width={s * 0.6} height={s * 0.6} viewBox="0 0 24 24">{d}</svg>
  </div>
);
const W = "#fff";
const GLYPHS: Record<string, React.ReactNode> = {
  doc: <><path d="M6 2 h9 l4 4 v16 h-13 z" fill={W} /><path d="M9 10 h7 M9 14 h7 M9 18 h5" stroke={B.ink} strokeWidth={1.6} /></>,
  card: <><rect x={2} y={5} width={20} height={14} rx={2.5} fill={W} /><rect x={2} y={8} width={20} height={3} fill={B.ink} /></>,
  link: <path d="M10 14 a4 4 0 0 1 0-5.6 l3-3 a4 4 0 0 1 5.6 5.6 l-1.5 1.5 M14 10 a4 4 0 0 1 0 5.6 l-3 3 a4 4 0 0 1 -5.6-5.6 l1.5-1.5" stroke={W} strokeWidth={2.2} fill="none" strokeLinecap="round" />,
  phone: <><rect x={6} y={2} width={12} height={20} rx={2.5} fill={W} /><rect x={8} y={5} width={8} height={12} fill={B.ink} /></>,
  user: <><circle cx={12} cy={8} r={4} fill={W} /><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7" fill={W} /></>,
  factory: <><path d="M2 22 V11 L7 14 V11 L12 14 V11 L17 14 V4 H21 V22 Z" fill={W} /></>,
  globe: <><circle cx={12} cy={12} r={9} fill="none" stroke={W} strokeWidth={1.8} /><ellipse cx={12} cy={12} rx={4} ry={9} fill="none" stroke={W} strokeWidth={1.8} /><path d="M3 12 H21" stroke={W} strokeWidth={1.6} /></>,
  sign: <path d="M3 17 C 6 8, 8 20, 11 13 S 15 9, 17 15 L 21 12" fill="none" stroke={W} strokeWidth={2.2} strokeLinecap="round" />,
  folder: <path d="M2 6 h7 l2 2 h11 v12 h-20 z" fill={W} />,
  plane: <path d="M2 13 L22 6 L17 20 L12 15 L9 19 L9 14 Z" fill={W} />,
  calendar: <><rect x={3} y={5} width={18} height={16} rx={2} fill={W} /><rect x={3} y={5} width={18} height={4} fill={B.red} /><path d="M8 13 h3 M13 13 h3 M8 17 h3" stroke={B.ink} strokeWidth={1.8} /></>,
  lock: <><rect x={5} y={11} width={14} height={10} rx={2} fill={W} /><path d="M8 11 V8 a4 4 0 0 1 8 0 V11" stroke={W} strokeWidth={2.4} fill="none" /></>,
  bank: <path d="M2 9 L12 3 L22 9 Z M4 10 h3 v8 h-3z M10.5 10 h3 v8 h-3z M17 10 h3 v8 h-3z M2 19 h20 v2.5 h-20z" fill={W} />,
  shop: <><path d="M3 9 L5 3 H19 L21 9 Z" fill={W} /><rect x={4} y={10} width={16} height={11} fill={W} /><rect x={10} y={14} width={4} height={7} fill={B.ink} /></>,
  chat: <path d="M3 4 h18 v12 h-10 l-5 4 v-4 h-3 z" fill={W} />,
  shield: <path d="M12 2 L20 5 V11 C20 16 16.5 20 12 22 C7.5 20 4 16 4 11 V5 Z" fill={W} />,
  home: <path d="M3 11 L12 3 L21 11 V21 H14 V15 H10 V21 H3 Z" fill={W} />,
  moon: <path d="M15 3 a9 9 0 1 0 6 13 a7 7 0 1 1 -6 -13 z" fill={W} />,
};
export const Icon: React.FC<{ n: string; s?: number }> = ({ n, s = 70 }) => {
  if (n === "hk") return <HKFlag h={s * 0.7} />;
  if (n === "cn") return <Flag h={s * 0.7} />;
  if (n === "us") return <USFlag h={s * 0.7} />;
  if (n === "eu") return <EUFlag h={s * 0.7} />;
  if (n === "uae") return <UAEFlag h={s * 0.7} />;
  if (n === "uk") return <UKFlag h={s * 0.7} />;
  if (FLAGS8[n]) return <FlagBox h={s * 0.7}>{FLAGS8[n]}</FlagBox>;
  if (n === "alert") return <Alert s={s} />;
  if (n === "check") return <Glyph s={s} bg={B.green} d={<path d="M4 12.5 L9.5 18 L20 6.5" fill="none" stroke={W} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />} />;
  if (n === "red") return <Glyph s={s} bg={B.red} d={GLYPHS.bank} />;
  return <Glyph s={s} d={GLYPHS[n] ?? GLYPHS.doc} />;
};


/* extra flags (v8) */
const FlagBox: React.FC<{ h: number; children: React.ReactNode }> = ({ h, children }) => (
  <svg height={h} viewBox="0 0 60 40" style={{ display: "block", borderRadius: h * 0.1, boxShadow: "0 6px 18px rgba(0,0,0,0.35)" }}>{children}</svg>
);
const star = (cx: number, cy: number, r: number) => {
  const pts: string[] = [];
  for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5; const rr = i % 2 ? r * 0.42 : r; pts.push(`${cx + rr * Math.cos(a)},${cy + rr * Math.sin(a)}`); }
  return pts.join(" ");
};
export const FLAGS8: Record<string, React.ReactNode> = {
  fr: <><rect width={20} height={40} fill="#0055A4" /><rect x={20} width={20} height={40} fill="#fff" /><rect x={40} width={20} height={40} fill="#EF4135" /></>,
  ca: <><rect width={60} height={40} fill="#fff" /><rect width={15} height={40} fill="#D52B1E" /><rect x={45} width={15} height={40} fill="#D52B1E" /><polygon points={star(30, 20, 11)} fill="#D52B1E" /></>,
  sg: <><rect width={60} height={20} fill="#EF3340" /><rect y={20} width={60} height={20} fill="#fff" /><circle cx={14} cy={10} r={6} fill="#fff" /><circle cx={16.5} cy={10} r={6} fill="#EF3340" /></>,
  jp: <><rect width={60} height={40} fill="#fff" /><circle cx={30} cy={20} r={11} fill="#BC002D" /></>,
  kr: <><rect width={60} height={40} fill="#fff" /><path d="M20 20 a10 10 0 0 1 20 0 z" fill="#CD2E3A" /><path d="M20 20 a10 10 0 0 0 20 0 z" fill="#0047A0" /><path d="M8 8 l8 5 M44 27 l8 5 M8 32 l8 -5 M44 13 l8 -5" stroke="#000" strokeWidth={2.5} /></>,
  pt: <><rect width={60} height={40} fill="#FF0000" /><rect width={24} height={40} fill="#006600" /><circle cx={24} cy={20} r={8} fill="#FFCC00" /><circle cx={24} cy={20} r={4.5} fill="#FF0000" /></>,
  vn: <><rect width={60} height={40} fill="#DA251D" /><polygon points={star(30, 21, 11)} fill="#FFFF00" /></>,
  ma: <><rect width={60} height={40} fill="#C1272D" /><polygon points={star(30, 21, 11)} fill="none" stroke="#006233" strokeWidth={2} /></>,
};

/* ---------- spec types ---------- */
type At = string; // word reference
export type Item =
  | { k: "notif"; at: At; y: number; icon: string; label: string; text: string; labelColor?: string; boom?: boolean; from?: "top" | "bottom" }
  | { k: "rows"; at: At; y: number; title: string; flag?: string; big?: { at?: At; text: string }; rows: { l: React.ReactNode; r: React.ReactNode; rc?: "red" | "green"; at: At }[]; w?: number }
  | { k: "pill"; at: At; y: number; text: string; red?: boolean; icon?: "check" | "cross" | string; boom?: boolean; x?: number; size?: number }
  | { k: "chips"; y: number; title: string; chips: { code: string; sym: string; flag: string; at: At }[]; at: At }
  | { k: "nodes"; y: number; nodes: { label: string; sub: string; icon: string; at: At }[]; hub?: { at: At; label: string; sub: string }; hubY?: number }
  | { k: "steps"; y: number; steps: { text: string; at: At }[] }
  | { k: "cert"; at: At; y: number; title: string; big: string; sub: string; seal?: At }
  | { k: "big"; at: At; y: number; icon: string; size?: number }
  | { k: "list"; y: number; items: { text: string; at: At; ok?: boolean }[] };

export type SceneSpec =
  | { k: "std"; from: At; eyebrow?: string; head: Tok[]; head2?: { at: At; words: Tok[] }; items: Item[]; danger?: boolean; headSize?: number }
  | { k: "statement"; from: At; eyebrow: string; lead: Tok[]; big: Tok[]; bigAt: At; sub?: string; subAt?: At }
  | { k: "zero"; from: At; title: Tok[]; zeroAt: At; noteAt: At }
  | { k: "cta"; from: At; line: React.ReactNode };

export type ReelSpec = { id: string; words: [number, number, string][]; tail?: number; scenes: SceneSpec[] };

/* ---------- resolution ---------- */
const norm = (x: string) => x.toLowerCase().replace(/[^a-z0-9%]/g, "");
const resolver = (words: { s: number; w: string }[]) => (ref: At, t0: number) => {
  const m = ref.match(/^(.+?)(?:#(\d+))?([+-][\d.]+)?$/);
  if (!m) throw new Error("bad ref " + ref);
  const k = norm(m[1]);
  const n = m[2] ? Number(m[2]) : 0;
  const hits = words.filter((x) => norm(x.w) === k && x.s >= t0 - 0.001);
  if (!hits[n]) throw new Error(`word not found: ${ref} after ${t0}`);
  return hits[n].s + (m[3] ? Number(m[3]) : 0);
};

/* ---------- items ---------- */
const ItemView: React.FC<{ it: Item; r: (a: At) => number }> = ({ it, r }) => {
  const { t } = useT();
  if (it.k === "notif")
    return (
      <Arrive at={r(it.at)} y={it.y} from={it.from ?? "top"}>
        <Card style={{ width: 900, padding: "30px 34px", display: "flex", gap: 24, alignItems: "center" }}>
          <Icon n={it.icon} s={74} />
          <div>
            <Small color={it.labelColor ?? B.red}>{it.label}</Small>
            <div style={{ fontSize: 38, fontWeight: 600, letterSpacing: "-0.02em", lineHeight: 1.2, marginTop: 4 }}>{it.text}</div>
          </div>
        </Card>
      </Arrive>
    );
  if (it.k === "rows")
    return (
      <Arrive at={r(it.at)} y={it.y}>
        <Card style={{ width: it.w ?? 900, padding: "24px 40px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 6 }}>
            <Small>{it.title}</Small>
            {it.flag && <Icon n={it.flag} s={46} />}
          </div>
          {it.big && <div style={{ fontSize: 80, fontWeight: 550, letterSpacing: "-0.05em", marginTop: 4, opacity: it.big.at ? prog(t, r(it.big.at), r(it.big.at) + 0.3) : 1 }}>{it.big.text}</div>}
          {it.rows.map((row, i) => (
            <Row key={i} at={r(row.at)} l={row.l} r={row.r} rc={row.rc === "red" ? B.red : row.rc === "green" ? B.green : B.ink} last={i === it.rows.length - 1} />
          ))}
        </Card>
      </Arrive>
    );
  if (it.k === "pill") {
    const ic = it.icon === "check" ? <Check s={36} c={it.red ? "#fff" : B.red} /> : it.icon === "cross" ? <Cross s={36} c={it.red ? "#fff" : B.red} /> : it.icon ? <Icon n={it.icon} s={44} /> : undefined;
    return (
      <Arrive at={r(it.at)} y={it.y} x={it.x} from="scale">
        <Pill bg={it.red ? B.red : B.white} color={it.red ? "#fff" : B.ink} glow={it.red} size={it.size ?? 40} icon={ic}>{it.text}</Pill>
      </Arrive>
    );
  }
  if (it.k === "chips")
    return (
      <Arrive at={r(it.at)} y={it.y}>
        <Card style={{ width: 900, padding: "26px 30px" }}>
          <Small style={{ marginBottom: 14 }}>{it.title}</Small>
          <div style={{ display: "flex", gap: 14 }}>
            {it.chips.map((c, i) => {
              const p = prog(t, r(c.at), r(c.at) + 0.35);
              return (
                <div key={i} style={{ flex: 1, background: B.soft, borderRadius: 18, padding: "16px 18px", opacity: p, transform: `scale(${0.7 + 0.3 * p})`, display: "flex", alignItems: "center", gap: 12 }}>
                  <Icon n={c.flag} s={44} />
                  <div><div style={{ fontSize: 22, fontWeight: 650, color: B.muted, letterSpacing: "0.1em" }}>{c.code}</div><div style={{ fontSize: 40, fontWeight: 600 }}>{c.sym}</div></div>
                </div>
              );
            })}
          </div>
        </Card>
      </Arrive>
    );
  if (it.k === "nodes") {
    const n = it.nodes.length;
    const xs = n === 1 ? [540] : n === 2 ? [290, 790] : [200, 540, 880];
    const hubY = it.hubY ?? it.y + 420;
    return (
      <>
        {it.hub && (
          <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
            {it.nodes.map((nd, i) => (
              <line key={i} x1={xs[i]} y1={it.y + 200} x2={540} y2={hubY - 60} stroke={B.pink} strokeWidth={4} strokeDasharray="10 10" opacity={prog(t, r(it.hub!.at), r(it.hub!.at) + 0.4)} />
            ))}
          </svg>
        )}
        {it.nodes.map((nd, i) => (
          <Arrive key={i} at={r(nd.at)} x={xs[i]} y={it.y} from="scale">
            <Card dark style={{ padding: "24px 22px", display: "flex", flexDirection: "column", alignItems: "center", gap: 12, width: n === 3 ? 290 : 400 }}>
              <Icon n={nd.icon} s={70} />
              <div style={{ fontSize: 32, fontWeight: 600, textAlign: "center" }}>{nd.label}</div>
              <Small color={B.mutedDark} style={{ textAlign: "center" }}>{nd.sub}</Small>
            </Card>
          </Arrive>
        ))}
        {it.hub && (
          <Arrive at={r(it.hub.at)} y={hubY} from="scale">
            <div style={{ background: B.red, color: "#fff", borderRadius: 28, padding: "26px 42px", fontFamily: F, textAlign: "center", boxShadow: "0 30px 80px rgba(211,9,50,0.55)" }}>
              <div style={{ fontSize: 22, fontWeight: 650, letterSpacing: "0.14em", opacity: 0.85 }}>{it.hub.sub}</div>
              <div style={{ fontSize: 46, fontWeight: 600, letterSpacing: "-0.03em", display: "flex", alignItems: "center", gap: 14, whiteSpace: "nowrap" }}>{it.hub.label} <HKFlag h={38} /></div>
            </div>
          </Arrive>
        )}
      </>
    );
  }
  if (it.k === "steps")
    return (
      <div style={{ position: "absolute", left: 90, right: 90, top: it.y, display: "flex", flexDirection: "column", gap: 22 }}>
        {it.steps.map((s, i) => {
          const a = r(s.at);
          const p = prog(t, a, a + 0.45);
          const on = t > a;
          return (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 26, opacity: 0.25 + 0.75 * p, transform: `translateX(${(1 - p) * -40}px)` }}>
              <div style={{ width: 92, height: 92, borderRadius: 46, flexShrink: 0, background: on ? B.red : "rgba(255,255,255,0.08)", border: "2px solid rgba(255,156,170,0.5)", display: "grid", placeItems: "center", fontFamily: F, fontSize: 44, fontWeight: 600, color: "#fff", boxShadow: on ? "0 0 40px rgba(211,9,50,0.5)" : undefined }}>{i + 1}</div>
              <div style={{ fontFamily: F, fontSize: 44, fontWeight: 550, color: "#fff", letterSpacing: "-0.02em", lineHeight: 1.15 }}>{s.text}</div>
            </div>
          );
        })}
      </div>
    );
  if (it.k === "list")
    return (
      <div style={{ position: "absolute", left: 110, right: 90, top: it.y, display: "flex", flexDirection: "column", gap: 22 }}>
        {it.items.map((s, i) => {
          const a = r(s.at);
          const p = prog(t, a, a + 0.45);
          return (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 20, fontFamily: F, fontSize: 44, fontWeight: 550, color: "#fff", letterSpacing: "-0.02em", opacity: p, transform: `translateX(${(1 - p) * -40}px)` }}>
              <div style={{ width: 58, height: 58, borderRadius: 29, flexShrink: 0, background: "rgba(217,30,67,0.18)", border: "1.5px solid rgba(255,156,170,0.5)", display: "grid", placeItems: "center" }}>{s.ok === false ? <Cross s={32} c={B.pink} /> : <Check s={32} c={B.pink} />}</div>
              {s.text}
            </div>
          );
        })}
      </div>
    );
  if (it.k === "cert") {
    const a = r(it.at);
    const flip = interpolate(t, [a, a + 0.7], [0, 1], { ...clamp, easing: EASE });
    const sealAt = it.seal ? r(it.seal) : a + 0.9;
    const seal = interpolate(t, [sealAt, sealAt + 0.35], [0, 1], { ...clamp, easing: EASE });
    if (t < a - 0.05) return null;
    return (
      <div style={{ position: "absolute", left: 120, right: 120, top: it.y, transform: `perspective(1800px) rotateY(${(1 - flip) * -90}deg)`, opacity: Math.min(1, flip * 3) }}>
        <Card style={{ padding: 0, height: 470, position: "relative", background: "#FCFAF4" }}>
          <div style={{ position: "absolute", inset: 22, border: "3px solid #D9C08A", borderRadius: 16 }} />
          <div style={{ position: "absolute", left: 64, top: 66 }}><Small color={B.muted}>{it.title}</Small></div>
          <div style={{ position: "absolute", left: 64, top: 120, fontSize: 70, fontWeight: 600, letterSpacing: "-0.045em", lineHeight: 1.02, color: B.ink, whiteSpace: "pre-line" }}>{it.big}</div>
          <div style={{ position: "absolute", left: 64, top: 330, display: "flex", gap: 14, alignItems: "center" }}>
            <HKFlag h={40} />
            <span style={{ fontSize: 28, fontWeight: 600, color: B.muted }}>{it.sub}</span>
          </div>
          <div style={{ position: "absolute", right: 50, bottom: 46, width: 120, height: 120, borderRadius: 60, background: "radial-gradient(circle, #F3D58A, #C99A3A)", border: "6px solid #F6E2A8", transform: `scale(${seal}) rotate(${(1 - seal) * -60}deg)`, display: "grid", placeItems: "center" }}>
            <Check s={58} c="#8A6420" />
          </div>
        </Card>
      </div>
    );
  }
  if (it.k === "big") {
    const s = useSpr(r(it.at), { damping: 12, stiffness: 170 });
    return (
      <div style={{ position: "absolute", left: 540, top: it.y, transform: `translate(-50%,-50%) scale(${s})`, opacity: Math.min(1, s * 2) }}>
        <Icon n={it.icon} s={it.size ?? 200} />
      </div>
    );
  }
  return null;
};

/* ---------- scenes ---------- */
const StdScene: React.FC<{ sc: Extract<SceneSpec, { k: "std" }>; r: (a: At) => number; start: number }> = ({ sc, r, start }) => (
  <AbsoluteFill>
    <Top>
      {sc.eyebrow && <><Eyebrow at={start}>{sc.eyebrow}</Eyebrow><Gap /></>}
      <KHead at={start + 0.05} size={sc.headSize ?? 100} words={sc.head} />
      {sc.head2 && <KHead at={r(sc.head2.at)} size={sc.headSize ?? 100} words={sc.head2.words} />}
    </Top>
    {sc.items.map((it, i) => <ItemView key={i} it={it} r={r} />)}
  </AbsoluteFill>
);

export const buildReel = (spec: ReelSpec) => {
  const T = makeTiming(spec.words);
  const R = resolver(T.words);
  // scene starts: resolved in order, each after the previous one
  const starts: number[] = [];
  spec.scenes.forEach((sc, i) => {
    const prev = i === 0 ? 0 : starts[i - 1] + 0.01;
    starts.push(i === 0 ? 0 : R(sc.from, prev));
  });
  const dur = Math.round((T.voEnd + (spec.tail ?? 1.8)) * 10) / 10;
  const pops: number[] = [];
  const booms: number[] = [];
  const danger: [number, number][] = [];
  const comps: React.FC[] = spec.scenes.map((sc, i) => {
    const start = starts[i];
    const r = (a: At) => R(a, start - 0.01);
    if (sc.k === "std") {
      if (sc.danger) danger.push([start, starts[i + 1] ?? dur]);
      for (const it of sc.items) {
        if ("at" in it) (("boom" in it && it.boom) ? booms : pops).push(r(it.at));
        if (it.k === "rows") it.rows.forEach((x) => pops.push(r(x.at)));
        if (it.k === "nodes") it.nodes.forEach((x) => pops.push(r(x.at)));
        if (it.k === "steps") it.steps.forEach((x) => pops.push(r(x.at)));
        if (it.k === "list") it.items.forEach((x) => pops.push(r(x.at)));
      }
      const C: React.FC = () => <StdScene sc={sc} r={r} start={start} />;
      return C;
    }
    if (sc.k === "statement") {
      booms.push(r(sc.bigAt));
      const C: React.FC = () => <SceneStatement at={start} eyebrow={sc.eyebrow} lead={sc.lead} big={sc.big} bigAt={r(sc.bigAt)} sub={sc.sub} subAt={sc.subAt ? r(sc.subAt) : 0} />;
      return C;
    }
    if (sc.k === "zero") {
      booms.push(r(sc.zeroAt));
      const C: React.FC = () => <SceneZero at={start} zeroAt={r(sc.zeroAt)} noteAt={r(sc.noteAt)} title={sc.title} />;
      return C;
    }
    const url = r("luminoscorp.com,");
    const wa = R("WhatsApp.", start);
    const C: React.FC = () => <SceneCTA at={start} urlAt={url + 0.1} waAt={wa} line={sc.line} />;
    return C;
  });
  const cuts = starts.map((s, i) => (i === 0 ? 0 : s - 0.08));
  const def: ReelDef = { dur, vo: `r6/${spec.id}.mp3`, timing: T, cuts, scenes: comps, danger, pops: pops.filter((p) => p > 0.2), booms };
  const Comp: React.FC = () => <ReelShell def={def} />;
  return { Comp, dur, starts };
};

export { hlSpan, Strike };
