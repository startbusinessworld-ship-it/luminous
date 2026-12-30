/** v30 (Dec 30 2026): ten EN explainers on the Hong Kong company. One subject per reel, one picture per sentence, real/HK photos, no drawn character, very low music. */
import React from "react";
import { AbsoluteFill, Composition, Img, interpolate, registerRoot } from "remotion";
import "../fonts";
import { B, clamp, F, prog, Small, useT } from "../v4/brand";
import { Waving } from "../v26/box";
import { CN, Cut, DocIcon, Edge, EndCard, Photo as Photo0, Pop, Row, Shell, Stamp, Title, Wd, X } from "../v26/kit";
import pay0 from "./t_pay0.json"; import letter from "./t_letter.json"; import ask4 from "./t_ask4.json"; import pdf from "./t_pdf.json";
void Waving;
type D = { dur: number; lines: number[][]; words: [number, number, string][] };
const fl = (src: string, h: number) => <Img src={X(src)} style={{ height: h, width: h * 1.5, objectFit: "cover", display: "block", borderRadius: h * 0.1, boxShadow: "0 6px 18px rgba(0,0,0,0.35)" }} />;
const HK: React.FC<{ h?: number }> = ({ h = 60 }) => fl("hk-4x3.svg", h);
const US: React.FC<{ h?: number }> = ({ h = 60 }) => fl("us-4x3.svg", h);
const EU: React.FC<{ h?: number }> = ({ h = 60 }) => <svg height={h} viewBox="0 0 60 40" style={{ display: "block", borderRadius: h * 0.1, boxShadow: "0 6px 18px rgba(0,0,0,0.35)" }}><rect width={60} height={40} fill="#003399" />{Array.from({ length: 12 }, (_, i) => { const a = (i * Math.PI) / 6, cx = 30 + 13 * Math.sin(a), cy = 20 - 13 * Math.cos(a); return <polygon key={i} fill="#FFCC00" points={Array.from({ length: 10 }, (_, k) => { const r = k % 2 ? 0.9 : 2.3, b = (k * Math.PI) / 5; return `${cx + r * Math.sin(b)},${cy - r * Math.cos(b)}`; }).join(" ")} />; })}</svg>;
const box: React.CSSProperties = { fontFamily: F, color: B.ink, background: "#fff", borderRadius: 40, boxShadow: "0 34px 90px rgba(0,0,0,0.5)" };
const FlagRed = <Edge><HK h={58} /></Edge>;

/** Portraits are moved down so that the title never sits on a face; the top is filled with the blurred mirror of the picture. */
const DROP: Record<string, number> = { "n/01.jpg": 330, "n/12.jpg": 340, "n/14.jpg": 330, "n/03.jpg": 330, "n/05.jpg": 360, "n/06.jpg": 330, "n/07.jpg": 330, "n/17.jpg": 340, "n/19.jpg": 290, "n/21.jpg": 330, "n/29.jpg": 330, "n/15.jpg": 300, "n/registered-mail.jpg": 340, "g/audit.webp": 300, "g/free.webp": 200, "g/sign.webp": 300, "n/shop.webp": 120 };
type PP = React.ComponentProps<typeof Photo0> & { drop?: number };
const Photo: React.FC<PP> = (p) => {
  const { t } = useT(), d = p.drop ?? DROP[p.src];
  if (!d) return <Photo0 {...p} />;
  const z = interpolate(t, [p.from, p.to], p.z ?? [1.01, 1.08], clamp), k = p.shade ?? 1, st: React.CSSProperties = { position: "absolute", left: 0, width: 1080, height: 1920, objectFit: "cover", objectPosition: p.pos };
  return <AbsoluteFill style={{ background: B.night, overflow: "hidden" }}><AbsoluteFill style={{ transform: `scale(${z})`, transformOrigin: "50% 45%" }}>
    <Img src={X(p.src)} style={{ ...st, top: d }} />
    <AbsoluteFill style={{ WebkitMaskImage: `linear-gradient(180deg, #000 0px, #000 ${d - 20}px, transparent ${d + 110}px)` }}><AbsoluteFill style={{ filter: "blur(26px)" }}><Img src={X(p.src)} style={{ ...st, top: d - 1919, transform: "scaleY(-1)" }} /><Img src={X(p.src)} style={{ ...st, top: d }} /></AbsoluteFill></AbsoluteFill>
  </AbsoluteFill><AbsoluteFill style={{ background: `linear-gradient(180deg, rgba(12,20,37,${0.9 * k}) 0%, rgba(12,20,37,${0.45 * k}) 24%, rgba(12,20,37,${0.04 * k}) 40%, rgba(12,20,37,${0.1 * k}) 58%, rgba(12,20,37,${0.6 * k}) 78%, rgba(12,20,37,${0.9 * k}) 100%)` }} /></AbsoluteFill>;
};

