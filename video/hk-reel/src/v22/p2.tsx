/** P2 pinned reel "Hong Kong company": the 4 steps with Luminos, real kit footage, yearly renewal. */
import React from "react";
import { B, Card, Check, HKFlag, Small } from "../v4/brand";
import { Arrive, hlSpan, Pill } from "../v5/lib";
import { ChatIcon } from "../v7/talk";
import { MixDef, Num, Tile } from "../v13/mix";
import { CertCard, Doc, Globe, Home, StepHead } from "../v13/parts";
import { Eyebrow, KHead } from "../v4/brand";
import { Top } from "../v13/mix";
import { L2 as L, VOEND2, W2 as W } from "./timing";
import { at, bound, CheckList, Up } from "./util";

const b = (i: number) => bound(L, i);

const S1: React.FC = () => (
  <>
    <StepHead at={b(2)} n="1" eyebrow="STEP ONE" words={["Send", "your", "documents", { w: "online", hl: true }]} />
    <Up at={at(W, "passport", L[2][0]) - 0.1} y={800} label="Passport" icon={<Doc s={40} />} />
    <Up at={at(W, "proof", L[2][0]) - 0.1} y={1010} label="Proof of address" icon={<Home s={40} />} />
  </>
);

const S2: React.FC = () => (
  <>
    <StepHead at={b(3)} n="2" eyebrow="STEP TWO" words={["We", "check", "&", { w: "file", hl: true }]} />
    <Arrive at={at(W, "name", L[3][0]) - 0.2} y={790}>
      <Card style={{ width: 880, padding: "24px 32px", display: "flex", gap: 22, alignItems: "center" }}>
        <Tile><HKFlag h={36} /></Tile>
        <div>
          <Small>NAME CHECK</Small>
          <div style={{ fontSize: 40, fontWeight: 600, letterSpacing: "-0.02em", marginTop: 2 }}>YOUR BRAND LIMITED <span style={{ color: B.green }}>· available</span></div>
        </div>
      </Card>
    </Arrive>
    <Arrive at={at(W, "companies", L[3][0]) - 0.1} y={1030} from="scale"><Pill bg={B.red} color="#fff" glow size={42} icon={<HKFlag h={36} />}>Filed with the Companies Registry</Pill></Arrive>
  </>
);

const S3: React.FC = () => (
  <>
    <StepHead at={b(4)} n="3" eyebrow="STEP THREE" words={["Your", "company", { w: "exists", hl: true }]} />
    <Arrive at={L[4][0] + 0.2} y={720}><div style={{ transform: "scale(0.84)", transformOrigin: "top center" }}><CertCard stampAt={at(W, "issued", L[4][0])} stamp="ISSUED ✓" /></div></Arrive>
    <Arrive at={at(W, "business", L[4][0]) - 0.05} y={1290} from="left"><Pill size={38} icon={<Check s={34} />}>+ Business Registration</Pill></Arrive>
  </>
);

const SYear: React.FC = () => (
  <>
    <Top y={350}>
      <Eyebrow at={b(7)}>EVERY YEAR</Eyebrow>
      <div style={{ height: 24 }} />
      <KHead at={b(7) + 0.02} size={92} words={["We", "handle", "it", { w: "for", hl: true }, { w: "you", hl: true }]} />
    </Top>
    <Arrive at={L[7][0] + 0.2} y={720}>
      <CheckList label="YOUR HONG KONG COMPANY" title="Yearly follow-up" rows={[[at(W, "renewal", L[7][0]), "Business Registration renewal"], [at(W, "filings", L[7][0]), "Annual return"], [at(W, "filings", L[7][0]) + 0.45, "Filings & reminders"]]} />
    </Arrive>
  </>
);

export const P2: MixDef = {
  id: "pin-hong-kong",
  vo: "x22/p2.mp3",
  voEnd: VOEND2,
  words: W,
  hook: { eyebrow: "HONG KONG COMPANY", head: ["A", "company", "in", { w: "Hong", hl: true }, { w: "Kong", hl: true, node: <HKFlag h={54} /> }, "without", "flying", "there"], until: L[0][1] },
  segs: [
    { kind: "photo", src: "x22/img/hk-skyline.jpg", from: 0, to: b(2), kb: [0, 0, 1.0, -60, 0, 1.1], beats: [
      { at: L[1][0], until: b(2) - 0.15, y: 1040, from: "scale", node: <Pill bg={B.red} color="#fff" glow size={44} icon={<Check s={40} c="#fff" />}>How it works with Luminos</Pill> },
    ] },
    { kind: "motion", from: b(2), to: b(3), C: S1 },
    { kind: "motion", from: b(3), to: b(4), C: S2 },
    { kind: "motion", from: b(4), to: b(5), C: S3 },
    { kind: "video", clip: "x22/box_lift.mp4", from: b(5), to: b(6), beats: [
      { at: L[5][0] + 0.05, until: b(6) - 0.2, y: 900, from: "left", node: <Pill size={42} icon={<Num n="4" s={54} />}>Your company kit</Pill> },
      { at: at(W, "seals", L[5][0]), until: b(6) - 0.2, y: 1030, from: "right", node: <Pill size={40} icon={<Check s={36} />}>Seals</Pill> },
      { at: at(W, "registers", L[5][0]), until: b(6) - 0.2, y: 1150, from: "left", node: <Pill size={40} icon={<Check s={36} />}>Registers</Pill> },
    ] },
    { kind: "photo", src: "x22/img/hsbc.jpg", from: b(6), to: b(7), kb: [0, 0, 1.04, 0, -30, 1.14], beats: [
      { at: at(W, "business", L[6][0]), until: b(7) - 0.2, y: 960, from: "left", node: <Pill size={42} icon={<Check s={38} />}>Business account support</Pill> },
      { at: at(W, "paid", L[6][0]) - 0.1, until: b(7) - 0.2, y: 1080, from: "right", boom: true, node: <Pill bg={B.red} color="#fff" glow size={42} icon={<Globe s={40} />}>Get paid worldwide</Pill> },
    ] },
    { kind: "motion", from: b(7), to: b(8), C: SYear },
    { kind: "video", clip: "x22/desk_read.mp4", from: b(8), to: b(9), beats: [
      { at: L[8][0] + 0.1, until: b(9) - 0.15, y: 1000, from: "scale", boom: true, node: <Pill bg={B.red} color="#fff" glow size={44} icon={<HKFlag h={36} />}>Done remotely ✓</Pill> },
    ] },
    { kind: "video", clip: "x22/box_thumb.mp4", from: b(9), to: +(L[9][1] + 0.15).toFixed(3), beats: [
      { at: L[9][0] + 0.05, until: L[9][1], y: 1060, from: "bottom", node: <Pill bg={B.red} color="#fff" glow size={42} icon={<ChatIcon s={42} />}>Message us on WhatsApp</Pill> },
    ] },
  ],
  ctaLine: <>Your {hlSpan("Hong Kong")} company, remotely.</>,
};
