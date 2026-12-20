/** P3 pinned reel "China company + visa": real Guangzhou footage (office, tax bureau, visa client) + motion. */
import React from "react";
import { B, Check, Eyebrow, Flag, HKFlag, KHead } from "../v4/brand";
import { Arrive, hlSpan, Pill } from "../v5/lib";
import { ChatIcon } from "../v7/talk";
import { MediaCard, MixDef, Tile, Top } from "../v13/mix";
import { Doc, Pin } from "../v13/parts";
import { L3 as L, VOEND3, W3 as W } from "./timing";
import { at, bound, CheckList, ServiceCard } from "./util";

const b = (i: number) => bound(L, i);

const SFile: React.FC = () => (
  <>
    <Top y={350}>
      <Eyebrow at={b(2)}>YOUR CHINA COMPANY</Eyebrow>
      <div style={{ height: 24 }} />
      <KHead at={b(2) + 0.02} size={92} words={["We", "prepare", "it", { w: "with", hl: true }, { w: "you", hl: true, node: <Flag h={60} /> }]} />
    </Top>
    <Arrive at={L[2][0] + 0.15} y={730}>
      <CheckList label="REGISTRATION FILE" title="Your project, step by step" rows={[[at(W, "review", L[2][0]), "Project reviewed"], [at(W, "project", L[2][0]) + 0.2, "City & structure"], [at(W, "prepare", L[2][0]), "Business scope"], [at(W, "registration", L[2][0]), "Registration file ready"]]} />
    </Arrive>
  </>
);

const SLicence: React.FC = () => (
  <>
    <Top y={330}>
      <Eyebrow at={b(3)}>ISSUED</Eyebrow>
      <div style={{ height: 24 }} />
      <KHead at={b(3) + 0.02} size={92} words={["Licence", "&", { w: "seals", hl: true }]} />
    </Top>
    <MediaCard at={at(W, "licence", L[3][0]) - 0.2} x={320} y={640} w={430} h={580} rot={-4} src="x22/img/licence.jpg" label="营业执照" />
    <MediaCard at={at(W, "seals", L[3][0]) - 0.2} x={760} y={700} w={430} h={580} rot={4} src="x22/img/seals.jpg" label="公章" />
  </>
);

const SAudit: React.FC = () => (
  <>
    <Top y={350}>
      <Eyebrow at={b(5)}>EVERY YEAR</Eyebrow>
      <div style={{ height: 24 }} />
      <KHead at={b(5) + 0.02} size={92} words={["We", "stay", "by", "your", { w: "side", hl: true }]} />
    </Top>
    <Arrive at={L[5][0] + 0.2} y={720}>
      <CheckList label="MAINLAND CHINA" title={<span style={{ display: "flex", alignItems: "center", gap: 16 }}>Yearly follow-up <Flag h={40} /></span>} rows={[[at(W, "coordinate", L[5][0]), "Accounts coordinated"], [at(W, "audit", L[5][0]), "Annual audit"], [at(W, "filings", L[5][0]), "Annual filings"]]} />
    </Arrive>
  </>
);

const SVisa: React.FC = () => (
  <>
    <Top y={330}>
      <Eyebrow at={b(6)}>CHINA VISAS</Eyebrow>
      <div style={{ height: 24 }} />
      <KHead at={b(6) + 0.02} size={92} words={["Need", "a", { w: "visa?", hl: true, node: <Flag h={60} /> }]} />
    </Top>
    <Arrive at={at(W, "business", L[6][0]) - 0.15} y={680} from="right"><ServiceCard icon={<Tile><Flag h={44} /></Tile>} label="M VISA" title="Business" doneAt={at(W, "tourism", L[6][0])} /></Arrive>
    <Arrive at={at(W, "tourism", L[6][0]) - 0.15} y={880} from="left"><ServiceCard icon={<Tile><Flag h={44} /></Tile>} label="L VISA" title="Tourism" doneAt={at(W, "family", L[6][0])} /></Arrive>
    <Arrive at={at(W, "family", L[6][0]) - 0.15} y={1080} from="right"><ServiceCard icon={<Tile><Flag h={44} /></Tile>} label="Q / S VISA" title="Family" doneAt={L[6][1] - 0.05} /></Arrive>
  </>
);