/* icons */
const I = (d: React.ReactNode) => <svg width={82} height={82} viewBox="0 0 24 24" fill="none" stroke={B.ink} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">{d}</svg>;
const IPerson = I(<><circle cx={12} cy={7.5} r={4} fill={B.red} stroke="none" /><path d="M4 21 C4 15.5 7.5 13.5 12 13.5 S20 15.5 20 21 Z" fill={B.ink} stroke="none" /></>);
const IBuilding = I(<><path d="M3 9 L12 3.5 L21 9 Z" fill={B.red} stroke={B.red} /><path d="M5.5 12 V18 M10 12 V18 M14 12 V18 M18.5 12 V18 M3 21 H21" /></>);
const ICalc = I(<><rect x={5} y={2.5} width={14} height={19} rx={2} /><rect x={8} y={5.5} width={8} height={3.6} fill={B.red} stroke="none" /><path d="M8.5 13 h.01 M12 13 h.01 M15.5 13 h.01 M8.5 17 h.01 M12 17 h.01 M15.5 17 h.01" strokeWidth={2.6} /></>);
const IPin = I(<><path d="M12 21.5 C7 15.5 5 12.5 5 9.5 A7 7 0 0 1 19 9.5 C19 12.5 17 15.5 12 21.5 Z" /><circle cx={12} cy={9.5} r={2.6} fill={B.red} stroke="none" /></>);
const ICal = I(<><rect x={3} y={5} width={18} height={16} rx={2.5} /><path d="M3 10 H21" stroke={B.red} strokeWidth={3} /><path d="M8 2.5 V6 M16 2.5 V6" /></>);
const IPen = I(<><path d="M4 20 L5 15.5 L16 4.5 L19.5 8 L8.5 19 Z" fill="#fff" /><path d="M14 6.5 L17.5 10" /><path d="M12 21 H21" stroke={B.red} strokeWidth={2.6} /></>);
const IMail = I(<><rect x={2.5} y={5} width={19} height={14} rx={2} /><path d="M3 6.5 L12 13 L21 6.5" stroke={B.red} /></>);
const IBank = I(<><rect x={2.5} y={5} width={19} height={14} rx={2.5} /><path d="M2.5 10 H21.5" stroke={B.red} strokeWidth={3} /><path d="M6 15 H10" /></>);

/** White card with a red head: a date or a number to remember. */
const Fact: React.FC<{ at: number; y?: number; head: string; big: React.ReactNode; sub?: React.ReactNode; size?: number }> = ({ at, y = 960, head, big, sub, size = 190 }) => <Pop at={at} y={y} from="scale"><div style={{ ...box, width: 760, overflow: "hidden", textAlign: "center" }}>
  <div style={{ background: B.red, color: "#fff", fontSize: 40, fontWeight: 720, letterSpacing: "-0.02em", padding: "18px 20px 24px" }}>{head}</div>
  <div style={{ fontSize: size, fontWeight: 850, letterSpacing: "-0.055em", lineHeight: 1, padding: "34px 20px 22px" }}>{big}</div>
  {sub && <div style={{ fontSize: 42, fontWeight: 650, color: B.muted, letterSpacing: "-0.02em", lineHeight: 1.15, padding: "0 40px 38px" }}>{sub}</div>}
