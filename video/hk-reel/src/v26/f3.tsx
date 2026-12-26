/** F3 "Why buyers in China open a Hong Kong company": real visitors and office footage mixed with motion scenes. */
import React from "react";
import { B, Card, Check, Cross, Eyebrow, Flag, HKFlag, KHead, Small } from "../v4/brand";
import { Arrive, EUFlag, hlSpan, Pill, Strike, USFlag } from "../v5/lib";
import { ChatIcon } from "../v7/talk";
import { MediaCard, MixDef, Tile, Top } from "../v13/mix";
import { Doc, Pin, Plane } from "../v13/parts";
import { at, bound, CheckList } from "../v22/util";
import { Building, Chip, Person } from "./parts";
import { L3 as L, VOEND3, W3 as W } from "./timing";
import { prog, useT } from "../v4/brand";

const b = (i: number) => bound(L, i);
const I = (n: string) => `f26/img/${n}.jpg`;
const V = (n: string) => `f26/${n}.mp4`;

const Who: React.FC<{ icon: React.ReactNode; label: string; text: string; ok?: boolean; strikeAt?: number }> = ({ icon, label, text, ok, strikeAt }) => {
  const { t } = useT();
  return (
    <Card style={{ width: 900, padding: "26px 32px", display: "flex", gap: 24, alignItems: "center", position: "relative", opacity: strikeAt !== undefined && t > strikeAt + 0.3 ? 0.7 : 1 }}>
      <Tile bg={ok ? "#FDE8EC" : B.soft}>{icon}</Tile>
      <div style={{ flex: 1 }}>
        <Small color={ok ? B.red : B.muted}>{label}</Small>
        <div style={{ fontSize: 42, fontWeight: 600, letterSpacing: "-0.02em", marginTop: 4 }}>{text}</div>
      </div>
      {ok ? <Check s={56} /> : <Cross s={56} c={B.muted} />}
      {strikeAt !== undefined && <Strike p={prog(t, strikeAt, strikeAt + 0.35)} />}
    </Card>
  );
};

const SInv: React.FC = () => (
  <>
    <Top y={330}>
      <Eyebrow at={b(2)}>REASON 1 · THE INVOICE</Eyebrow>
      <div style={{ height: 20 }} />
      <KHead at={b(2) + 0.02} size={80} words={["A", "factory", "invoices", "a", { w: "company", hl: true }]} />
    </Top>
    <MediaCard at={b(2) + 0.1} y={620} w={900} h={380} src={I("cartons_wide")} rot={-1.5} label="YOUR ORDER" />
    <Arrive at={at(W, "company", L[2][0]) - 0.1} y={1050} from="left"><Who ok icon={<Building s={46} />} label="BILL TO" text="Your company" /></Arrive>
    <Arrive at={at(W, "not", L[2][0]) - 0.1} y={1230} from="right"><Who icon={<Person s={46} c={B.muted} />} label="BILL TO" text="A tourist" strikeAt={at(W, "tourist", L[2][0])} /></Arrive>
  </>
);

const SPay: React.FC = () => (
  <>
    <Top y={330}>
      <Eyebrow at={b(3)}>REASON 2 · THE PAYMENT</Eyebrow>
      <div style={{ height: 20 }} />
      <KHead at={b(3) + 0.02} size={80} words={["Pay", "suppliers", "in", { w: "dollars", hl: true }, "or", { w: "yuan", hl: true, node: <Flag h={56} /> }]} />
    </Top>
    <MediaCard at={b(3) + 0.1} y={650} w={900} h={380} src={I("payment_wide")} rot={1.5} label="SUPPLIER PAYMENT" />
    <Arrive at={b(3) + 0.3} x={250} y={1080} from="left"><Card style={{ width: 320, padding: "24px 0", display: "grid", placeItems: "center", gap: 10 }}><HKFlag h={70} /><Small>YOUR HK COMPANY</Small></Card></Arrive>
    <Arrive at={at(W, "dollars", L[3][0]) - 0.05} x={590} y={1070} from="scale"><Chip sym="$" code="USD" /></Arrive>
    <Arrive at={at(W, "yuan", L[3][0]) - 0.05} x={880} y={1070} from="scale"><Chip sym="¥" code="CNY" /></Arrive>
  </>
);

