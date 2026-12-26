/** F1 "How to pay a factory in China": all motion design, with site photos framed inside the scenes. */
import React from "react";
import { B, Card, Check, Eyebrow, Flag, HKFlag, KHead, Small } from "../v4/brand";
import { Alert, Arrive, EUFlag, hlSpan, Pill } from "../v5/lib";
import { ChatIcon } from "../v7/talk";
import { MediaCard, MixDef, NCard, Tile, Top } from "../v13/mix";
import { CertCard } from "../v13/parts";
import { at, bound, CheckList } from "../v22/util";
import { Chip, Money, Stamp } from "./parts";
import { L1 as L, VOEND1, W1 as W } from "./timing";

const b = (i: number) => bound(L, i);
const I = (n: string) => `f26/img/${n}.jpg`;

const SInv: React.FC = () => (
  <>
    <Top y={330}>
      <Eyebrow at={b(1)}>THE FACTORY'S INVOICE</Eyebrow>
      <div style={{ height: 20 }} />
      <KHead at={b(1) + 0.02} size={80} words={["Paid", "in", { w: "dollars,", hl: true }, "by", "a", { w: "company", hl: true }]} />
    </Top>
    <MediaCard at={b(1) + 0.1} y={640} w={900} h={400} src={I("payment_wide")} rot={-1.5} label="SUPPLIER INVOICE" />
    <Arrive at={at(W, "dollars", L[1][0]) - 0.1} y={1080} from="left"><NCard icon={<Tile><Money s={46} /></Tile>} label="THE FACTORY WANTS" text="US dollars, sent by a company" /></Arrive>
    <Arrive at={L[2][0] - 0.05} y={1250} from="right"><NCard icon={<Alert />} label="YOUR PERSONAL BANK" text="Transfer flagged for review" /></Arrive>
  </>
);

const SHK: React.FC = () => (
  <>
    <Top y={330}>
      <Eyebrow at={b(4)}>WHAT IMPORTERS DO</Eyebrow>
      <div style={{ height: 20 }} />
      <KHead at={b(4) + 0.02} size={88} words={["A", "company", "in", { w: "Hong", hl: true }, { w: "Kong", hl: true, node: <HKFlag h={64} /> }]} />
    </Top>
    <Arrive at={b(4) + 0.25} y={640}><div style={{ transform: "scale(0.82)", transformOrigin: "top center" }}><CertCard stampAt={at(W, "Hong", L[4][0]) + 0.2} stamp="YOUR COMPANY ✓" /></div></Arrive>
    <MediaCard at={at(W, "company", L[4][0]) - 0.1} y={1130} w={900} h={270} src={I("hkstreet_wide")} rot={1.5} label="HONG KONG" />
  </>
);

const SCur: React.FC = () => (
  <>
    <Top y={330}>
      <Eyebrow at={b(5)}>ONE BUSINESS ACCOUNT</Eyebrow>
      <div style={{ height: 20 }} />
      <KHead at={b(5) + 0.02} size={88} words={["Dollars,", "euros,", { w: "yuan", hl: true }]} />
    </Top>
    <MediaCard at={b(5) + 0.1} y={590} w={900} h={420} src={I("currency_wide")} rot={-1.5} label="PAY IN THE SUPPLIER'S CURRENCY" />
    <Arrive at={at(W, "dollars", L[5][0]) - 0.05} x={240} y={1060} from="scale"><Chip sym="$" code="USD" /></Arrive>
    <Arrive at={at(W, "euros", L[5][0]) - 0.05} x={540} y={1060} from="scale"><Chip sym="€" code="EUR" /></Arrive>
    <Arrive at={at(W, "yuan", L[5][0]) - 0.05} x={840} y={1060} from="scale"><Chip sym="¥" code="CNY" /></Arrive>
    <Arrive at={L[5][0] + 1.2} y={1300} from="bottom"><div style={{ fontFamily: "'DM Sans Var', sans-serif", fontSize: 25, color: B.mutedDark, textAlign: "center", width: 900 }}>The account is opened with a bank or a payment provider, which makes its own decision.</div></Arrive>
  </>
);