</div></Pop>;
const Doc: React.FC<{ at: number; src: string; w?: number; x?: number; y?: number; rot?: number }> = ({ at, src, w = 560, x = 540, y = 1000, rot = -4 }) => <Pop at={at} x={x} y={y} rot={rot}><Img src={X(src)} style={{ width: w, display: "block", borderRadius: 14, background: "#fff", boxShadow: "0 40px 100px rgba(0,0,0,0.6)" }} /></Pop>;
/** Drawn business registration certificate (illustration, no real document). */
const BR: React.FC<{ at: number; x?: number; y?: number; w?: number; rot?: number }> = ({ at, x = 540, y = 1000, w = 560, rot = 3 }) => <Pop at={at} x={x} y={y} rot={rot}><div style={{ width: 560, zoom: w / 560, fontFamily: F, color: B.ink, background: "#F4F8EE", borderRadius: 14, padding: "38px 40px 44px", boxShadow: "0 40px 100px rgba(0,0,0,0.6)" } as React.CSSProperties}>
  <div style={{ display: "flex", justifyContent: "center", marginBottom: 20 }}><HK h={66} /></div>
  <div style={{ textAlign: "center", fontSize: 25, fontWeight: 650 }}>Inland Revenue Department</div>
  <div style={{ textAlign: "center", fontSize: 43, fontWeight: 800, letterSpacing: "-0.03em", lineHeight: 1.05, margin: "14px 0 26px", color: "#2F6B45" }}>Business Registration Certificate</div>
  {["Company name", "Address", "Valid until"].map((l) => <div key={l} style={{ display: "flex", alignItems: "center", gap: 18, fontSize: 24, fontWeight: 600, color: B.muted, borderTop: "2px solid #D5E0CB", padding: "16px 0" }}><span style={{ width: 180 }}>{l}</span><span style={{ flex: 1, height: 18, borderRadius: 9, background: "#CBD8C0" }} /></div>)}
  <div style={{ textAlign: "center", fontSize: 21, fontWeight: 600, color: B.muted, marginTop: 14 }}>Illustration</div>
</div></Pop>;
const Cut2: React.FC<{ src: string; y?: number; w?: number; x?: number }> = ({ src, y = 760, w = 900, x = 540 }) => <Img src={X(src)} style={{ position: "absolute", left: x - w / 2, top: y, width: w, filter: "drop-shadow(0 20px 50px rgba(0,0,0,0.6))" }} />;
const Foot: React.FC = () => <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(12,20,37,0) 66%, rgba(12,20,37,0.9) 82%, rgba(12,20,37,1) 100%)" }} />;
const Team: React.FC = () => <><Cut2 src="g/luminos-approach-team-cutout.webp" y={820} w={1240} /><Foot /></>;
/** Two halves with one picture each. */
const Halves: React.FC<{ l: [string, string]; r: [string, string]; on?: 0 | 1 | null; ll: React.ReactNode; rl: React.ReactNode; ly?: number; zs?: number }> = ({ l, r, on = null, ll, rl, ly = 1130, zs = 1.04 }) => {
  const half = (k: 0 | 1, [s, p]: [string, string], lab: React.ReactNode) => <div style={{ position: "absolute", left: k * 540, top: 0, width: 540, height: 1920, overflow: "hidden" }}>
    <Img src={X(s)} style={{ width: 540, height: 1920, objectFit: "cover", objectPosition: p, transform: `scale(${zs})`, transformOrigin: zs > 1.1 ? "50% 0%" : undefined, filter: on === null || on === k ? undefined : "brightness(0.35) saturate(0.5)" }} />
    <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(12,20,37,0.55) 0%, rgba(12,20,37,0.05) 40%, rgba(12,20,37,0.1) 62%, rgba(12,20,37,0.85) 100%)" }} />
    <div style={{ position: "absolute", left: 24, right: 24, top: ly, transform: "translateY(-50%)", textAlign: "center", fontFamily: F, fontSize: 66, fontWeight: 820, letterSpacing: "-0.045em", lineHeight: 1.02, borderRadius: 30, padding: "24px 14px 32px", color: on === k ? "#fff" : B.ink, background: on === k ? B.red : "#fff", opacity: on === null || on === k ? 1 : 0.55, boxShadow: "0 26px 70px rgba(0,0,0,0.5)" }}>{lab}</div>
  </div>;
  return <AbsoluteFill style={{ background: B.night }}>{half(0, l, ll)}{half(1, r, rl)}<div style={{ position: "absolute", left: 535, top: 0, width: 10, height: 1920, background: "#fff" }} /></AbsoluteFill>;
};
/** Horizontal line of stages; `n` = current one. */
const Line: React.FC<{ items: string[]; n: number; from: number; y?: number }> = ({ items, n, from, y = 1310 }) => {
  const { t } = useT(), W = 860, st = W / (items.length - 1), p = from < 0 ? 1 : prog(t, from, from + 0.5), x = (Math.max(0, n - 1) + (n > 0 ? p : 0)) * st;
  return <div style={{ position: "absolute", left: 60, width: 960, top: y - 62, height: 138, ...box, borderRadius: 34 }}><div style={{ position: "absolute", left: 50, top: 40, width: W, height: 10, borderRadius: 5, background: B.line }}><div style={{ width: x, height: 10, borderRadius: 5, background: B.red }} />
    {items.map((l, i) => { const on = i <= n; return <React.Fragment key={i}><div style={{ position: "absolute", left: i * st - 19, top: -14, width: 38, height: 38, borderRadius: 38, background: on ? B.red : "#fff", border: `6px solid ${on ? B.red : B.line}`, boxSizing: "border-box" }} /><div style={{ position: "absolute", left: Math.min(W - 60, Math.max(60, i * st)) - 130, width: 260, top: 36, textAlign: i === 0 ? "center" : "center", fontSize: 31, fontWeight: i === n ? 800 : 620, color: i === n ? B.red : B.muted, letterSpacing: "-0.03em" }}>{l}</div></React.Fragment>; })}
  </div></div>;
};
const Num: React.FC<{ at: number; n: string }> = ({ at, n }) => <Pop at={at} x={150} y={760} from="scale"><div style={{ width: 170, height: 170, borderRadius: 170, background: B.red, border: "10px solid #fff", color: "#fff", display: "grid", placeItems: "center", fontFamily: F, fontSize: 110, fontWeight: 850, lineHeight: 1, paddingBottom: 8, boxSizing: "border-box", boxShadow: "0 24px 60px rgba(0,0,0,0.5)" }}>{n}</div></Pop>;
const Note: React.FC<{ children: React.ReactNode; y?: number }> = ({ children, y = 1375 }) => <Pop at={-1} y={y}><div style={{ ...box, borderRadius: 18, fontSize: 35, fontWeight: 650, padding: "10px 26px 14px", textAlign: "center", lineHeight: 1.2 }}>{children}</div></Pop>;
const Pct: React.FC<{ at: number; y?: number; size?: number; c?: string; star?: boolean; children: React.ReactNode }> = ({ at, y = 900, size = 400, c = B.red, star, children }) => <Pop at={at} y={y} from="scale"><div style={{ fontFamily: F, fontSize: size, fontWeight: 850, letterSpacing: "-0.06em", lineHeight: 0.95, color: c, WebkitTextStroke: "26px #fff", paintOrder: "stroke fill", filter: "drop-shadow(0 20px 50px rgba(0,0,0,0.6))" } as React.CSSProperties}>{children}{star && <span style={{ fontSize: size * 0.4 }}>*</span>}</div></Pop>;
const Off = <Note>*On profits made outside Hong Kong,<br />once accepted by the tax office</Note>;
const R = (at: number, y: number, icon: React.ReactNode, label: string, txt: React.ReactNode, ok: boolean | null = null) => <Pop at={at} y={y}><Row w={940} icon={icon} label={label} ok={ok}>{txt}</Row></Pop>;

