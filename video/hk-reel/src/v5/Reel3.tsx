import React from "react";
import { AbsoluteFill, interpolate } from "remotion";
import { B, Card, Check, clamp, Cross, Eyebrow, F, Flag, HKFlag, KHead, prog, Small, useSpr, useT } from "../v4/brand";
import { Alert, Arrive, Gap, hlSpan, makeTiming, Pill, ReelDef, ReelShell, Row, SceneCTA, SceneLuminos, Top, USFlag } from "./lib";
import { WORDS3 } from "./words3";

const T = makeTiming(WORDS3);
const { at, aa } = T;
export const REEL3_S = 39.5;

const C = {
  but: aa("But", 2.5),
  no: aa("No", 7),
  hong: aa("Hong", 13),
  with: aa("With", 16),
  sup: aa("Suppliers", 25.9),
  lum: aa("Luminos", 30),
  url: aa("luminoscorp.com,", 35),
};

const Factory: React.FC<{ s?: number }> = ({ s = 90 }) => (
  <svg width={s} height={s} viewBox="0 0 48 48"><path d="M4 44 V22 L14 28 V22 L24 28 V22 L34 28 V8 H42 V44 Z" fill="#fff" /><rect x={10} y={34} width={6} height={6} fill={B.night} /><rect x={22} y={34} width={6} height={6} fill={B.night} /><rect x={34} y={34} width={4} height={6} fill={B.night} /></svg>
);

/* Buy from factories in China */
const SFactories: React.FC = () => {
  const { t } = useT();
  const f = (x: number, a: number, city: string) => (
    <Arrive at={a} x={x} y={820} from="scale">
      <Card dark style={{ padding: "28px 26px", display: "flex", flexDirection: "column", alignItems: "center", gap: 14, width: 290 }}>
        <Factory />
        <div style={{ fontSize: 32, fontWeight: 600 }}>{city}</div>
        <div style={{ display: "flex", gap: 10, alignItems: "center" }}><Flag h={26} /><Small color={B.mutedDark}>FACTORY</Small></div>
      </Card>
    </Arrive>
  );
  const fl = prog(t, at("China."), at("China.") + 0.5);
  return (
    <AbsoluteFill>
      <Top>
        <Eyebrow at={0.05}>IMPORTERS</Eyebrow>
        <Gap />
        <KHead at={0.1} size={104} words={["Buy", "direct", "from", "factories", "in", { w: "China", hl: true, node: <Flag h={70} /> }]} />
      </Top>
      {f(200, at("factories"), "Shenzhen")}
      {f(540, at("factories") + 0.2, "Guangzhou")}
      {f(880, at("factories") + 0.4, "Yiwu")}
      <div style={{ position: "absolute", left: 540, top: 1250, transform: `translate(-50%,-50%) scale(${0.6 + 0.4 * fl})`, opacity: fl }}>
        <Flag h={110} />
      </div>
    </AbsoluteFill>
  );
};