const SEu: React.FC = () => (
  <>
    <Top y={330}>
      <Eyebrow at={b(7)}>THEN YOU SELL</Eyebrow>
      <div style={{ height: 20 }} />
      <KHead at={b(7) + 0.02} size={80} words={["Invoice", { w: "Europe", node: <EUFlag h={58} /> }, "under", "your", { w: "own", hl: true }, { w: "brand", hl: true }]} />
    </Top>
    <MediaCard at={b(7) + 0.1} y={640} w={900} h={400} src={I("warehouse_wide")} rot={1.5} label="YOUR STOCK" />
    <Arrive at={at(W, "invoice", L[7][0]) + 0.2} y={1090}>
      <Card style={{ width: 900, padding: "28px 36px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <Small color={B.red}>INVOICE</Small>
          <Small>SAMPLE</Small>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 18, marginTop: 14 }}>
          <HKFlag h={48} />
          <div style={{ fontSize: 42, fontWeight: 650, letterSpacing: "-0.02em" }}>YOUR BRAND LIMITED</div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 18, marginTop: 16, fontSize: 34, color: B.muted, fontWeight: 550 }}>
          <span>Bill to:</span><EUFlag h={40} /><span style={{ color: B.ink }}>Your client in Europe</span>
        </div>
      </Card>
    </Arrive>
  </>
);

const SLum: React.FC = () => (
  <>
    <Top y={330}>
      <Eyebrow at={b(8)}>WITH LUMINOS</Eyebrow>
      <div style={{ height: 20 }} />
      <KHead at={b(8) + 0.02} size={88} words={["Set", "up", "from", "your", { w: "phone", hl: true }]} />
    </Top>
    <Arrive at={b(8) + 0.2} y={640}>
      <CheckList label="HONG KONG COMPANY" title="What you do" rows={[[L[8][0] + 0.5, "Send passport + proof of address"], [at(W, "phone", L[8][0]), "Sign online"], [at(W, "No", L[8][0]), "No flight to Hong Kong"]]} />
    </Arrive>
    <Arrive at={L[9][0]} y={1260} from="scale"><Pill bg={B.red} color="#fff" glow size={44} icon={<ChatIcon s={44} />}>Message us on WhatsApp</Pill></Arrive>
  </>
);

export const F1: MixDef = {
  id: "f-pay-factory",
  vo: "f26/f1.mp3",
  voEnd: VOEND1,
  words: W,
  hook: { eyebrow: "IMPORT FROM CHINA", head: ["How", "to", { w: "pay", hl: true }, "a", { w: "factory", hl: true }, "in", { w: "China", node: <Flag h={60} /> }], until: L[0][1], y: 330, size: 84 },
  segs: [
    { kind: "photo", src: I("port"), from: 0, to: b(1), kb: [0, 0, 1.02, -30, -20, 1.12], beats: [
      { at: at(W, "what", 1) - 0.1, until: b(1) - 0.2, y: 1250, from: "bottom", node: <Pill bg={B.red} color="#fff" glow size={42} icon={<Alert s={50} />}>What blocks most first orders</Pill> },
    ] },
    { kind: "motion", from: b(1), to: b(3), C: SInv },
    { kind: "photo", src: I("port2"), from: b(3), to: b(4), kb: [0, 0, 1.12, 20, 0, 1.03], beats: [
      { at: at(W, "stays", L[3][0]) - 0.1, until: b(4) - 0.2, y: 900, from: "scale", boom: true, node: <Stamp at={at(W, "stays", L[3][0]) - 0.1}>ON HOLD</Stamp> },
      { at: at(W, "port", L[3][0]) - 0.2, until: b(4) - 0.2, y: 1230, from: "bottom", node: <Pill size={42}>Your container stays at the port</Pill> },
    ] },
    { kind: "motion", from: b(4), to: b(5), C: SHK },
    { kind: "motion", from: b(5), to: b(6), C: SCur },
    { kind: "photo", src: I("port"), from: b(6), to: b(7), kb: [-20, 0, 1.14, 30, -10, 1.03], beats: [
      { at: at(W, "pay", L[6][0]), until: b(7) - 0.2, y: 880, from: "left", node: <Pill size={46} icon={<Check s={42} />}>Factory paid</Pill> },
      { at: at(W, "container", L[6][0]) - 0.05, until: b(7) - 0.2, y: 1040, from: "scale", boom: true, node: <Pill bg={B.red} color="#fff" glow size={50} icon={<Check s={46} c="#fff" />}>Container released</Pill> },
    ] },
    { kind: "motion", from: b(7), to: b(8), C: SEu },
    { kind: "motion", from: b(8), to: +(L[9][1] + 0.15).toFixed(3), C: SLum },
  ],
  ctaLine: <>Your {hlSpan("import")} company.</>,
  danger: [[b(3), b(4)]],
};