/* scene = one spoken line */
type C = { at: number; W: (w: string) => number };
type T = [React.ReactNode, 1?, string?];
type Sc = { d?: number; p?: [string, string]; p2?: [string, string, string]; sh?: number; bg?: (c: C) => React.ReactNode; t?: T[]; s?: number; x?: (c: C) => React.ReactNode; pop?: string[]; boom?: string };
const n = (k: string, pos: number): [string, string] => [`n/${k}.jpg`, `${pos}% 50%`];
const g = (k: string, pos: number): [string, string] => [`g/${k}.webp`, `${pos}% 50%`];

/** Phone and dashboard, drawn (marked "Illustration"). */
const Phone: React.FC<{ at: number; x?: number; y?: number; w?: number; rot?: number; children: React.ReactNode; head: React.ReactNode; hc?: string }> = ({ at, x = 540, y = 985, w = 470, rot = 0, children, head, hc = B.ink }) => <Pop at={at} x={x} y={y} rot={rot}><div style={{ width: 470, height: 760, zoom: w / 470, background: "#0A0F1C", borderRadius: 62, padding: 14, boxSizing: "border-box", boxShadow: "0 40px 110px rgba(0,0,0,0.65), 0 0 0 3px rgba(255,255,255,0.22)" } as React.CSSProperties}><div style={{ height: "100%", borderRadius: 50, overflow: "hidden", background: "#F3F5FA", fontFamily: F, color: B.ink }}><div style={{ background: hc, color: "#fff", padding: "34px 26px 20px", fontSize: 33, fontWeight: 750, letterSpacing: "-0.02em" }}>{head}</div><div style={{ padding: 20, display: "flex", flexDirection: "column", gap: 16 }}>{children}</div></div></div></Pop>;
const Pdf: React.FC<{ t: string; hot?: boolean }> = ({ t, hot }) => <div style={{ display: "flex", alignItems: "center", gap: 16, background: "#fff", border: `3px solid ${hot ? B.red : B.line}`, borderRadius: 20, padding: "18px 16px", fontSize: 29, fontWeight: 700, letterSpacing: "-0.02em", lineHeight: 1.1 }}><span style={{ background: B.red, color: "#fff", fontSize: 21, fontWeight: 800, borderRadius: 9, padding: "10px 9px" }}>PDF</span>{t}</div>;
const Msg: React.FC<{ children: React.ReactNode; me?: boolean }> = ({ children, me }) => <div style={{ alignSelf: me ? "flex-end" : "flex-start", background: me ? "#25D366" : "#fff", color: me ? "#fff" : B.ink, borderRadius: 24, padding: "14px 22px 18px", fontSize: 30, fontWeight: 650, boxShadow: "0 6px 18px rgba(0,0,0,0.12)" }}>{children}{me && <span style={{ opacity: 0.75, fontSize: 22 }}> ✓</span>}</div>;
const Ill = <Note y={1412}>Illustration</Note>;

