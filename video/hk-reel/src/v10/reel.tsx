import React from "react";
import { AbsoluteFill, Img, interpolate, staticFile } from "remotion";
import { B, Card, Check, clamp, Cross, Eyebrow, F, Flag, HKFlag, KHead, prog, Small, useSpr, useT } from "../v4/brand";
import { Alert, Arrive, BankIcon, Gap, hlSpan, makeTiming, Pill, ReelDef, ReelShell, Row, SceneCTA, SceneStatement, SceneZero, Top } from "../v5/lib";
import { WORDS10 } from "./words";

/* Mehdi's story (adapted from a reference LLC reel): sourcing agent in Guangzhou, frozen personal account, Hong Kong company. */
const T = makeTiming(WORDS10);
const { at, aa } = T;
export const R10_S = Math.ceil((T.voEnd + 2.6) * 10) / 10;

const C = {
  job: at("His"),
  send: aa("His", 6.5),
  problem: at("problem?") - 0.4,
  bank: aa("And", 16),
  proof: at("Proof?"),
  need: at("What"),
  setup: aa("So", 28),
  now: at("Now"),
  card: aa("And", 43.5),
  plus: at("Plus,"),
  since: at("since") - 0.25,
  zero: at("taxed") - 0.6,
  paper: at("paperwork") - 0.25,
  cta: at("Working"),
};

/* ---------------- character ---------------- */
type Pose = "wave" | "point" | "worried" | "happy";
const Mehdi: React.FC<{ pose: Pose; at?: number; x?: number; h?: number; flip?: boolean }> = ({ pose, at: a = 0, x = 260, h = 640, flip }) => {
  const { t } = useT();
  const s = useSpr(a, { damping: 13, stiffness: 150 });
  const bob = Math.sin((t - a) * 2.4) * 6;
  const breathe = 1 + Math.sin((t - a) * 2.4 + 1) * 0.008;
  return (
    <div style={{ position: "absolute", left: x, top: 1540 - h, height: h, transform: `translateX(-50%) translateY(${(1 - s) * 220 + bob}px) scale(${(0.85 + 0.15 * s) * breathe}) ${flip ? "scaleX(-1)" : ""}`, transformOrigin: "50% 100%", opacity: Math.min(1, s * 2) }}>
      <div style={{ position: "absolute", left: "12%", right: "12%", bottom: -10, height: 40, borderRadius: "50%", background: "radial-gradient(closest-side, rgba(0,0,0,0.55), transparent)" }} />
      <Img src={staticFile(`r10/mehdi_${pose}.png`)} style={{ height: h, display: "block", filter: "drop-shadow(0 20px 40px rgba(0,0,0,0.45))" }} />
    </div>
  );
};

const NameTag: React.FC<{ at: number; x?: number; y?: number }> = ({ at: a, x = 260, y = 860 }) => (
  <Arrive at={a} x={x} y={y} from="scale"><Pill bg={B.red} color="#fff" glow size={34}>MEHDI</Pill></Arrive>
);

const FRFlag: React.FC<{ h?: number }> = ({ h = 40 }) => (
  <svg height={h} viewBox="0 0 30 20" style={{ display: "block", borderRadius: h * 0.1, boxShadow: "0 6px 18px rgba(0,0,0,0.35)" }}>
    <rect width={10} height={20} fill="#0055A4" /><rect x={10} width={10} height={20} fill="#fff" /><rect x={20} width={10} height={20} fill="#EF4135" />
  </svg>
);

const Factory: React.FC<{ s?: number; c?: string }> = ({ s = 60, c = B.ink }) => (
  <svg width={s} height={s} viewBox="0 0 48 48"><path d="M4 44 V22 L14 28 V22 L24 28 V22 L34 28 V8 H42 V44 Z" fill={c} /><rect x={10} y={34} width={6} height={6} fill="#fff" /><rect x={22} y={34} width={6} height={6} fill="#fff" /><rect x={34} y={34} width={4} height={6} fill="#fff" /></svg>
);