export const P3: MixDef = {
  id: "pin-china",
  vo: "x22/p3.mp3",
  voEnd: VOEND3,
  words: W,
  hook: { eyebrow: "MAINLAND CHINA", head: ["A", "company", "in", { w: "China", hl: true, node: <Flag h={54} /> }, "or", "a", { w: "visa?", hl: true }], until: L[0][1] },
  segs: [
    { kind: "video", clip: "x22/tax_street.mp4", from: 0, to: b(1), zoom: [1.0, 1.06] },
    { kind: "video", clip: "x22/sign.mp4", from: b(1), to: b(2), beats: [
      { at: L[1][0] + 0.1, until: b(2) - 0.15, y: 1000, from: "left", node: <Pill size={42} icon={<Check s={38} />}>On the ground</Pill> },
      { at: at(W, "guangzhou", L[1][0]) - 0.1, until: b(2) - 0.15, y: 1120, from: "right", node: <Pill size={42} icon={<Pin s={40} />}>Luminos office · Guangzhou <Flag h={34} /></Pill> },
    ] },
    { kind: "motion", from: b(2), to: b(3), C: SFile },
    { kind: "motion", from: b(3), to: b(4), C: SLicence },
    { kind: "video", clip: "x22/tax_hall.mp4", from: b(4), to: b(5), beats: [
      { at: at(W, "tax", L[4][0]), until: b(5) - 0.15, y: 880, from: "left", node: <Pill size={42} icon={<Doc s={38} />}>Tax registration</Pill> },
      { at: at(W, "office", L[4][0]) - 0.1, until: b(5) - 0.15, y: 1000, from: "right", node: <Pill size={40} icon={<Pin s={38} />}>Tax office · Guangzhou <Flag h={32} /></Pill> },
      { at: at(W, "invoice", L[4][0]) - 0.1, until: b(5) - 0.15, y: 1120, from: "scale", boom: true, node: <Pill bg={B.red} color="#fff" glow size={42} icon={<Check s={38} c="#fff" />}>Ready to invoice</Pill> },
    ] },
    { kind: "motion", from: b(5), to: b(6), C: SAudit },
    { kind: "motion", from: b(6), to: b(7), C: SVisa },
    { kind: "video", clip: "x22/visa_client.mp4", from: b(7), to: b(8), beats: [
      { at: at(W, "which", L[7][0]), until: b(8) - 0.15, y: 1000, from: "left", node: <Pill size={42} icon={<Check s={38} />}>The right visa</Pill> },
      { at: at(W, "documents", L[7][0]) - 0.1, until: b(8) - 0.15, y: 1120, from: "right", node: <Pill bg={B.red} color="#fff" glow size={42} icon={<Doc s={38} c="#fff" />}>Your document list</Pill> },
    ] },
    { kind: "photo", src: "x22/img/lina-wall.jpg", from: b(8), to: b(9), kb: [0, 0, 1.04, 0, -30, 1.12], beats: [
      { at: at(W, "china", L[8][0]) - 0.1, until: b(9) - 0.15, y: 940, from: "left", node: <Pill size={42} icon={<Flag h={34} />}>China</Pill> },
      { at: at(W, "hong", L[8][0]) - 0.1, until: b(9) - 0.15, y: 1060, from: "right", node: <Pill size={42} icon={<HKFlag h={34} />}>Hong Kong</Pill> },
      { at: L[8][1] - 0.3, until: b(9) - 0.15, y: 1180, from: "scale", boom: true, node: <Pill bg={B.red} color="#fff" glow size={44} icon={<Check s={40} c="#fff" />}>One team</Pill> },
    ] },
    { kind: "video", clip: "x22/wall_wave.mp4", from: b(9), to: +(L[9][1] + 0.15).toFixed(3), beats: [
      { at: L[9][0] + 0.05, until: L[9][1], y: 1060, from: "bottom", node: <Pill bg={B.red} color="#fff" glow size={42} icon={<ChatIcon s={42} />}>Message us on WhatsApp</Pill> },
    ] },
  ],
  ctaLine: <>{hlSpan("China")} company & visa. One team.</>,
};
