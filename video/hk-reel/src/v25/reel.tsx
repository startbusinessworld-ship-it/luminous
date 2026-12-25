// The letters photo (public/r25/letters.jpg) and vo.wav are not in this public repo: see project files reel-hk/marwan-src.
/**
 * v25: "Marwan flies to China" (adapted from a reference LLC reel, line by line, US LLC -> Hong Kong company).
 * Own 3D character + 3D sets (Guangzhou, market, packing room, Hong Kong harbour) in Luminos colours,
 * plus the real Hong Kong tax-office letters (names, file numbers and serials blurred).
 */
import React from "react";
import { AbsoluteFill, Audio, Img, interpolate, staticFile } from "remotion";
import { B, Card, Check, clamp, Cross, EASE_IO, Eyebrow, F, Flag, HKFlag, KHead, prog, Small, Stage, useSpr, useT } from "../v4/brand";
import { Logo, Music, Scene, Sfx } from "../v4/kit";
import { Alert, Arrive, BankIcon, Chunk, Gap, hlSpan, makeTiming, Notif, Pill, Row, SceneCTA, SceneZero, Top, USFlag } from "../v5/lib";
import { LINES25 as L, WORDS25 } from "./words";

const T = makeTiming(WORDS25);
const { aa } = T;
/** start of word w inside line i */
const w = (i: number, word: string) => aa(word, L[i]);
export const R25_S = Math.ceil((T.voEnd + 2.6) * 10) / 10;

/* ---------------- character ---------------- */
type Pose = "base" | "walk" | "phone" | "worried" | "happy" | "present";
const Marwan: React.FC<{ pose: Pose; at?: number; x?: number; h?: number; flip?: boolean; bottom?: number }> = ({ pose, at: a = 0, x = 250, h: h0 = 700, flip, bottom = 1545 }) => {
  const h = pose === "happy" ? h0 * 1.12 : h0; // raised fists make this pose taller than his body
  const { t } = useT();
  const s = useSpr(a, { damping: 13, stiffness: 150 });
  const bob = Math.sin((t - a) * 2.4) * 5;
  const breathe = 1 + Math.sin((t - a) * 2.4 + 1) * 0.007;
  return (
    <div style={{ position: "absolute", left: x, top: bottom - h, height: h, transform: `translateX(-50%) translateY(${(1 - s) * 220 + bob}px) scale(${(0.85 + 0.15 * s) * breathe}) ${flip ? "scaleX(-1)" : ""}`, transformOrigin: "50% 100%", opacity: Math.min(1, s * 2) }}>
      <div style={{ position: "absolute", left: "8%", right: "8%", bottom: -12, height: 44, borderRadius: "50%", background: "radial-gradient(closest-side, rgba(0,0,0,0.65), transparent)" }} />
      <Img src={staticFile(`r25/m_${pose}.png`)} style={{ height: h, display: "block", filter: "drop-shadow(0 20px 40px rgba(0,0,0,0.45))" }} />
    </div>
  );
};
const NameTag: React.FC<{ at: number; x: number; y: number }> = ({ at, x, y }) => (
  <Arrive at={at} x={x} y={y} from="scale"><Pill bg={B.red} color="#fff" glow size={34}>MARWAN</Pill></Arrive>
);

/* ---------------- 3D sets behind the scenes (cross-faded, slow push-in) ---------------- */
type Set3D = { img: string; from: number; to: number; dim?: number; focus?: string; z?: [number, number] };
const Sets: React.FC<{ sets: Set3D[] }> = ({ sets }) => {
  const { t } = useT();
  return (
    <>
      {sets.map((s, i) => {
        const op = prog(t, s.from - 0.28, s.from + 0.28, EASE_IO) * (1 - prog(t, s.to - 0.28, s.to + 0.28, EASE_IO));
        if (op <= 0) return null;
        const z = interpolate(t, [s.from - 0.3, s.to + 0.3], s.z ?? [1.04, 1.16], clamp);
        return (
          <AbsoluteFill key={i} style={{ opacity: i === 0 && t < 1 ? 1 : op }}>
            <Img src={staticFile(`r25/${s.img}.jpg`)} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", transform: `scale(${z})`, transformOrigin: s.focus ?? "50% 55%" }} />
            <AbsoluteFill style={{ background: `rgba(12,20,37,${s.dim ?? 0.05})` }} />
            <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(12,20,37,0.92) 0%, rgba(12,20,37,0.6) 28%, rgba(12,20,37,0) 48%, rgba(12,20,37,0.1) 74%, rgba(12,20,37,0.9) 91%)" }} />
          </AbsoluteFill>
        );
      })}
    </>
  );
};