const ProductIcon: React.FC<{ k: "bag" | "watch" | "box"; s?: number }> = ({ k, s = 64 }) => (
  <svg width={s} height={s} viewBox="0 0 48 48">
    {k === "bag" && <><path d="M10 18 H38 L35 42 H13 Z" fill={B.red} /><path d="M17 18 V14 a7 7 0 0 1 14 0 V18" fill="none" stroke={B.ink} strokeWidth={3} /></>}
    {k === "watch" && <><rect x={18} y={4} width={12} height={40} rx={4} fill={B.ink} /><circle cx={24} cy={24} r={11} fill="#fff" stroke={B.ink} strokeWidth={3} /><path d="M24 17 V24 L29 27" stroke={B.red} strokeWidth={2.5} fill="none" strokeLinecap="round" /></>}
    {k === "box" && <><path d="M6 16 L24 8 L42 16 V36 L24 44 L6 36 Z" fill="#E2B07A" /><path d="M6 16 L24 24 L42 16 M24 24 V44" stroke="#B8844E" strokeWidth={2} fill="none" /></>}
  </svg>
);

/* 1. Mehdi lives in China, Guangzhou */
const SIntro: React.FC = () => (
  <AbsoluteFill>
    <Top>
      <Eyebrow at={0}>MEET MEHDI</Eyebrow>
      <Gap />
      <KHead at={-1} size={112} words={["Mehdi", "lives", "in", { w: "China", hl: true, node: <Flag h={74} /> }]} />
    </Top>
    <Arrive at={at("Guangzhou.") - 0.1} x={720} y={900} from="right">
      <Card style={{ padding: "26px 34px", display: "flex", alignItems: "center", gap: 22 }}>
        <svg width={56} height={56} viewBox="0 0 24 24"><path d="M12 2 a7 7 0 0 1 7 7 c0 5 -7 13 -7 13 S5 14 5 9 a7 7 0 0 1 7 -7z" fill={B.red} /><circle cx={12} cy={9} r={2.6} fill="#fff" /></svg>
        <div><div style={{ fontSize: 42, fontWeight: 650, letterSpacing: "-0.02em" }}>Guangzhou</div><Small>广州 · CHINA</Small></div>
        <Flag h={40} />
      </Card>
    </Arrive>
    <Mehdi pose="wave" at={0} />
    <NameTag at={0.3} y={820} />
  </AbsoluteFill>
);

/* 2. Finds products in Chinese factories for clients in France */
const SJob: React.FC = () => {
  const s = C.job;
  const f = (a: number, y: number, k: "bag" | "watch" | "box", label: string) => (
    <Arrive at={a} x={720} y={y} from="right">
      <Card style={{ width: 560, padding: "20px 26px", display: "flex", alignItems: "center", gap: 20 }}>
        <ProductIcon k={k} s={60} />
        <div style={{ flex: 1 }}><div style={{ fontSize: 34, fontWeight: 650, letterSpacing: "-0.02em" }}>{label}</div><Small>FACTORY · CHINA</Small></div>
        <Flag h={34} />
      </Card>
    </Arrive>
  );
  return (
    <AbsoluteFill>
      <Top>
        <KHead at={s} size={100} words={["He", "sources", "from", { w: "Chinese", hl: true }, { w: "factories", hl: true, node: <Flag h={64} /> }]} />
      </Top>
      {f(at("products"), 700, "bag", "Bag factory")}
      {f(at("factories"), 860, "watch", "Watch factory")}
      {f(at("factories") + 0.3, 1020, "box", "Packaging factory")}
      <Arrive at={at("France.")} x={720} y={1210} from="scale"><Pill size={34} icon={<FRFlag h={32} />}>Clients in France</Pill></Arrive>
      <Mehdi pose="point" at={s} />
    </AbsoluteFill>
  );
};

/* Animated money flow arrows */
const Flow: React.FC<{ d: string; a: number; color: string; dur?: number }> = ({ d, a, color, dur = 0.6 }) => {
  const { t } = useT();
  const p = prog(t, a, a + dur);
  const dash = -((t * 1.2) % 1);
  return (
    <>
      <path d={d} fill="none" stroke={color} strokeOpacity={0.35} strokeWidth={10} strokeLinecap="round" pathLength={1} strokeDasharray={`${p} 1`} />
      {p > 0.98 && <path d={d} fill="none" stroke={color} strokeWidth={6} strokeLinecap="round" pathLength={1} strokeDasharray="0.04 0.06" strokeDashoffset={dash} />}
    </>
  );
};