const REELS: Record<string, { d: any; sc: Sc[]; line: React.ReactNode }> = {
  pay0: { d: pay0, line: <>Tell us what you sell,<br />and where</>, sc: [
    { bg: () => <><Photo src="luminos-guide-hong-kong-street-flag.webp" from={0} to={4} pos="61% 50%" shade={0.6} /><Cut2 src="n/lina_open.png" y={870} w={960} x={600} /><Foot /></>, t: [[<>Pay 0% tax* <HK h={58} /></>], ["with a Hong Kong company", 1]], s: 78, x: () => <><Pct at={-1} star y={760} size={290}>0%</Pct>{Off}</> },
    { p: ["luminos-hong-kong-port-skyline.webp", "45% 50%"], t: [["1. Your business happens"], ["outside Hong Kong", 1, "outside"]], s: 82 },
    { p: ["atelier-production-chine.webp", "40% 50%"], p2: ["sell", "partial-shipment.webp", "50% 50%"], t: [["For example:"]], s: 92, x: (c) => <>{R(c.W("china"), 990, <CN h={60} />, "YOU BUY IN", "China")}{R(c.W("europe"), 1160, <EU h={60} />, "YOU SELL IN", "Europe")}{R(c.W("abroad"), 1330, IPerson, "YOU WORK FROM", "Outside Hong Kong")}</>, pop: ["china", "europe", "abroad"] },
    { p: g("entrep", 38), t: [["2. You claim it"], ["Nobody gives it to you", 1, "nobody"]], s: 86, x: (c) => <><Pct at={c.W("0%") - 0.05} star y={1060}>0%</Pct>{Off}</>, boom: "0%" },
    { p: n("02", 30), t: [["In your company’s"], ["tax return", 1, "tax"]], s: 96, x: (c) => <>{R(c.W("return") - 0.1, 1290, <DocIcon />, "PROFITS TAX RETURN", "Offshore claim: yes")}</>, pop: ["return"] },
    { p: g("audit", 60), t: [["With audited accounts"]], s: 88, x: (c) => <>{R(c.W("audited"), 1290, ICalc, "INDEPENDENT ACCOUNTANT", "Accounts checked", true)}</>, pop: ["audited"] },
    { p: n("24", 50), t: [["And with proof"]], s: 100, x: (c) => <>{R(c.W("contracts"), 950, IPen, "PROOF", "Contracts", true)}{R(c.W("invoices"), 1120, <DocIcon />, "PROOF", "Invoices", true)}{R(c.W("emails"), 1290, IMail, "PROOF", "Emails", true)}</>, pop: ["contracts", "invoices", "emails"] },
    { p: n("17", 42), t: [["3. The tax office"], ["looks at your file", 1, "looks"]], s: 88 },
    { p: n("13", 60), t: [["It accepts"], ["or it asks questions", 1, "or"]], s: 88, x: (c) => <>{R(c.W("accepts"), 1145, <HK h={60} />, "TAX OFFICE", "Accepted", true)}{R(c.W("asks"), 1320, IMail, "TAX OFFICE", "Where did you negotiate?")}</>, pop: ["accepts", "asks"] },
    { p: ["n/letters.jpg", "80% 50%"], t: [["No proof?"]], s: 110, x: (c) => <Stamp at={c.W("refused") - 0.05} y={960} size={190}>REFUSED</Stamp>, boom: "refused" },
    { bg: (c) => <><Photo src="hong-kong.jpg" from={c.at} to={c.at + 5} shade={0.7} /><Team /></>, t: [["File, audit, claim:"], ["Luminos handles it", 1]], s: 86 },
  ] },
  letter: { d: letter, line: <>Your letters received,<br />your dates followed</>, sc: [
    { p: n("14", 62), sh: 0.6, t: [["Got this letter?"], [<>Hong Kong tax office {FlagRed}</>, 1]], s: 84, x: () => <>{R(-1, 1330, IMail, "FROM HONG KONG", "Letter from the tax office")}</> },
    { p: n("05", 40), t: [["Company 18 months old?"], ["Your first tax return", 1, "first"]], s: 82, x: (c) => <Fact at={c.W("18") - 0.1} y={1130} head="It arrives after about" big="18 months" size={150} />, boom: "18" },
    { p: n("28", 36), t: [["Months of silence"], ["That’s normal", 1, "that"]], s: 92 },
    { p: n("07", 58), t: [["But now"], ["the clock is running", 1, "clock"]], s: 92 },
    { p: g("tours", 50), t: [["Time to send it back"]], s: 88, x: (c) => <Fact at={c.W("3") - 0.1} head="You generally have" big="3 months" size={170} />, boom: "3" },
    { p: n("06", 56), t: [["Just sign it? No"], ["Audited accounts first", 1, "audited"]], s: 86 },
    { p: n("20", 70), t: [["Someone has to collect"]], s: 82, x: (c) => <>{R(c.W("invoice"), 1010, <DocIcon />, "ONE BY ONE", "Every invoice", true)}{R(c.W("bank"), 1190, IBank, "ONE BY ONE", "Every bank statement", true)}</>, pop: ["invoice", "bank"] },
    { p: g("audit", 60), t: [["Then an accountant"], ["checks everything", 1, "checks"]], s: 92 },
    { p: ["n/letters.jpg", "80% 50%"], t: [["You miss it?"], ["The next letter:", undefined, "next"]], s: 96, x: (c) => <Stamp at={c.W("penalty") - 0.05} y={990} size={185}>PENALTY</Stamp>, boom: "penalty" },
    { p: g("fisc", 80), t: [["In court, up to"]], s: 100, x: (c) => <><Stamp at={c.W("10,000") - 0.05} y={880} size={158}>HK$10,000</Stamp><Stamp at={c.W("three") - 0.05} y={1170} size={84} rot={4}>+ 3 × the missing tax</Stamp></>, boom: "10,000" },
    { bg: (c) => <><Photo src="hong-kong.jpg" from={c.at} to={c.at + 5} shade={0.7} /><Team /></>, t: [["We receive the letter"], ["and start early", 1, "starts"]], s: 86 },
  ] },
  ask4: { d: ask4, line: <>We open your company,<br />and we stay</>, sc: [
    { p: n("12", 22), sh: 0.6, t: [[<>Hong Kong company? <HK h={56} /></>], ["4 questions before you pay", 1]], s: 76, x: () => <Pop at={-1} y={1280} from="scale"><div style={{ display: "flex", gap: 26 }}>{["1", "2", "3", "4"].map((k) => <div key={k} style={{ width: 176, height: 176, borderRadius: 176, background: "#fff", color: B.red, display: "grid", placeItems: "center", fontFamily: F, fontSize: 120, fontWeight: 850, lineHeight: 1, paddingBottom: 8, boxSizing: "border-box", boxShadow: "0 24px 60px rgba(0,0,0,0.5)" }}>?</div>)}</div></Pop> },
    { p: n("registered-mail", 50), t: [["Who receives"], ["my government letters?", 1, "letters"]], s: 84, x: (c) => <Num at={c.at + 0.1} n="1" /> },
    { p: n("19", 46), t: [["Who prepares"], ["my first tax return?", 1, "first"]], s: 88, x: (c) => <Num at={c.at + 0.1} n="2" /> },
    { p: g("audit", 60), t: [["Who organises"], ["my audit?", 1, "audit"]], s: 96, x: (c) => <Num at={c.at + 0.1} n="3" /> },
    { p: n("06", 56), t: [["Will you still answer"], ["in 18 months?", 1, "18"]], s: 90, x: (c) => <Num at={c.at + 0.1} n="4" /> },
    { p: n("25", 30), t: [["Some middlemen"]], s: 96, x: (c) => <>{R(c.W("sell"), 950, IBuilding, "STEP 1", "Sell you a company")}{R(c.W("certificate") - 0.2, 1120, <DocIcon />, "STEP 2", "Send a certificate")}{R(c.W("disappear"), 1290, IPerson, "STEP 3", "Disappear", false)}</>, pop: ["sell", "certificate", "disappear"] },
    { p: g("free", 38), t: [["You write"], ["Nobody answers", 1, "nobody"]], s: 92, x: (c) => <Phone at={c.at + 0.05} head={<>Company agent<div style={{ fontSize: 22, fontWeight: 500, opacity: 0.8 }}>last seen 14 months ago</div></>} hc="#0F5B4F"><Msg me>Hello?</Msg><Msg me>Did we get a letter?</Msg><Msg me>Please answer</Msg><Msg me>It’s urgent</Msg></Phone> },
    { p: ["n/letters.jpg", "80% 50%"], t: [["The letters go to"], ["an address you never check", 1, "address"]], s: 78 },
    { p: n("07", 58), t: [["Your name"], ["Your penalty", 1, "penalty"]], s: 110 },
    { p: g("sign", 52), t: [["No clear answer?"]], s: 96, x: (c) => <Stamp at={c.W("don") - 0.05} y={1000} size={170}>DON’T PAY</Stamp>, boom: "don" },
    { bg: (c) => <><Photo src="hong-kong.jpg" from={c.at} to={c.at + 5} shade={0.7} /><Team /></>, t: [["We open your company"], ["and we stay", 1, "stays"]], s: 88 },
  ] },
  pdf: { d: pdf, line: <>Your Hong Kong letters,<br />on your phone</>, sc: [
    { p: n("registered-mail", 50), sh: 0.6, t: [[<>Your Hong Kong letters <HK h={56} /></>], ["Who opens them?", 1]], s: 80, x: () => <>{R(-1, 1330, IMail, "LETTER FOR YOUR COMPANY", "From the government")}</> },
    { p: n("11", 96), t: [["Your company’s address"], ["is in Hong Kong", 1, "hong"]], s: 82, x: (c) => <>{R(c.W("address"), 1290, IPin, "REGISTERED ADDRESS", "Hong Kong")}</>, pop: ["address"] },
    { p: g("gov", 55), t: [["The government writes there"], ["not to your home", 1, "not"]], s: 76 },
    { p: n("05", 40), t: [["For example:"]], s: 92, x: (c) => <>{R(c.W("tax"), 1145, IMail, "LETTER", "A tax return")}{R(c.W("official"), 1320, IMail, "LETTER", "An official notice")}</>, pop: ["tax", "official"] },
    { bg: (c) => <><Photo src="office.jpg" from={c.at} to={c.at + 3} pos="50% 50%" shade={0.7} /><Cut2 src="n/lina_open.png" y={780} w={1040} x={560} /><Foot /></>, t: [["Our team"], ["receives the letter", 1, "receives"]], s: 92 },
    { p: g("bureau", 96), t: [["You get the PDF"], ["in your dashboard", 1, "dashboard"]], s: 90, x: (c) => <><Phone at={c.W("PDF") - 0.2} head="Luminos dashboard"><Pdf t="Letter from the tax office" hot /><Pdf t="Certificate" /><Pdf t="Business registration" /><Pdf t="Audited accounts" /></Phone>{Ill}</>, pop: ["PDF"] },
    { p: ["china-arrivals.jpg", "42% 50%"], t: [["On your phone"], ["wherever you are", 1, "wherever"]], s: 92, x: (c) => <><Phone at={c.at + 0.05} rot={-3} head="Letter from the tax office"><div style={{ background: "#fff", borderRadius: 14, padding: 24, height: 520 }}><div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 19, fontWeight: 750, color: B.muted }}>HONG KONG TAX OFFICE<HK h={34} /></div><div style={{ fontSize: 36, fontWeight: 820, letterSpacing: "-0.03em", margin: "24px 0 14px" }}>Profits Tax Return</div>{[1, 0.9, 0.95, 0.6, 1, 0.85, 0.92, 0.5].map((v, i) => <div key={i} style={{ height: 12, borderRadius: 6, width: `${v * 100}%`, background: "#E2E8F2", marginTop: 20 }} />)}</div></Phone>{Ill}</> },
    { p: n("24", 50), t: [["Your documents too"]], s: 90, x: (c) => <>{R(c.W("certificate"), 950, <DocIcon />, "PDF", "Certificate", true)}{R(c.W("registration"), 1120, <DocIcon />, "PDF", "Business registration", true)}{R(c.W("accounts"), 1290, ICalc, "PDF", "Accounts", true)}</>, pop: ["certificate", "registration", "accounts"] },
    { p: ["hsbc.jpg", "50% 50%"], sh: 0.55, t: [["Your bank asks for one?"], ["You download it", 1, "download"]], s: 80 },
    { p: g("free", 38), t: [["Or you ask us"]], s: 96, x: (c) => <><Phone at={c.at + 0.05} head={<>Luminos<div style={{ fontSize: 22, fontWeight: 500, opacity: 0.8 }}>online</div></>} hc="#0F5B4F"><Msg me>Can I have my certificate?</Msg><Pop0 at={c.W("send") - 0.1}><Pdf t="Certificate of Incorporation" hot /></Pop0></Phone>{Ill}</>, pop: ["send"] },
    { bg: (c) => <><Photo src="hong-kong.jpg" from={c.at} to={c.at + 5} shade={0.7} /><Team /></>, t: [["No letter missed"], ["No date missed", 1, "date"]], s: 96 },
  ] },
};
const Pop0: React.FC<{ at: number; children: React.ReactNode }> = ({ at, children }) => { const { t } = useT(); return <div style={{ opacity: prog(t, at, at + 0.2), transform: `translateY(${(1 - prog(t, at, at + 0.3)) * 30}px)` }}>{children}</div>; };