/* Supplier asks: company name? */
const SAsk: React.FC = () => {
  const { t } = useT();
  const q = aa("What's", 5.5);
  const typing = t < q - 0.05;
  const dots = [0, 1, 2].map((i) => 0.4 + 0.6 * Math.max(0, Math.sin(t * 8 - i)));
  return (
    <AbsoluteFill>
      <Top>
        <KHead at={C.but} size={104} words={["The", "best", "suppliers", "ask", "one", { w: "thing", hl: true }, { w: "first.", hl: true }]} />
      </Top>
      <Arrive at={C.but + 0.4} y={800}>
        <Card style={{ width: 900, padding: "30px 34px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
            <div style={{ width: 76, height: 76, borderRadius: 38, background: B.soft, display: "grid", placeItems: "center" }}><Flag h={34} /></div>
            <div>
              <div style={{ fontSize: 32, fontWeight: 650 }}>Lily · Sales manager</div>
              <Small>FACTORY · SHENZHEN</Small>
            </div>
          </div>
          <div style={{ marginTop: 22, background: B.soft, borderRadius: 22, padding: "22px 26px", minHeight: 80, fontSize: 40, fontWeight: 600, letterSpacing: "-0.02em" }}>
            {typing ? (
              <div style={{ display: "flex", gap: 10, paddingTop: 12 }}>{dots.map((o, i) => <span key={i} style={{ width: 16, height: 16, borderRadius: 8, background: B.muted, opacity: o }} />)}</div>
            ) : (
              <span style={{ opacity: prog(t, q, q + 0.2) }}>Hello! What's your company name?</span>
            )}
          </div>
        </Card>
      </Arrive>
    </AbsoluteFill>
  );
};

/* No company: worse terms, suspicious transfers */
const SNoCompany: React.FC = () => {
  const s = C.no;
  return (
    <AbsoluteFill>
      <Top>
        <KHead at={s} size={112} words={["No", { w: "company?", hl: true }]} />
      </Top>
      <Arrive at={s + 0.4} y={620}>
        <Card style={{ width: 900, padding: "20px 40px" }}>
          <Small style={{ marginTop: 10 }}>QUOTE · WITHOUT A COMPANY</Small>
          <Row at={at("Higher")} l="Unit price" r={<>$4.80 <span style={{ fontSize: 30 }}>▲</span></>} rc={B.red} />
          <Row at={at("bigger")} l="Minimum order" r={<>5,000 pcs <span style={{ fontSize: 30 }}>▲</span></>} rc={B.red} last />
        </Card>
      </Arrive>
      <Arrive at={at("transfers")} y={1000} from="top">
        <Card style={{ width: 900, padding: "30px 34px", display: "flex", gap: 24, alignItems: "center" }}>
          <Alert />
          <div>
            <Small color={B.red}>PERSONAL ACCOUNT · TRANSFER TO CHINA</Small>
            <div style={{ fontSize: 38, fontWeight: 600, letterSpacing: "-0.02em", lineHeight: 1.2, marginTop: 4 }}>$18,000 to a factory? Flagged for review.</div>
          </div>
        </Card>
      </Arrive>
      <Arrive at={at("suspicious.")} y={1300} from="scale"><Pill bg={B.red} color="#fff" glow size={42} icon={<Cross s={36} c="#fff" />}>Suspicious</Pill></Arrive>
    </AbsoluteFill>
  );
};

/* Hong Kong: China's gateway */
const SGateway: React.FC = () => {
  const { t } = useT();
  const s = C.hong;
  const hub = useSpr(s + 0.2, { damping: 12, stiffness: 170 });
  const l1 = prog(t, at("China's"), at("China's") + 0.6);
  const l2 = prog(t, at("world."), at("world.") + 0.6);
  return (
    <AbsoluteFill>
      <Top>
        <KHead at={s} size={104} words={[{ w: "Hong", hl: true }, { w: "Kong:", hl: true }, "China's", "gateway", "to", "the", "world."]} />
      </Top>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <defs><linearGradient id="gw" x1="0" x2="1"><stop offset="0" stopColor={B.beam} /><stop offset="1" stopColor={B.blush} /></linearGradient></defs>
        <path d="M200 1000 Q340 880 470 1000" fill="none" stroke="url(#gw)" strokeWidth={6} pathLength={1} strokeDasharray={`${l1} 1`} />
        <path d="M610 1000 Q740 880 880 1000" fill="none" stroke="url(#gw)" strokeWidth={6} pathLength={1} strokeDasharray={`${l2} 1`} />
      </svg>
      <Arrive at={at("China's")} x={200} y={940} from="scale">
        <Card dark style={{ padding: "22px 24px", display: "flex", flexDirection: "column", alignItems: "center", gap: 12, width: 220 }}><Flag h={60} /><Small color={B.mutedDark}>CHINA</Small></Card>
      </Arrive>
      <div style={{ position: "absolute", left: 540, top: 1030, transform: `translate(-50%,-50%) scale(${hub})` }}>
        <div style={{ background: B.red, color: "#fff", borderRadius: 28, padding: "28px 34px", fontFamily: F, textAlign: "center", boxShadow: "0 30px 80px rgba(211,9,50,0.55)" }}>
          <div style={{ display: "flex", justifyContent: "center" }}><HKFlag h={60} /></div>
          <div style={{ fontSize: 34, fontWeight: 600, marginTop: 10 }}>Hong Kong</div>
        </div>
      </div>
      <Arrive at={at("world.")} x={880} y={940} from="scale">
        <Card dark style={{ padding: "22px 24px", display: "flex", flexDirection: "column", alignItems: "center", gap: 12, width: 220 }}>
          <svg width={60} height={60} viewBox="0 0 24 24"><circle cx={12} cy={12} r={10} fill="none" stroke="#fff" strokeWidth={1.8} /><ellipse cx={12} cy={12} rx={4.5} ry={10} fill="none" stroke="#fff" strokeWidth={1.8} /><path d="M2 12 H22 M4 7 H20 M4 17 H20" stroke="#fff" strokeWidth={1.5} /></svg>
          <Small color={B.mutedDark}>THE WORLD</Small>
        </Card>
      </Arrive>
    </AbsoluteFill>
  );
};

/* Contracts, invoices, payments in USD / HKD / CNY */
const SContract: React.FC = () => {
  const { t } = useT();
  const s = C.with;
  const sig = prog(t, at("sign") + 0.1, at("contracts") + 0.6);
  const cur = (a: number, code: string, sym: string, flag: React.ReactNode) => {
    const p = prog(t, a, a + 0.35);
    return (
      <div style={{ flex: 1, background: B.soft, borderRadius: 18, padding: "16px 18px", opacity: p, transform: `scale(${0.7 + 0.3 * p})`, display: "flex", alignItems: "center", gap: 12 }}>
        {flag}
        <div><div style={{ fontSize: 22, fontWeight: 650, color: B.muted, letterSpacing: "0.1em" }}>{code}</div><div style={{ fontSize: 40, fontWeight: 600 }}>{sym}</div></div>
      </div>
    );
  };
  return (
    <AbsoluteFill>
      <Top>
        <KHead at={s} size={100} words={["Everything", "in", "your", { w: "Hong", hl: true }, { w: "Kong", hl: true, node: <HKFlag h={66} /> }, "company's", "name."]} />
      </Top>
      <Arrive at={at("sign")} y={680}>
        <Card style={{ width: 900, padding: "26px 40px" }}>
          <Small>PURCHASE CONTRACT</Small>
          <Row at={at("sign") + 0.1} l="Buyer" r={<>YOUR BRAND LIMITED <HKFlag h={28} /></>} size={30} />
          <Row at={at("invoices")} l="Invoice to" r="YOUR BRAND LIMITED" size={30} last />
          <svg width={300} height={60} viewBox="0 0 300 60" style={{ marginTop: 4 }}><path d="M10 40 C 40 5, 60 55, 90 30 S 140 10, 160 38 S 220 50, 290 20" fill="none" stroke={B.ink} strokeWidth={3} strokeLinecap="round" pathLength={1} strokeDasharray={`${sig} 1`} /></svg>
        </Card>
      </Arrive>
      <Arrive at={at("pay")} y={1080}>
        <Card style={{ width: 900, padding: "26px 30px" }}>
          <Small style={{ marginBottom: 14 }}>PAY SUPPLIERS FROM YOUR BUSINESS ACCOUNT</Small>
          <div style={{ display: "flex", gap: 14 }}>
            {cur(at("US"), "USD", "$", <USFlag h={30} />)}
            {cur(aa("Hong", 23), "HKD", "HK$", <HKFlag h={30} />)}
            {cur(at("yuan,"), "CNY", "¥", <Flag h={30} />)}
          </div>
        </Card>
      </Arrive>
      <Arrive at={at("business") + 0.1} y={1330} from="scale"><Pill size={32} icon={<Flag h={30} />}>Factory · Shenzhen <span style={{ color: B.green }}>Paid ✓</span></Pill></Arrive>
    </AbsoluteFill>
  );
};

/* Taken seriously: better quote */
const SSerious: React.FC = () => {
  const s = C.sup;
  return (
    <AbsoluteFill>
      <Top>
        <KHead at={s} size={100} words={["Negotiate", "like", "a", { w: "real", hl: true }, { w: "importer.", hl: true }]} />
      </Top>
      <Arrive at={s + 0.3} y={680}>
        <Card style={{ width: 900, padding: "20px 40px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 10 }}>
            <Small>QUOTE · YOUR BRAND LIMITED</Small>
            <HKFlag h={30} />
          </div>
          <Row at={at("seriously,")} l="Unit price" r={<>$3.90 <span style={{ fontSize: 30 }}>▼</span></>} rc={B.green} />
          <Row at={at("seriously,") + 0.3} l="Minimum order" r={<>1,000 pcs <span style={{ fontSize: 30 }}>▼</span></>} rc={B.green} />
          <Row at={at("negotiate")} l="Payment terms" r="30% deposit" rc={B.green} last />
        </Card>
      </Arrive>
      <Arrive at={at("importer.")} y={1190} from="scale"><Pill bg={B.red} color="#fff" glow size={40} icon={<Check s={36} c="#fff" />}>Suppliers take you seriously</Pill></Arrive>
    </AbsoluteFill>
  );
};

const SLum: React.FC = () => <SceneLuminos at={C.lum} filingsAt={at("takes")} doneAt={at("filings.") + 0.05} />;
const SEnd: React.FC = () => (
  <SceneCTA at={C.url - 0.1} urlAt={C.url + 0.1} waAt={at("WhatsApp.")} line={<>Trade with China<br />{hlSpan("like a real importer")}<br />from Hong Kong.</>} />
);

const DEF: ReelDef = {
  dur: REEL3_S,
  vo: "r5/vo3.mp3",
  timing: T,
  cuts: [0, C.but - 0.06, C.no - 0.1, C.hong - 0.08, C.with - 0.06, C.sup - 0.08, C.lum - 0.08, C.url - 0.15],
  scenes: [SFactories, SAsk, SNoCompany, SGateway, SContract, SSerious, SLum, SEnd],
  danger: [[C.no, C.hong]],
  pops: [at("factories"), at("factories") + 0.2, at("factories") + 0.4, aa("What's", 5.5), at("Higher"), at("bigger"), at("US"), aa("Hong", 23), at("yuan,")],
  booms: [at("transfers"), at("suspicious."), at("importer.")],
};

export const Reel3: React.FC = () => <ReelShell def={DEF} />;
export { interpolate, clamp };