const PersonalAccount: React.FC<{ w?: number; children?: React.ReactNode; title?: string }> = ({ w = 420, children, title = "Personal account" }) => (
  <Card style={{ width: w, padding: "22px 26px" }}>
    <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
      <BankIcon s={58} />
      <div style={{ fontSize: 34, fontWeight: 650, letterSpacing: "-0.02em" }}>{title}</div>
    </div>
    {children}
  </Card>
);

/* 3. Clients send money, he pays factories */
const SSend: React.FC = () => {
  const s = C.send;
  const client = (a: number, y: number, name: string) => (
    <Arrive at={a} x={190} y={y} from="left">
      <Card style={{ width: 300, padding: "16px 20px", display: "flex", alignItems: "center", gap: 14 }}>
        <FRFlag h={28} /><div><Small>CLIENT</Small><div style={{ fontSize: 30, fontWeight: 650 }}>{name}</div></div>
      </Card>
    </Arrive>
  );
  const fac = (a: number, y: number, label: string) => (
    <Arrive at={a} x={900} y={y} from="right">
      <Card style={{ width: 280, padding: "16px 20px", display: "flex", alignItems: "center", gap: 14 }}>
        <Factory s={44} /><div><Small>FACTORY</Small><div style={{ fontSize: 28, fontWeight: 650 }}>{label}</div></div>
      </Card>
    </Arrive>
  );
  return (
    <AbsoluteFill>
      <Top>
        <KHead at={s} size={96} words={["Clients", "pay", "him.", "He", "pays", "the", { w: "factories.", hl: true }]} />
      </Top>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <Flow d="M330 760 C 420 760, 420 860, 470 880" a={at("money") - 0.2} color="#5B8CFF" />
        <Flow d="M330 940 C 420 940, 420 900, 470 900" a={at("money")} color="#5B8CFF" />
        <Flow d="M690 880 C 730 820, 730 760, 760 740" a={at("pays")} color={B.red} />
        <Flow d="M690 900 C 730 900, 730 900, 760 900" a={at("pays") + 0.15} color={B.red} />
        <Flow d="M690 920 C 730 980, 730 1040, 760 1060" a={at("pays") + 0.3} color={B.red} />
      </svg>
      {client(s + 0.2, 700, "Yassine K.")}
      {client(s + 0.4, 880, "Julie M.")}
      <Arrive at={at("money") - 0.3} x={580} y={840} from="scale">
        <Card style={{ width: 220, padding: "18px 16px", textAlign: "center" }}><div style={{ display: "flex", justifyContent: "center" }}><BankIcon s={56} /></div><div style={{ fontSize: 26, fontWeight: 650, marginTop: 8 }}>Personal<br />account</div></Card>
      </Arrive>
      {fac(at("pays"), 680, "Bags")}
      {fac(at("pays") + 0.15, 850, "Watches")}
      {fac(at("pays") + 0.3, 1020, "Packaging")}
      <Mehdi pose="wave" at={s} h={560} x={240} />
    </AbsoluteFill>
  );
};

/* 4. Everything through the personal account: big money in, big money out */
const SPersonal: React.FC = () => {
  const s = C.problem;
  return (
    <AbsoluteFill>
      <Top>
        <Eyebrow at={s} color={B.blush}>THE PROBLEM</Eyebrow>
        <Gap />
        <KHead at={at("Everything") - 0.1} size={96} words={["Everything", "goes", "through", "his", { w: "personal", hl: true }, { w: "account", hl: true }]} />
      </Top>
      <Arrive at={at("Everything")} x={700} y={780} from="right">
        <PersonalAccount w={620}>
          <Row at={at("coming")} l={<><span style={{ color: B.green }}>▲</span> Incoming · client</>} r="+ €18,400" rc={B.green} size={30} />
          <Row at={at("coming") + 0.3} l={<><span style={{ color: B.green }}>▲</span> Incoming · client</>} r="+ €9,750" rc={B.green} size={30} />
          <Row at={at("going")} l={<><span style={{ color: B.red }}>▼</span> To factory <Flag h={22} /></>} r="− ¥142,000" rc={B.red} size={30} />
          <Row at={at("going") + 0.3} l={<><span style={{ color: B.red }}>▼</span> To factory <Flag h={22} /></>} r="− ¥96,500" rc={B.red} size={30} last />
        </PersonalAccount>
      </Arrive>
      <Mehdi pose="worried" at={s + 0.1} h={600} x={230} />
    </AbsoluteFill>
  );
};