const make = (id: string) => {
  const { d: d0, sc, line } = REELS[id], d = d0 as D;
  if (sc.length !== d.lines.length - 1) throw new Error(`${id}: ${sc.length} scenes for ${d.lines.length} lines`);
  const L = (i: number) => (i === 0 ? 0 : +(d.lines[i][0] - 0.08).toFixed(3)), N = sc.length, end = d.dur + 1.3;
  const cx = sc.map((_, i): C => ({ at: i ? L(i) : -1, W: (w) => { const h = d.words.find((x) => x[0] >= d.lines[i][0] - 0.01 && x[0] < d.lines[i][1] && x[2].toLowerCase().startsWith(w.toLowerCase())) ?? d.words.find((x) => x[0] >= d.lines[i][0] - 0.01 && x[0] < d.lines[i][1] && x[2].toLowerCase().includes(w.toLowerCase())); if (!h) throw new Error(`${id}: ${w} not in line ${i}`); return h[0]; } }));
  const cuts = [...sc.flatMap((s, i) => [...(i ? [L(i)] : []), ...(s.p2 ? [cx[i].W(s.p2[0]) - 0.1] : [])]), L(N)];
  const pops = sc.flatMap((s, i) => (s.pop ?? []).map((w) => cx[i].W(w))), booms = sc.flatMap((s, i) => (s.boom ? [cx[i].W(s.boom)] : []));
  const Reel: React.FC = () => (
    <Shell vo={`k_${id}.wav`} words={d.words as Wd[]} end={end} voEnd={d.dur - 0.2} ctaAt={L(N)} mv={0.018} sv={0.5} cuts={cuts} pops={pops} booms={booms}>
      {sc.map((s, i) => { const a = L(i), b = L(i + 1), m = s.p2 ? cx[i].W(s.p2[0]) - 0.1 : b, sh = s.sh ?? 0.72;
        return <Cut key={i} from={a} to={b} still={i === 0}>
          {s.bg ? s.bg({ ...cx[i], at: a }) : <><Sw to={m}><Photo src={s.p![0]} pos={s.p![1]} drop={s.d} from={a} to={m} shade={sh} /></Sw>{s.p2 && <Sw from={m}><Photo src={s.p2[1]} pos={s.p2[2]} from={m} to={b} shade={sh} /></Sw>}</>}
          {s.x?.(cx[i])}
          {s.t && <Title at={i ? a : -1} y={i ? 330 : 318} size={s.s ?? 88} lines={s.t.map(([t, red, w]) => ({ t, red: !!red, at: w ? cx[i].W(w) - 0.1 : undefined }))} />}
        </Cut>; })}
      <Cut from={L(N)} to={end + 1}><EndCard at={L(N)} line={<span style={{ fontSize: 74 }}>{line}</span>} bg="hkreal.jpg" /></Cut>
    </Shell>
  );
  return { Reel, end };
};
const Sw: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = -1, to = 1e9, children }) => { const { t } = useT(); return t >= from && t < to ? <>{children}</> : null; };
void Small; void [US, FlagRed, Doc, BR, Halves, Line, ICal, IBank];
const ALL = Object.keys(REELS).map((id) => ({ id, ...make(id) }));
registerRoot(() => <>{ALL.map(({ id, Reel, end }) => <Composition key={id} id={`R31-${id}`} component={Reel} durationInFrames={Math.round(end * 30)} fps={30} width={1080} height={1920} />)}</>);