/* ---------------- small pieces ---------------- */
const Product: React.FC<{ k: "head" | "lamp" | "bottle" | "box"; s?: number }> = ({ k, s = 70 }) => (
  <svg width={s} height={s} viewBox="0 0 48 48" style={{ flexShrink: 0 }}>
    {k === "head" && <><path d="M9 28 V24 a15 15 0 0 1 30 0 V28" fill="none" stroke={B.ink} strokeWidth={4} /><rect x={5} y={25} width={9} height={15} rx={4} fill={B.red} /><rect x={34} y={25} width={9} height={15} rx={4} fill={B.red} /></>}
    {k === "lamp" && <><circle cx={24} cy={18} r={12} fill="#FFC861" /><circle cx={20} cy={14} r={4} fill="#FFE4AE" /><path d="M18 31 H30 L33 41 H15 Z" fill={B.ink} /></>}
    {k === "bottle" && <><rect x={19} y={4} width={10} height={7} rx={2} fill={B.ink} /><rect x={14} y={12} width={20} height={32} rx={6} fill="#1E8E5A" /><rect x={14} y={24} width={20} height={7} fill="#D7ECE3" /></>}
    {k === "box" && <><path d="M6 16 L24 8 L42 16 V36 L24 44 L6 36 Z" fill="#E2B07A" /><path d="M6 16 L24 24 L42 16 M24 24 V44" stroke="#B8844E" strokeWidth={2} fill="none" /></>}
  </svg>
);
const Bubble: React.FC<{ children: React.ReactNode; me?: boolean }> = ({ children, me }) => (
  <div style={{ background: me ? "#FFFC00" : "#fff", borderRadius: me ? "28px 28px 6px 28px" : "28px 28px 28px 6px", padding: "20px 30px", fontFamily: F, fontSize: 36, fontWeight: 620, color: B.ink, boxShadow: "0 20px 50px rgba(0,0,0,0.4)", whiteSpace: "nowrap" }}>{children}</div>
);
const YesNo: React.FC<{ v: string; ok?: boolean }> = ({ v, ok = true }) => <>{v} {ok ? <Check s={32} c={B.green} /> : <Cross s={32} />}</>;
const Tag: React.FC<{ at: number; x?: number; y: number; children: React.ReactNode; from?: "left" | "right" | "scale" | "bottom"; size?: number; icon?: React.ReactNode; red?: boolean }> = ({ at, x = 740, y, children, from = "right", size = 36, icon, red }) => (
  <Arrive at={at} x={x} y={y} from={from}><Pill size={size} icon={icon} bg={red ? B.red : B.white} color={red ? "#fff" : B.ink} glow={red}>{children}</Pill></Arrive>
);
const Stamp: React.FC<{ at: number; children: React.ReactNode; size?: number; color?: string; rot?: number; style?: React.CSSProperties }> = ({ at, children, size = 60, color = B.red, rot = -8, style }) => {
  const { t } = useT();
  const s = useSpr(at, { damping: 9, stiffness: 220 });
  if (t < at - 0.03) return null;
  return <div style={{ position: "absolute", left: "50%", top: "50%", transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${2.2 - 1.2 * s})`, opacity: Math.min(1, s * 1.5), border: `6px solid ${color}`, color, borderRadius: 18, padding: "8px 28px", fontFamily: F, fontSize: size, fontWeight: 750, letterSpacing: "0.03em", background: "rgba(255,255,255,0.94)", whiteSpace: "nowrap", ...style }}>{children}</div>;
};
const PersonalAccount: React.FC<{ w?: number; children?: React.ReactNode }> = ({ w: width = 600, children }) => (
  <Card style={{ width, padding: "24px 28px" }}>
    <div style={{ display: "flex", alignItems: "center", gap: 16 }}><BankIcon s={58} /><div style={{ fontSize: 36, fontWeight: 650, letterSpacing: "-0.02em" }}>Personal account</div></div>
    {children}
  </Card>
);
const BizCard: React.FC<{ w?: number }> = ({ w: width = 600 }) => (
  <div style={{ width, height: width * 0.6, borderRadius: 32, background: "linear-gradient(135deg, #1A2234, #0C1425 60%, #3A0A16)", border: "1.5px solid rgba(255,255,255,0.18)", boxShadow: "0 40px 90px rgba(0,0,0,0.5), 0 0 60px rgba(211,9,50,0.25)", padding: 36, fontFamily: F, color: "#fff" }}>
    <div style={{ display: "flex", justifyContent: "space-between" }}><Small color={B.mutedDark}>BUSINESS DEBIT</Small><HKFlag h={34} /></div>
    <div style={{ width: 76, height: 56, borderRadius: 10, background: "linear-gradient(135deg,#E9C77B,#B8913F)", marginTop: 26 }} />
    <div style={{ fontSize: 38, letterSpacing: "0.12em", marginTop: 22 }}>•••• 2027</div>
    <div style={{ fontSize: 24, fontWeight: 650, marginTop: 8, letterSpacing: "0.06em" }}>MARWAN SHOP LIMITED</div>
  </div>
);

/* ---------------- scenes ---------------- */
const Bill: React.FC<{ w?: number }> = ({ w: width = 190 }) => (
  <svg width={width} height={width * 0.5} viewBox="0 0 120 60" style={{ display: "block", filter: "drop-shadow(0 14px 22px rgba(0,0,0,0.4))" }}>
    <rect x={1} y={1} width={118} height={58} rx={6} fill="#CFE8D2" /><rect x={6} y={6} width={108} height={48} rx={4} fill="none" stroke="#2F8F57" strokeWidth={2.5} />
    <circle cx={60} cy={30} r={16} fill="#2F8F57" /><text x={60} y={38} textAnchor="middle" fontFamily={F} fontSize={23} fontWeight={750} fill="#fff">$</text>
    <circle cx={20} cy={30} r={5} fill="#2F8F57" /><circle cx={100} cy={30} r={5} fill="#2F8F57" />
  </svg>
);
/**
 * Hook. Everything is on screen from frame 0 (no entrance): Marwan riding the plane over Guangzhou,
 * with the parcels, the money and the tax-office letters around him. Only drifts, never empty.
 */
const SIntro: React.FC = () => {
  const { t } = useT();
  const drift = interpolate(t, [0, 2.8], [-26, 34], clamp);
  const bob = Math.sin(t * 2.6) * 12;
  const float = (x: number, y: number, rot: number, ph: number, child: React.ReactNode, k = 1) => (
    <div key={`${x}-${y}`} style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) translate(${-drift * k}px, ${Math.sin(t * 2.1 + ph) * 13}px) rotate(${rot + Math.sin(t * 1.7 + ph) * 4}deg)` }}>{child}</div>
  );
  return (
    <AbsoluteFill>
      <Top><KHead at={-1} size={124} words={["Marwan", "flies", "to", { w: "China", hl: true, node: <Flag h={82} /> }]} /></Top>
      {float(848, 800, 9, 0.4, (
        <div style={{ position: "relative", width: 350, height: 254, borderRadius: 20, border: "7px solid #fff", overflow: "hidden", boxShadow: "0 26px 60px rgba(0,0,0,0.5)" }}>
          <Img src={staticFile("r25/letters.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, background: B.red, color: "#fff", fontFamily: F, fontSize: 32, fontWeight: 720, textAlign: "center", padding: "5px 0 7px" }}>TAX LETTERS</div>
        </div>
      ), 0.5)}
      {float(150, 790, -16, 1.2, <Bill w={220} />, 0.7)}
      {float(96, 930, 12, 2.6, <Bill w={170} />, 0.5)}
      {float(262, 905, 24, 4, <Bill w={130} />, 0.3)}
      <div style={{ position: "absolute", left: 540, top: 690, width: 1010, transform: `translateX(-50%) translate(${drift}px, ${bob}px) rotate(${-3 + Math.sin(t * 1.9) * 1.4}deg)`, transformOrigin: "50% 60%" }}>
        <Img src={staticFile("r25/m_plane.png")} style={{ width: "100%", display: "block", filter: "drop-shadow(0 34px 44px rgba(0,0,0,0.42))" }} />
      </div>
      {float(130, 1445, -12, 0.9, <Product k="box" s={180} />, 1.4)}
      {float(318, 1500, 10, 3.3, <Product k="box" s={120} />, 1.1)}
      <div style={{ position: "absolute", left: 750, top: 1478, transform: `translate(-50%,-50%) scale(${1 + 0.09 * Math.exp(-Math.max(0, t - w(0, "Guangzhou.")) * 6) * (t >= w(0, "Guangzhou.") ? 1 : 0)})` }}>
        <Pill size={50} icon={<svg width={54} height={54} viewBox="0 0 24 24"><path d="M12 2 a7 7 0 0 1 7 7 c0 5 -7 13 -7 13 S5 14 5 9 a7 7 0 0 1 7 -7z" fill={B.red} /><circle cx={12} cy={9} r={2.6} fill="#fff" /></svg>}>Guangzhou</Pill>
      </div>
    </AbsoluteFill>
  );
};
const SGoal: React.FC = () => (
  <AbsoluteFill>
    <Top><Eyebrow at={L[1]}>HIS GOAL</Eyebrow><Gap /><KHead at={L[1]} size={116} words={["Get", "into", { w: "e-commerce", hl: true }]} /></Top>
    <Marwan pose="walk" at={L[1] - 0.1} x={540} h={800} />
    <NameTag at={L[1] + 0.35} x={810} y={870} />
  </AbsoluteFill>
);
const SMarket: React.FC = () => {
  const prod = (a: number, y: number, k: "head" | "lamp" | "bottle", txt: string) => (
    <Arrive at={a} x={760} y={y} from="right">
      <Card style={{ width: 500, padding: "16px 24px", display: "flex", alignItems: "center", gap: 20 }}><Product k={k} s={66} /><div style={{ fontSize: 34, fontWeight: 650, letterSpacing: "-0.02em" }}>{txt}</div></Card>
    </Arrive>
  );
  return (
    <AbsoluteFill>
      <Top><KHead at={L[2]} size={108} words={["Be", "there.", "Find", { w: "winning", hl: true }, { w: "products.", hl: true }]} /></Top>
      {prod(w(2, "see"), 760, "lamp", "Night lamp")}
      {prod(w(2, "everything,"), 890, "bottle", "Steel bottle")}
      {prod(w(2, "find"), 1020, "head", "Headphones")}
      <Tag at={w(2, "winning")} y={1165} red from="scale" size={40}>Winning product?</Tag>
      <Marwan pose="phone" at={L[2]} x={270} h={780} />
    </AbsoluteFill>
  );
};
const SShip: React.FC = () => {
  const { t } = useT();
  const s = w(2, "ship");
  return (
    <AbsoluteFill>
      <Top><KHead at={s - 0.1} size={112} words={["Shipped", "straight", "from", { w: "China", hl: true, node: <Flag h={74} /> }]} /></Top>
      {[0, 1, 2, 3].map((i) => {
        const p = interpolate(t, [s - 0.1 + i * 0.22, s + 1.3 + i * 0.22], [0, 1], clamp);
        return <div key={i} style={{ position: "absolute", left: 120 + p * 900, top: 1240 - Math.sin(p * Math.PI * 0.75) * 460, transform: `rotate(${p * 60 - 20}deg) scale(${1.2 - p * 0.5})`, opacity: p > 0 ? 1 - prog(p, 0.9, 1) : 0 }}><Product k="box" s={170} /></div>;
      })}
    </AbsoluteFill>
  );
};
const SStart: React.FC = () => (
  <AbsoluteFill>
    <Top><KHead at={L[3]} size={116} words={["He's", "already", { w: "started.", hl: true }]} /></Top>
    <Tag at={aa("few", L[3])} y={660} size={38} icon={<Product k="head" s={46} />}>A few products</Tag>
    <Tag at={w(3, "small")} y={775} size={38} icon={<Product k="box" s={46} />}>Small shipments</Tag>
    <Arrive at={w(3, "sells")} x={730} y={920} from="left"><Bubble>Still available?</Bubble></Arrive>
    <Arrive at={w(3, "sells") + 0.4} x={800} y={1030} from="right"><Bubble me>I'll take it!</Bubble></Arrive>
    <Tag at={w(3, "Snapchat.")} y={1160} from="scale" size={38} icon={<Check s={38} c={B.green} />}>Sold on Snapchat</Tag>
    <Marwan pose="phone" at={L[3]} x={260} h={780} />
  </AbsoluteFill>
);
const SProblem: React.FC = () => (
  <AbsoluteFill>
    <Top><Eyebrow at={L[4]} color={B.blush}>THE PROBLEM</Eyebrow><Gap /><KHead at={w(4, "The")} size={100} words={["Payments", "land", "in", "his", { w: "personal", hl: true }, { w: "account", hl: true }]} /></Top>
    <Arrive at={w(4, "payments") - 0.1} x={720} y={840} from="right">
      <PersonalAccount w={600}>
        <Row at={w(4, "payments") + 0.1} l="Transfer · Sofia B." r="+ €45" rc={B.green} />
        <Row at={w(4, "land")} l="Transfer · Leo K." r="+ €60" rc={B.green} />
        <Row at={w(4, "personal")} l="Transfer · Ines M." r="+ €45" rc={B.green} last />
      </PersonalAccount>
    </Arrive>
    <Marwan pose="base" at={L[4]} x={210} h={720} />
  </AbsoluteFill>
);
const SBank: React.FC = () => (
  <AbsoluteFill>
    <Top><KHead at={L[5]} size={112} words={["His", "bank", "is", "asking", "for", { w: "proof.", hl: true }]} /></Top>
    <Arrive at={w(5, "bank")} y={690} from="top"><Notif icon={<BankIcon s={74} />} label="YOUR BANK · NOW" text="Please explain these payments and send proof." /></Arrive>
    <Tag at={w(5, "proof.")} y={1010} from="scale" red size={42} icon={<Alert s={48} />}>Proof needed</Tag>
    <Marwan pose="worried" at={L[5]} x={290} h={640} />
  </AbsoluteFill>
);
/** hanging sign, as in the reference */
const Sign: React.FC<{ at: number; name?: string; nameAt?: number; y?: number }> = ({ at, name, nameAt = 0, y = 690 }) => {
  const { t } = useT();
  const s = useSpr(at, { damping: 11, stiffness: 120 });
  const n = name ? Math.round(interpolate(t, [nameAt, nameAt + 0.7], [0, name.length], clamp)) : 0;
  return (
    <div style={{ position: "absolute", left: 540, top: y, transform: `translateX(-50%) translateY(${(1 - s) * -500}px) rotate(${Math.sin((t - at) * 2) * 1.2}deg)`, transformOrigin: "50% -300px", opacity: Math.min(1, s * 2) }}>
      <Card style={{ width: 760, padding: "30px 40px", textAlign: "center" }}>
        <Small>HIS COMPANY</Small>
        <div style={{ fontSize: 50, fontWeight: 680, letterSpacing: "-0.02em", minHeight: 68, marginTop: 8, color: n ? B.ink : "#AEB9CD" }}>{n ? name!.slice(0, n) : "_ _ _ _ _ _ _ _ _"}</div>
      </Card>
    </div>
  );
};
const SNeed: React.FC = () => (
  <AbsoluteFill>
    <Top><KHead at={L[6]} size={116} words={["He", "needs", "a", { w: "company.", hl: true }]} /></Top>
    <Sign at={w(6, "he")} />
    <Marwan pose="base" at={L[6]} x={540} h={640} />
  </AbsoluteFill>
);
const SSole: React.FC = () => {
  const sale = (a: number) => (
    <Row at={a} l={<><Check s={30} c={B.green} /> Sale</>} r="− Social charges" rc={B.red} />
  );
  return (
    <AbsoluteFill>
      <Top><KHead at={L[7]} size={116} words={["Sole", "trader?", { w: "No", hl: true }, { w: "thanks.", hl: true }]} /></Top>
      <Arrive at={w(7, "registering")} x={715} y={680} from="right">
        <Card style={{ width: 620, padding: "26px 34px", position: "relative" }}>
          <Small>SOLE TRADER · BACK HOME</Small>
          <Row at={w(7, "sole")} l="Company" r={<YesNo v="None" ok={false} />} rc={B.red} />{sale(L[8])}{sale(w(8, "every"))}
          <Row at={w(8, "own")} l="In the name of" r="Marwan himself" last />
          <Stamp at={w(7, "want")} size={62} style={{ top: -8, left: "72%" }} rot={7}>NO</Stamp>
        </Card>
      </Arrive>
      <Marwan pose="worried" at={L[7]} x={220} h={680} />
    </AbsoluteFill>
  );
};
const SSetup: React.FC = () => (
  <AbsoluteFill>
    <Top><Eyebrow at={L[9]}>WITH LUMINOS</Eyebrow><Gap /><KHead at={L[9]} size={108} words={["He", "sets", "up", "a", { w: "Hong", hl: true }, { w: "Kong", hl: true, node: <HKFlag h={70} /> }, "company"]} /></Top>
    <Arrive at={w(9, "Hong") - 0.1} x={715} y={800} rot={6}>
      <Card style={{ width: 600, padding: "32px 36px", position: "relative" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}><Small>CERTIFICATE OF INCORPORATION</Small><HKFlag h={30} /></div>
        <div style={{ fontSize: 46, fontWeight: 660, letterSpacing: "-0.02em", marginTop: 16, lineHeight: 1.1 }}>MARWAN SHOP<br />LIMITED</div>
        <div style={{ marginTop: 16, height: 10, width: "80%", background: B.soft, borderRadius: 5 }} />
        <div style={{ marginTop: 10, height: 10, width: "55%", background: B.soft, borderRadius: 5 }} />
        <Small style={{ marginTop: 18 }}>SAMPLE</Small>
        <Stamp at={w(10, "real")} size={34} color={B.green} rot={-9} style={{ top: "80%", left: "70%" }}>REAL COMPANY</Stamp>
      </Card>
    </Arrive>
    <Tag at={w(10, "remotely.") - 0.2} y={1210} from="scale" red size={44} icon={<Check s={40} c="#fff" />}>100% remote</Tag>
    <Marwan pose="happy" at={L[9]} x={230} h={720} />
  </AbsoluteFill>
);
const Bag: React.FC = () => <div style={{ width: 56, height: 56, borderRadius: 14, background: "#5E8E3E", display: "grid", placeItems: "center", flexShrink: 0 }}><svg width={34} height={34} viewBox="0 0 24 24"><path d="M5 8 H19 L18 21 H6 Z" fill="#fff" /><path d="M9 8 V6 a3 3 0 0 1 6 0 V8" fill="none" stroke="#fff" strokeWidth={2} /></svg></div>;
const SShop: React.FC = () => {
  const item = (a: number, k: "head" | "lamp" | "bottle") => {
    const s = useSpr(a);
    return <div style={{ background: B.soft, borderRadius: 18, height: 150, display: "grid", placeItems: "center", transform: `scale(${s})` }}><Product k={k} s={96} /></div>;
  };
  const order = (a: number, y: number) => (
    <Arrive at={a} x={760} y={y} from="right"><Card style={{ width: 480, padding: "16px 22px", display: "flex", alignItems: "center", gap: 18 }}><Bag /><div style={{ fontSize: 36, fontWeight: 650, flex: 1 }}>New order</div><Check s={38} c={B.green} /></Card></Arrive>
  );
  return (
    <AbsoluteFill>
      <Top><KHead at={L[11]} size={108} words={["His", { w: "Shopify", hl: true }, { w: "store,", hl: true }, "in", "his", "company's", "name"]} /></Top>
      <Arrive at={w(11, "Shopify") - 0.1} x={715} y={740}>
        <Card style={{ width: 610, padding: "24px 28px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 20 }}><Bag /><div style={{ fontSize: 40, fontWeight: 700, letterSpacing: "-0.02em" }}>MARWAN SHOP</div></div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 14 }}>{item(w(11, "Shopify") + 0.1, "lamp")}{item(w(11, "store."), "head")}{item(w(11, "store.") + 0.15, "bottle")}</div>
        </Card>
      </Arrive>
      {order(w(11, "customers"), 1050)}
      {order(w(11, "order"), 1160)}
      {order(w(11, "there."), 1270)}
      <Marwan pose="present" at={L[11]} x={220} h={700} />
    </AbsoluteFill>
  );
};
const SNoPerso: React.FC = () => (
  <AbsoluteFill>
    <Top><KHead at={L[12]} size={112} words={["No", "more", { w: "personal", hl: true }, { w: "account.", hl: true }]} /></Top>
    <Arrive at={L[12]} x={715} y={720} from="right">
      <div style={{ position: "relative" }}><PersonalAccount w={600}><Row at={L[12]} l="Transfer · Sofia B." r="+ €45" /><Row at={L[12]} l="Please send proof" r={<Alert s={40} />} last /></PersonalAccount><Stamp at={w(12, "personal") - 0.1} size={86}>OVER</Stamp></div>
    </Arrive>
    <Marwan pose="happy" at={L[12]} x={230} h={720} />
  </AbsoluteFill>
);
const SBiz: React.FC = () => (
  <AbsoluteFill>
    <Top><KHead at={L[13]} size={116} words={["A", { w: "business", hl: true }, { w: "account", hl: true }]} /></Top>
    <Arrive at={w(13, "business") - 0.15} x={715} y={640} from="right">
      <Card style={{ width: 620, padding: "28px 34px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}><BankIcon s={60} bg={B.red} /><div style={{ fontSize: 38, fontWeight: 680, letterSpacing: "-0.02em", flex: 1 }}>Business account</div><HKFlag h={36} /></div>
        <div style={{ background: B.ink, borderRadius: 20, padding: "22px 26px", color: "#fff", marginTop: 24 }}><Small color={B.mutedDark}>ACCOUNT HOLDER</Small><div style={{ fontSize: 38, fontWeight: 650, marginTop: 6 }}>MARWAN SHOP LIMITED</div></div>
        <Row at={w(13, "company's")} l="Shopify payout" r={<YesNo v="Received" />} />
        <Row at={w(13, "name.")} l="Client transfer" r={<YesNo v="Received" />} last />
      </Card>
    </Arrive>
    <Marwan pose="present" at={L[13]} x={220} h={700} />
  </AbsoluteFill>
);
const SFree: React.FC = () => (
  <AbsoluteFill>
    <Top><KHead at={L[14]} size={116} words={[{ w: "Hong", hl: true }, { w: "Kong", hl: true, node: <HKFlag h={74} /> }, "is", "a", "free", "port"]} /></Top>
    <Arrive at={w(14, "No") - 0.1} x={710} y={740} from="right">
      <Card style={{ width: 620, padding: "18px 36px" }}>
        <Row at={w(14, "VAT,")} l="VAT" r={<YesNo v="None" />} size={38} />
        <Row at={w(14, "currency")} l="Currency controls" r={<YesNo v="None" />} size={38} />
        <Row at={w(14, "moves")} l="Money moves" r={<YesNo v="Freely" />} size={38} last />
      </Card>
    </Arrive>
    <Marwan pose="happy" at={L[14]} x={230} h={720} />
  </AbsoluteFill>
);
const SFatca: React.FC = () => (
  <AbsoluteFill>
    <Top><KHead at={L[15]} size={120} words={["What", "about", { w: "FATCA?", hl: true, node: <USFlag h={62} /> }]} /></Top>
    <Arrive at={w(15, "what") - 0.2} x={700} y={650} from="right">
      <Card style={{ width: 640, padding: "24px 30px", display: "flex", gap: 20, alignItems: "center" }}>
        <div style={{ width: 70, height: 70, borderRadius: 35, background: "linear-gradient(135deg,#FF4D6D,#B7B0E7)", flexShrink: 0 }} /><div><Small>COMMENT</Small><div style={{ fontSize: 44, fontWeight: 650, letterSpacing: "-0.02em" }}>And FATCA?</div></div>
      </Card>
    </Arrive>
    <Arrive at={L[16]} x={700} y={825} from="right">
      <Card style={{ width: 640, overflow: "hidden" }}>
        <div style={{ background: "#1B2A57", color: "#fff", padding: "22px 34px", display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 52, fontWeight: 720 }}>FATCA <USFlag h={44} /></div>
        <div style={{ padding: "26px 34px 32px", fontSize: 40, fontWeight: 600, lineHeight: 1.25, letterSpacing: "-0.02em" }}>An American law, made for <span style={{ color: B.red }}>Americans</span> with accounts abroad</div>
      </Card>
    </Arrive>
    <Marwan pose="base" at={L[15]} x={200} h={700} />
  </AbsoluteFill>
);
const SNotUS: React.FC = () => (
  <AbsoluteFill>
    <Top><KHead at={L[17]} size={120} words={["Marwan", "is", { w: "not", hl: true }, { w: "American.", hl: true }]} /></Top>
    <Tag at={w(17, "American.") - 0.1} y={740} from="scale" size={46} icon={<Check s={46} c={B.green} />}>Not American</Tag>
    <Arrive at={w(17, "account")} x={715} y={900} from="right">
      <Card style={{ width: 620, padding: "28px 34px" }}>
        <div style={{ display: "flex", justifyContent: "space-between" }}><Small>BUSINESS ACCOUNT · HOLDER</Small><HKFlag h={32} /></div>
        <div style={{ fontSize: 44, fontWeight: 670, letterSpacing: "-0.02em", marginTop: 14 }}>MARWAN SHOP LIMITED</div>
      </Card>
    </Arrive>
    <Marwan pose="present" at={L[17]} x={220} h={700} />
  </AbsoluteFill>
);
const SCard: React.FC = () => (
  <AbsoluteFill>
    <Top><KHead at={L[18]} size={112} words={["His", "business", "card", "+", { w: "Alipay", hl: true }]} /></Top>
    <Arrive at={w(18, "business") - 0.2} x={700} y={640} rot={-8}><BizCard w={600} /></Arrive>
    <Tag at={w(19, "Alipay,") - 0.1} y={1050} from="scale" size={38} icon={<div style={{ width: 48, height: 48, borderRadius: 12, background: "#1677FF", color: "#fff", display: "grid", placeItems: "center", fontWeight: 800, fontSize: 30 }}>支</div>}>Alipay linked</Tag>
    <Tag at={w(19, "all")} y={1165} size={34} icon={<Flag h={32} />}>Suppliers · <span style={{ color: B.green }}>Paid ✓</span></Tag>
    <Tag at={w(19, "costs.")} y={1270} size={34} icon={<Product k="box" s={40} />}>Shipping · <span style={{ color: B.green }}>Paid ✓</span></Tag>
    <Marwan pose="phone" at={L[18]} x={220} h={700} />
  </AbsoluteFill>
);
const SCond: React.FC = () => (
  <AbsoluteFill>
    <Top><KHead at={L[20]} size={112} words={["Business", "run", { w: "outside", hl: true }, { w: "Hong", hl: true }, { w: "Kong", hl: true, node: <HKFlag h={70} /> }]} /></Top>
    <Arrive at={w(20, "doesn't")} x={710} y={740} from="right">
      <Card style={{ width: 620, padding: "18px 36px" }}>
        <Row at={w(20, "live")} l="Lives in Hong Kong" r={<YesNo v="No" />} size={36} />
        <Row at={w(20, "office")} l="Office there" r={<YesNo v="None" />} size={36} />
        <Row at={w(20, "staff")} l="Staff there" r={<YesNo v="None" />} size={36} last />
      </Card>
    </Arrive>
    <Marwan pose="present" at={L[20]} x={220} h={700} />
  </AbsoluteFill>
);
const SZero: React.FC = () => <SceneZero at={L[21]} zeroAt={w(21, "zero")} noteAt={w(21, "zero") + 0.4} title={["Profits", "can", "be", "taxed", "at", { w: "0%", hl: true }]} />;
/** everything he got, orbiting around him */
const SYou: React.FC = () => {
  const { t } = useT();
  const it = [
    <div style={{ fontFamily: F, fontSize: 130, fontWeight: 650, letterSpacing: "-0.06em" }}>{hlSpan("0%")}</div>,
    <Pill size={34} icon={<div style={{ width: 54, height: 36, borderRadius: 7, background: "linear-gradient(135deg,#0C1425,#AA0E2B)" }} />}>Business card</Pill>,
    <Pill size={34} icon={<Bag />}>Shopify</Pill>,
    <Pill size={34} icon={<BankIcon s={50} bg={B.red} />}>Account</Pill>,
    <Pill size={34} icon={<HKFlag h={36} />}>Company</Pill>,
  ];
  return (
    <AbsoluteFill>
      <Top><KHead at={L[22]} size={116} words={["Want", "your", "own", { w: "Hong", hl: true }, { w: "Kong", hl: true, node: <HKFlag h={74} /> }, { w: "company?", hl: true }]} /></Top>
      {[false, true].map((front) => (
        <React.Fragment key={String(front)}>
          {it.map((n, i) => {
            const a = (t - L[22]) * 1.1 + (i / it.length) * Math.PI * 2;
            const z = Math.sin(a);
            if (z > 0 !== front) return null;
            const s = prog(t, L[22] + i * 0.1, L[22] + 0.5 + i * 0.1) * (0.82 + z * 0.2);
            return <div key={i} style={{ position: "absolute", left: 540 + Math.cos(a) * 350, top: 1110 + z * 110, transform: `translate(-50%,-50%) scale(${s})`, opacity: 0.75 + z * 0.25 }}>{n}</div>;
          })}
          {!front && <Marwan pose="happy" at={L[22]} x={540} h={760} />}
        </React.Fragment>
      ))}
    </AbsoluteFill>
  );
};
const SCare: React.FC = () => (
  <AbsoluteFill>
    <Top><Eyebrow at={L[23]} color={B.blush}>BE CAREFUL</Eyebrow><Gap /><KHead at={w(23, "careful.") + 0.2} size={112} words={["Watch", "out", "for", { w: "so-called", hl: true }, { w: "agencies", hl: true }]} /></Top>
    <Arrive at={w(23, "agencies") - 0.2} x={710} y={850} from="right">
      <Card style={{ width: 620, padding: "24px 36px" }}>
        <Small>A SO-CALLED AGENCY</Small>
        <Row at={w(23, "set")} l="Company set up" r={<Check s={38} c={B.green} />} size={38} />
        <Row at={w(23, "never")} l="Profits tax return" r={<YesNo v="Never filed" ok={false} />} rc={B.red} size={34} />
        <Row at={w(23, "yearly")} l="Annual return" r={<YesNo v="Never filed" ok={false} />} rc={B.red} size={34} last />
      </Card>
    </Arrive>
    <Marwan pose="worried" at={L[23]} x={210} h={690} />
  </AbsoluteFill>
);
const SLetters: React.FC = () => {
  const { t } = useT();
  const s = useSpr(L[24] - 0.1, { damping: 14, stiffness: 120 });
  const z = interpolate(t, [L[24], L[26]], [1.0, 1.16], clamp);
  return (
    <AbsoluteFill>
      <Top><KHead at={L[24]} size={104} words={[{ w: "Real", hl: true }, { w: "letters", hl: true }, "from", "the", "Hong", { w: "Kong", node: <HKFlag h={64} /> }, "tax", "office"]} /></Top>
      <div style={{ position: "absolute", left: 40, top: 720, width: 1000, height: 726, borderRadius: 34, overflow: "hidden", border: "8px solid #fff", boxShadow: "0 40px 100px rgba(0,0,0,0.6)", transform: `scale(${0.7 + 0.3 * s}) rotate(${(1 - s) * -10 - 1.2}deg)`, opacity: Math.min(1, s * 2) }}>
        <Img src={staticFile("r25/letters.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${z})`, transformOrigin: "62% 45%" }} />
        <Stamp at={w(24, "never")} size={80} style={{ top: "36%" }}>NEVER FILED</Stamp>
        <div style={{ position: "absolute", right: 20, top: 16, fontFamily: F, fontSize: 22, fontWeight: 600, color: "#fff", background: "rgba(12,20,37,0.72)", borderRadius: 999, padding: "8px 18px" }}>Names and file numbers blurred</div>
      </div>
      <Arrive at={L[25]} x={300} y={1290} from="left">
        <Card style={{ width: 460, padding: "22px 28px" }}><Small color={B.red}>TO SETTLE EACH ONE</Small><div style={{ fontSize: 66, fontWeight: 700, letterSpacing: "-0.04em", color: B.red }}>HK$1,200</div></Card>
      </Arrive>
      <Arrive at={w(25, "court,") - 0.1} x={780} y={1290} from="right">
        <Card style={{ width: 480, padding: "22px 28px" }}><Small color={B.red}>IN COURT, UP TO</Small><div style={{ fontSize: 66, fontWeight: 700, letterSpacing: "-0.04em", color: B.red }}>HK$10,000</div><div style={{ fontSize: 32, fontWeight: 650, opacity: prog(t, w(25, "three"), w(25, "three") + 0.3) }}>+ 3× the tax</div></Card>
      </Arrive>
    </AbsoluteFill>
  );
};
const SUs: React.FC = () => {
  const { t } = useT();
  const f = useSpr(w(27, "file") - 0.1, { damping: 13, stiffness: 150 });
  return (
    <AbsoluteFill>
      <Top><Eyebrow at={L[26]}>WITH LUMINOS</Eyebrow><Gap /><KHead at={L[26]} size={116} words={["Set", "up", { w: "by", hl: true }, { w: "the", hl: true }, { w: "book.", hl: true }]} /></Top>
      <Arrive at={w(26, "company") - 0.2} x={710} y={750} from="right">
        <Card style={{ width: 620, padding: "18px 36px" }}>
          <Row at={w(26, "set")} l="Company set up" r={<Check s={38} c={B.green} />} size={38} />
          <Row at={w(26, "guide")} l="Guided at every step" r={<Check s={38} c={B.green} />} size={38} />
          <Row at={L[27]} l="Annual return" r={<YesNo v="Filed" />} rc={B.green} size={38} />
          <Row at={w(27, "ones")} l="Profits tax return" r={<YesNo v="Filed" />} rc={B.green} size={38} last />
        </Card>
      </Arrive>
      {t > w(27, "file") - 0.2 && <div style={{ position: "absolute", left: 710, top: 1220, transform: `translateX(-50%) scale(${f})` }}><Pill bg={B.red} color="#fff" glow size={44} icon={<Check s={40} c="#fff" />}>Filed by Luminos</Pill></div>}
      <Marwan pose="happy" at={L[26]} x={220} h={710} />
    </AbsoluteFill>
  );
};
const SEnd: React.FC = () => <SceneCTA at={L[28] - 0.1} urlAt={w(28, "luminoscorp.com.") - 0.2} waAt={w(29, "WhatsApp.") - 0.3} line={<>Set up your<br />{hlSpan("Hong Kong company")}</>} />;

/* ---------------- edit list ---------------- */
const E: [number, React.FC, string | null, number?][] = [
  [0, SIntro, "gz"], [L[1], SGoal, "gz"], [L[2], SMarket, "market"], [w(2, "ship") - 0.05, SShip, "gz"],
  [L[3], SStart, "room"], [L[4], SProblem, "room", 0.16], [L[5], SBank, "room", 0.24], [L[6], SNeed, "room", 0.16], [L[7], SSole, "room", 0.24],
  [L[9], SSetup, "hk", 0], [L[11], SShop, "hk", 0.12], [L[12], SNoPerso, "hk", 0.12], [L[13], SBiz, "hk", 0.12], [L[14], SFree, "hk", 0],
  [L[15], SFatca, null], [L[17], SNotUS, null], [L[18], SCard, "market", 0.2],
  [L[20], SCond, "hk", 0.12], [L[21], SZero, "hk", 0.72], [L[22], SYou, "hk", 0],
  [L[23], SCare, null], [L[24], SLetters, null], [L[26], SUs, "hk", 0.12], [L[28], SEnd, "hk", 0.3],
];
const cuts = E.map(([s], i) => (i ? s - 0.08 : 0));
const bounds = [...cuts, R25_S];
// consecutive scenes on the same set with the same dim share one continuous push-in
const SETS: Set3D[] = [];
E.forEach(([, , img, dim = 0.05], i) => {
  if (!img) return;
  const last = SETS[SETS.length - 1];
  if (last && last.img === img && last.dim === dim && last.to === bounds[i]) last.to = bounds[i + 1];
  else SETS.push({ img, dim, from: bounds[i], to: bounds[i + 1], focus: img === "hk" ? "50% 60%" : undefined, z: SETS.length % 2 ? [1.16, 1.05] : [1.04, 1.15] });
});
const DANGER: [number, number][] = [[L[23], L[26]]];
const POPS = [w(0, "Guangzhou."), w(2, "see"), w(2, "everything,"), w(2, "find"), aa("few", L[3]), w(3, "small"), w(3, "sells"), w(3, "sells") + 0.4, w(4, "payments"), w(4, "land"), w(4, "personal"), w(8, "every"), w(8, "own"), w(11, "customers"), w(11, "order"), w(11, "there."), w(13, "company's"), w(14, "VAT,"), w(14, "currency"), w(14, "moves"), w(15, "what"), w(17, "account"), w(19, "Alipay,"), w(19, "all"), w(19, "costs."), w(20, "live"), w(20, "office"), w(20, "staff"), w(23, "set"), w(26, "guide"), L[27]];
const BOOMS = [w(2, "winning"), w(5, "bank"), w(7, "want"), w(10, "real"), w(12, "personal"), w(21, "zero"), w(24, "never"), L[25], w(25, "court,"), w(27, "file")];

const Captions: React.FC<{ chunks: Chunk[] }> = ({ chunks }) => {
  const { t } = useT();
  if (t > cuts[cuts.length - 1] - 0.1) return null;
  const c = chunks.find((x) => t >= x.s && t < x.e);
  if (!c) return null;
  const p = interpolate(t, [c.s, c.s + 0.16], [0, 1], clamp);
  return (
    <div style={{ position: "absolute", left: 50, right: 50, top: 1570, display: "flex", justifyContent: "center", flexWrap: "wrap", gap: 16, fontFamily: F, opacity: p, transform: `translateY(${(1 - p) * 16}px)` }}>
      {c.words.map((x, i) => {
        const on = t >= x.s - 0.03 && t < x.e + 0.06;
        return (
          <span key={i} style={{ position: "relative", fontSize: 62, fontWeight: 680, letterSpacing: "-0.02em", color: on ? B.white : "rgba(255,255,255,0.72)", textShadow: "0 2px 6px rgba(0,0,0,0.7), 0 4px 24px rgba(0,0,0,0.8)" }}>
            {x.w}
            <span style={{ position: "absolute", left: 0, right: 0, bottom: -6, height: 6, borderRadius: 3, background: B.red, transformOrigin: "left", transform: `scaleX(${on ? 1 : 0})` }} />
          </span>
        );
      })}
    </div>
  );
};

export const R25: React.FC = () => {
  const { t } = useT();
  let danger = 0;
  for (const [a, b] of DANGER) danger = Math.max(danger, interpolate(t, [a - 0.3, a + 0.3, b - 0.3, b + 0.2], [0, 1, 1, 0], clamp));
  let sx = 0, sy = 0;
  for (const a of BOOMS) {
    const d = t - a;
    if (d >= 0 && d < 0.5) { const k = 9 * Math.exp(-d * 9); sx += k * Math.sin(d * 90); sy += k * Math.cos(d * 70); }
  }
  return (
    <AbsoluteFill>
      <Stage danger={danger} />
      <Sets sets={SETS} />
      <AbsoluteFill style={{ transform: `translate(${sx}px, ${sy}px)` }}>
        {E.map(([, C], i) => <Scene key={i} from={bounds[i]} to={bounds[i + 1]} first={i === 0} last={i === E.length - 1}><C /></Scene>)}
      </AbsoluteFill>
      <Logo />
      <Captions chunks={T.chunks} />
      <AbsoluteFill style={{ background: "#000", opacity: interpolate(t, [R25_S - 0.4, R25_S], [0, 1], clamp) }} />
      <Audio src={staticFile("r25/vo.wav")} />
      <Music dur={R25_S} vol={0.13} src="r25/music.wav" voEnd={T.voEnd} />
      {cuts.slice(1).map((a) => <Sfx key={a} at={a - 0.2} src="sfx/whoosh.wav" vol={0.3} />)}
      {POPS.map((a, i) => <Sfx key={`p${i}`} at={a} src="sfx/pop.wav" vol={0.26} />)}
      {BOOMS.map((a, i) => <Sfx key={`b${i}`} at={a} src="sfx/boom.wav" vol={0.5} />)}
    </AbsoluteFill>
  );
};