/* 5. Bank asks for explanations */
const SBank: React.FC = () => {
  const s = C.bank;
  return (
    <AbsoluteFill>
      <Top>
        <KHead at={s} size={100} words={["One", "day,", "his", "bank", { w: "asks", hl: true }, { w: "questions.", hl: true }]} />
      </Top>
      <Arrive at={at("bank")} y={700} from="top">
        <Card style={{ width: 920, padding: "30px 34px", display: "flex", gap: 24, alignItems: "center" }}>
          <BankIcon s={74} />
          <div>
            <Small color={B.red}>YOUR BANK · COMPLIANCE</Small>
            <div style={{ fontSize: 38, fontWeight: 600, letterSpacing: "-0.02em", lineHeight: 1.2, marginTop: 4 }}>Please explain these transactions and send proof.</div>
          </div>
        </Card>
      </Arrive>
      <Arrive at={at("explain")} x={760} y={1080} from="scale"><Pill bg={B.red} color="#fff" glow size={38} icon={<Alert s={44} />}>Proof needed</Pill></Arrive>
      <Mehdi pose="worried" at={s} h={600} x={230} />
    </AbsoluteFill>
  );
};

/* 6. No proof: account frozen with clients' money on it */
const SFrozen: React.FC = () => {
  const { t } = useT();
  const s = C.proof;
  const fz = at("frozen,");
  const stamp = useSpr(fz, { damping: 9, stiffness: 220 });
  const bubble = (a: number, y: number, txt: string) => (
    <Arrive at={a} x={760} y={y} from="right">
      <div style={{ background: "#fff", borderRadius: "26px 26px 6px 26px", padding: "18px 26px", fontFamily: F, fontSize: 30, fontWeight: 600, color: B.ink, boxShadow: "0 20px 50px rgba(0,0,0,0.35)", display: "flex", gap: 12, alignItems: "center" }}><FRFlag h={22} />{txt}</div>
    </Arrive>
  );
  return (
    <AbsoluteFill>
      <Top>
        <KHead at={s} size={104} words={[{ w: "Proof?", hl: true }, "He's", "got", "none."]} />
      </Top>
      <Arrive at={s + 0.3} x={700} y={640}>
        <div style={{ position: "relative" }}>
          <PersonalAccount w={600}>
            <Row at={s + 0.4} l="Balance" r="€27,150" size={32} />
            <Row at={aa("clients'", 23.5)} l="Clients' money" r={<>locked <svg width={28} height={28} viewBox="0 0 24 24"><rect x={5} y={11} width={14} height={10} rx={2} fill={B.red} /><path d="M8 11 V8 a4 4 0 0 1 8 0 V11" fill="none" stroke={B.red} strokeWidth={2.4} /></svg></>} rc={B.red} size={32} last />
          </PersonalAccount>
          {t > fz - 0.05 && (
            <div style={{ position: "absolute", left: "50%", top: "52%", transform: `translate(-50%,-50%) rotate(-9deg) scale(${2.2 - 1.2 * stamp})`, opacity: Math.min(1, stamp * 1.5), border: `7px solid ${B.red}`, color: B.red, borderRadius: 18, padding: "8px 30px", fontFamily: F, fontSize: 76, fontWeight: 750, letterSpacing: "0.06em", background: "rgba(255,255,255,0.92)" }}>FROZEN</div>
          )}
        </div>
      </Arrive>
      {bubble(at("sitting"), 1060, "Where's my order?")}
      {bubble(at("sitting") + 0.45, 1170, "Did you pay the factory?")}
      <Mehdi pose="worried" at={s} h={600} x={220} />
    </AbsoluteFill>
  );
};

/* 7. What he needs is a real company */
const SNeed: React.FC = () => <SceneStatement at={C.need} eyebrow="THE FIX" lead={["What", "he", "needs", "is"]} big={["a", { w: "real", hl: true }, { w: "company.", hl: true }]} bigAt={at("real") - 0.1} />;