const SSell: React.FC = () => (
  <>
    <Top y={330}>
      <Eyebrow at={b(4)}>REASON 3 · THE SALE</Eyebrow>
      <div style={{ height: 20 }} />
      <KHead at={b(4) + 0.02} size={80} words={["Sell", "everywhere", "under", { w: "one", hl: true }, { w: "name", hl: true }]} />
    </Top>
    <MediaCard at={b(4) + 0.1} y={620} w={900} h={360} src={I("shipment_wide")} rot={-1.5} label="YOUR GOODS" />
    <Arrive at={b(4) + 0.35} y={1020}>
      <Card style={{ width: 900, padding: "26px 34px", display: "flex", alignItems: "center", gap: 20 }}>
        <HKFlag h={56} />
        <div style={{ fontSize: 44, fontWeight: 650, letterSpacing: "-0.02em" }}>YOUR BRAND LIMITED</div>
      </Card>
    </Arrive>
    <Arrive at={at(W, "Europe", L[4][0]) - 0.05} x={300} y={1200} from="left"><Pill size={46} icon={<EUFlag h={50} />}>Europe</Pill></Arrive>
    <Arrive at={at(W, "America", L[4][0]) - 0.05} x={780} y={1200} from="right"><Pill size={46} icon={<USFlag h={50} />}>America</Pill></Arrive>
  </>
);

const SPhone: React.FC = () => (
  <>
    <Top y={330}>
      <Eyebrow at={b(6)}>AND YOU?</Eyebrow>
      <div style={{ height: 20 }} />
      <KHead at={b(6) + 0.02} size={92} words={["No", { w: "flight", node: <Plane s={70} /> }, { w: "needed", hl: true }]} />
    </Top>
    <Arrive at={b(6) + 0.25} y={650}>
      <CheckList label="HONG KONG COMPANY" title="Start from your phone" rows={[[L[6][0] + 0.6, "Send passport + proof of address"], [at(W, "Start", L[6][0]), "Sign online"], [at(W, "phone", L[6][0]), "Documents sent to you"]]} />
    </Arrive>
    <Arrive at={L[7][0]} y={1270} from="scale"><Pill bg={B.red} color="#fff" glow size={44} icon={<ChatIcon s={44} />}>Message us on WhatsApp</Pill></Arrive>
  </>
);

export const F3: MixDef = {
  id: "f-buyers-china",
  vo: "f26/f3.mp3",
  voEnd: VOEND3,
  words: W,
  hook: { eyebrow: "BUYERS IN CHINA", head: ["Why", "buyers", "in", { w: "China", node: <Flag h={52} /> }, "open", "a", { w: "Hong", hl: true }, { w: "Kong", hl: true, node: <HKFlag h={52} /> }, "company"], until: L[0][1], y: 330, size: 72 },
  segs: [
    { kind: "video", clip: V("visitors"), from: 0, to: b(1), zoom: [1.0, 1.08] },
    { kind: "video", clip: V("sign"), from: b(1), to: b(2), beats: [
      { at: at(W, "office", L[1][0]) - 0.1, until: b(2) - 0.2, y: 1250, from: "bottom", node: <Pill size={44} icon={<Pin s={42} />}>Our office · Guangzhou <Flag h={38} /></Pill> },
    ] },
    { kind: "motion", from: b(2), to: b(3), C: SInv },
    { kind: "motion", from: b(3), to: b(4), C: SPay },
    { kind: "motion", from: b(4), to: b(5), C: SSell },
    { kind: "video", clip: V("file_work"), from: b(5), to: b(6), beats: [
      { at: at(W, "prepare", L[5][0]) - 0.1, until: b(6) - 0.2, y: 1120, from: "left", node: <Pill size={42} icon={<Doc s={40} />}>File prepared</Pill> },
      { at: at(W, "register", L[5][0]) - 0.1, until: b(6) - 0.2, y: 1230, from: "right", node: <Pill bg={B.red} color="#fff" glow size={42} icon={<HKFlag h={40} />}>Company registered</Pill> },
      { at: at(W, "send", L[5][0]) - 0.1, until: b(6) - 0.2, y: 1340, from: "left", node: <Pill size={42} icon={<Check s={40} />}>Documents sent to you</Pill> },
    ] },
    { kind: "motion", from: b(6), to: +(L[7][1] + 0.15).toFixed(3), C: SPhone },
  ],
  ctaLine: <>Your {hlSpan("Hong Kong")} base.</>,
};