/* 8. Sets up a Hong Kong company with us, remotely */
const SSetup: React.FC = () => {
  const { t } = useT();
  const s = C.setup;
  const seal = useSpr(aa("Kong", 32), { damping: 10, stiffness: 180 });
  return (
    <AbsoluteFill>
      <Top>
        <Eyebrow at={s}>WITH LUMINOS</Eyebrow>
        <Gap />
        <KHead at={s + 0.05} size={100} words={["A", "real", { w: "Hong", hl: true }, { w: "Kong", hl: true, node: <HKFlag h={64} /> }, "company"]} />
      </Top>
      <Arrive at={at("company", 1)} x={720} y={700} rot={6}>
        <Card style={{ width: 560, padding: "30px 34px", position: "relative" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}><Small>CERTIFICATE OF INCORPORATION</Small><HKFlag h={30} /></div>
          <div style={{ fontSize: 40, fontWeight: 650, letterSpacing: "-0.02em", marginTop: 16 }}>MEHDI SOURCING<br />LIMITED</div>
          <div style={{ marginTop: 14, height: 10, width: "80%", background: B.soft, borderRadius: 5 }} />
          <div style={{ marginTop: 10, height: 10, width: "60%", background: B.soft, borderRadius: 5 }} />
          <Small style={{ marginTop: 16 }}>HONG KONG COMPANIES REGISTRY · SAMPLE</Small>
          <div style={{ position: "absolute", right: 26, bottom: 22, width: 96, height: 96, borderRadius: 48, border: `4px solid ${B.red}`, color: B.red, display: "grid", placeItems: "center", fontSize: 18, fontWeight: 750, letterSpacing: "0.08em", transform: `scale(${t < aa("Kong", 32) ? 0 : 1.6 - 0.6 * seal}) rotate(-12deg)`, opacity: Math.min(1, seal * 1.5) }}>REAL<br />CO.</div>
        </Card>
      </Arrive>
      <Arrive at={at("remotely.") - 0.3} x={720} y={1150} from="scale"><Pill bg={B.red} color="#fff" glow size={40} icon={<Check s={36} c="#fff" />}>100% remote</Pill></Arrive>
      <Mehdi pose="happy" at={s} h={620} x={230} />
    </AbsoluteFill>
  );
};

/* 9. Clients pay two ways: Shopify (card / Apple Pay) or bank transfer to HK business account */
const SPay: React.FC = () => {
  const s = C.now;
  const ok = (a: number, txt: string) => (
    <Row at={a} l={txt} r={<span style={{ display: "flex", alignItems: "center", gap: 8, color: B.green }}>Received <Check s={28} c={B.green} /></span>} size={28} last />
  );
  return (
    <AbsoluteFill>
      <Top>
        <KHead at={s} size={100} words={["Clients", "pay", "him", { w: "two", hl: true }, { w: "ways", hl: true }]} />
      </Top>
      <Arrive at={at("Shopify,")} x={300} y={660} from="left">
        <Card style={{ width: 470, padding: "24px 26px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div style={{ width: 50, height: 50, borderRadius: 12, background: "#5E8E3E", display: "grid", placeItems: "center" }}><svg width={30} height={30} viewBox="0 0 24 24"><path d="M5 8 H19 L18 21 H6 Z" fill="#fff" /><path d="M9 8 V6 a3 3 0 0 1 6 0 V8" fill="none" stroke="#fff" strokeWidth={2} /></svg></div>
            <div style={{ fontSize: 34, fontWeight: 700, letterSpacing: "-0.02em" }}>Shopify</div>
          </div>
          <Row at={at("card")} l="Card" r={<Check s={28} />} size={28} />
          <Row at={at("Apple")} l=" Apple Pay" r={<Check s={28} />} size={28} />
          {ok(aa("Pay", 39.3) + 0.3, "Payment")}
        </Card>
      </Arrive>
      <Arrive at={at("bank", 1)} x={780} y={660} from="right">
        <Card style={{ width: 470, padding: "24px 26px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <BankIcon s={50} />
            <div style={{ fontSize: 30, fontWeight: 700, letterSpacing: "-0.02em", lineHeight: 1.1 }}>HK business<br />account</div>
            <div style={{ marginLeft: "auto" }}><HKFlag h={30} /></div>
          </div>
          <Row at={at("transfer")} l="Bank transfer" r={<Check s={28} />} size={28} />
          <Row at={at("company's")} l="To" r="MEHDI SOURCING LTD" size={22} />
          {ok(at("account.", 1), "Transfer")}
        </Card>
      </Arrive>
      <Mehdi pose="happy" at={s} h={520} x={540} />
    </AbsoluteFill>
  );
};

/* 10. Business card linked to Alipay, pays factories */
const SCard: React.FC = () => {
  const { t } = useT();
  const s = C.card;
  const link = prog(t, at("links"), at("Alipay") + 0.3);
  return (
    <AbsoluteFill>
      <Top>
        <KHead at={s} size={100} words={["His", "business", "card", "+", { w: "Alipay", hl: true }]} />
      </Top>
      <Arrive at={at("business", 1)} x={540} y={640} rot={-8}>
        <div style={{ width: 600, height: 370, borderRadius: 32, background: "linear-gradient(135deg, #1A2234, #0C1425 60%, #3A0A16)", border: "1.5px solid rgba(255,255,255,0.18)", boxShadow: "0 40px 90px rgba(0,0,0,0.5), 0 0 60px rgba(211,9,50,0.25)", padding: 36, fontFamily: F, color: "#fff", position: "relative" }}>
          <div style={{ display: "flex", justifyContent: "space-between" }}><Small color={B.mutedDark}>BUSINESS DEBIT</Small><HKFlag h={34} /></div>
          <div style={{ width: 76, height: 56, borderRadius: 10, background: "linear-gradient(135deg,#E9C77B,#B8913F)", marginTop: 30 }} />
          <div style={{ fontSize: 38, letterSpacing: "0.12em", marginTop: 26 }}>•••• 4821</div>
          <div style={{ fontSize: 24, fontWeight: 650, marginTop: 10, letterSpacing: "0.06em" }}>MEHDI SOURCING LIMITED</div>
        </div>
      </Arrive>
      <div style={{ position: "absolute", left: 540, top: 1030, width: 6, height: 70 * link, background: B.red, transform: "translateX(-50%)", borderRadius: 3, boxShadow: "0 0 16px rgba(211,9,50,0.8)" }} />
      <Arrive at={at("Alipay")} x={760} y={1100} from="scale">
        <Pill size={36} icon={<div style={{ width: 44, height: 44, borderRadius: 12, background: "#1677FF", color: "#fff", display: "grid", placeItems: "center", fontWeight: 800, fontSize: 28 }}>支</div>}>Alipay linked <Check s={30} c={B.green} /></Pill>
      </Arrive>
      <Arrive at={at("factories", 2)} x={760} y={1230} from="right"><Pill size={30} icon={<Flag h={28} />}>Bag factory · <span style={{ color: B.green }}>Paid ✓</span></Pill></Arrive>
      <Arrive at={at("costs")} x={760} y={1340} from="right"><Pill size={30} icon={<Flag h={28} />}>Shipping · <span style={{ color: B.green }}>Paid ✓</span></Pill></Arrive>
      <Mehdi pose="point" at={s} h={560} x={220} />
    </AbsoluteFill>
  );
};

/* 11. Hong Kong is a free port */
const SFreePort: React.FC = () => {
  const s = C.plus;
  return (
    <AbsoluteFill>
      <Top>
        <Eyebrow at={s}>PLUS</Eyebrow>
        <Gap />
        <KHead at={s + 0.05} size={104} words={[{ w: "Hong", hl: true }, { w: "Kong", hl: true, node: <HKFlag h={66} /> }, "is", "a", "free", "port"]} />
      </Top>
      <Arrive at={at("No")} x={680} y={720} from="right">
        <Card style={{ width: 640, padding: "18px 36px" }}>
          <Row at={at("No")} l="VAT" r={<span style={{ display: "flex", gap: 8, alignItems: "center" }}>None <Check s={30} /></span>} />
          <Row at={at("currency")} l="Currency controls" r={<span style={{ display: "flex", gap: 8, alignItems: "center" }}>None <Check s={30} /></span>} />
          <Row at={at("moves")} l="Money moves" r={<span style={{ display: "flex", gap: 8, alignItems: "center" }}>Freely <Check s={30} /></span>} last />
        </Card>
      </Arrive>
      <Mehdi pose="happy" at={s} h={600} x={220} />
    </AbsoluteFill>
  );
};

/* 12. Doesn't live in HK, no office, no staff */
const SConditions: React.FC = () => {
  const s = C.since;
  return (
    <AbsoluteFill>
      <Top>
        <KHead at={s} size={100} words={["Business", "run", { w: "outside", hl: true }, { w: "Hong", hl: true }, { w: "Kong", hl: true, node: <HKFlag h={64} /> }]} />
      </Top>
      <Arrive at={at("live")} x={680} y={720} from="right">
        <Card style={{ width: 640, padding: "18px 36px" }}>
          <Row at={at("live")} l="Lives in HK" r={<span style={{ display: "flex", gap: 8, alignItems: "center" }}>No <Check s={30} /></span>} />
          <Row at={at("office")} l="Office in HK" r={<span style={{ display: "flex", gap: 8, alignItems: "center" }}>None <Check s={30} /></span>} />
          <Row at={at("staff")} l="Staff in HK" r={<span style={{ display: "flex", gap: 8, alignItems: "center" }}>None <Check s={30} /></span>} last />
        </Card>
      </Arrive>
      <Mehdi pose="point" at={s} h={600} x={220} />
    </AbsoluteFill>
  );
};

/* 13. 0% if offshore conditions met; territorial system */
const SZero: React.FC = () => (
  <SceneZero at={C.zero} zeroAt={at("0%")} noteAt={at("if")} title={["Profits", "can", "be", "taxed", "at", { w: "0%", hl: true }]} />
);

/* 14. Yearly paperwork: we handle it */
const SPaper: React.FC = () => {
  const s = C.paper;
  return (
    <AbsoluteFill>
      <Top>
        <KHead at={s} size={100} words={["Yearly", { w: "Hong", hl: true }, { w: "Kong", hl: true, node: <HKFlag h={64} /> }, "paperwork?"]} />
      </Top>
      <Arrive at={at("file")} x={680} y={700} from="right">
        <Card style={{ width: 640, padding: "18px 36px" }}>
          <Small style={{ marginTop: 10 }}>EVERY YEAR · MEHDI SOURCING LIMITED</Small>
          <Row at={at("every")} l="Annual return" r={<Check s={32} />} />
          <Row at={at("year")} l="Profits tax return" r={<Check s={32} />} />
          <Row at={at("year") + 0.3} l="Company secretary" r={<Check s={32} />} last />
        </Card>
      </Arrive>
      <Arrive at={at("handle")} x={680} y={1170} from="scale"><Pill bg={B.red} color="#fff" glow size={42} icon={<Check s={38} c="#fff" />}>We handle it</Pill></Arrive>
      <Mehdi pose="happy" at={s} h={600} x={220} />
    </AbsoluteFill>
  );
};

/* 15. CTA */
const SEnd: React.FC = () => (
  <SceneCTA at={C.cta - 0.1} urlAt={at("luminoscorp.com.") - 0.2} waAt={at("WhatsApp.") - 0.2} line={<>Working with China?<br />{hlSpan("Get your Hong Kong")}<br />{hlSpan("company.")}</>} />
);

const DEF: ReelDef = {
  dur: R10_S,
  vo: "r10/vo.mp3",
  timing: T,
  cuts: [0, C.job - 0.1, C.send - 0.1, C.problem - 0.1, C.bank - 0.08, C.proof - 0.08, C.need - 0.08, C.setup - 0.08, C.now - 0.1, C.card - 0.08, C.plus - 0.1, C.since - 0.05, C.zero - 0.05, C.paper - 0.05, C.cta - 0.12],
  scenes: [SIntro, SJob, SSend, SPersonal, SBank, SFrozen, SNeed, SSetup, SPay, SCard, SFreePort, SConditions, SZero, SPaper, SEnd],
  danger: [[C.problem, C.need]],
  pops: [at("Guangzhou."), at("products"), at("factories"), at("France."), at("coming"), at("going"), at("Shopify,"), at("bank", 1), at("Alipay"), at("No"), at("currency"), at("moves"), at("live"), at("office"), at("staff"), at("every"), at("year")],
  booms: [at("bank"), at("frozen,"), aa("Kong", 32), at("handle")],
};

export const R10: React.FC = () => <ReelShell def={DEF} />;
export { interpolate, clamp, Cross };
