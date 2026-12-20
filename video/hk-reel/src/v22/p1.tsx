/** P1 pinned reel "Meet Luminos": real team, office and documents + the 3 services + real client reviews. */
import React from "react";
import { B, Card, Check, Cross, Eyebrow, Flag, HKFlag, KHead, Small } from "../v4/brand";
import { Arrive, hlSpan, Pill } from "../v5/lib";
import { ChatIcon } from "../v7/talk";
import { MixDef, Tile, Top } from "../v13/mix";
import { Doc, Pin } from "../v13/parts";
import { L1 as L, VOEND1, W1 as W } from "./timing";
import { at, bound, Review, ServiceCard } from "./util";

const b = (i: number) => bound(L, i);

const SWeb: React.FC = () => (
  <>
    <Top y={360}>
      <Eyebrow at={b(2)}>WHO WE ARE</Eyebrow>
      <div style={{ height: 24 }} />
      <KHead at={b(2) + 0.02} size={96} words={["Not", "just", "a", { w: "website", hl: true }]} />
    </Top>
    <Arrive at={L[2][0] + 0.2} y={760}>
      <Card style={{ width: 860, padding: 0, overflow: "hidden" }}>
        <div style={{ display: "flex", gap: 10, padding: "18px 24px", background: B.soft }}>
          {["#FF5F57", "#FEBC2E", "#28C840"].map((c) => <div key={c} style={{ width: 18, height: 18, borderRadius: 9, background: c }} />)}
          <div style={{ marginLeft: 18, fontSize: 24, color: B.muted }}>luminoscorp.com</div>
        </div>
        <div style={{ padding: "34px 34px 40px", display: "flex", alignItems: "center", gap: 24 }}>
          <Tile><Cross s={44} /></Tile>
          <div style={{ fontSize: 40, fontWeight: 600, letterSpacing: "-0.02em" }}>A form and a chatbot?</div>
        </div>
      </Card>
    </Arrive>
    <Arrive at={L[2][1] - 0.35} y={1130} from="scale"><Pill bg={B.red} color="#fff" glow size={44} icon={<Check s={40} c="#fff" />}>People you can meet</Pill></Arrive>
  </>
);

const SServ: React.FC = () => (
  <>
    <Top y={330}>
      <Eyebrow at={b(4)}>WHAT WE DO</Eyebrow>
      <div style={{ height: 24 }} />
      <KHead at={b(4) + 0.02} size={92} words={["3", "services,", { w: "1", hl: true }, { w: "team", hl: true }]} />
    </Top>
    <Arrive at={at(W, "Hong", L[4][0]) - 0.1} y={700} from="right"><ServiceCard icon={<HKFlag h={64} />} label="HONG KONG" title="Company formation" doneAt={L[4][1] - 0.1} /></Arrive>
    <Arrive at={at(W, "mainland", L[5][0]) - 0.1} y={900} from="left"><ServiceCard icon={<Flag h={64} />} label="MAINLAND CHINA" title="Company formation" doneAt={L[5][1] - 0.1} /></Arrive>
    <Arrive at={at(W, "business", L[6][0]) - 0.1} y={1100} from="right"><ServiceCard icon={<Tile bg="#FDE8EC"><Doc s={44} /></Tile>} label="CHINA" title="Business visa" doneAt={L[6][1] - 0.1} /></Arrive>
  </>
);

const SReviews: React.FC = () => (
  <>
    <Top y={320}>
      <Eyebrow at={b(9)}>REAL CLIENT REVIEWS</Eyebrow>
      <div style={{ height: 24 }} />
      <KHead at={b(9) + 0.02} size={88} words={["Our", "clients", "say", "it", { w: "best", hl: true }]} />
    </Top>
    <Arrive at={L[10][0] - 0.25} y={590} from="right" rot={3}><Review name="Clem" initials="CL" country="United Arab Emirates" title="Good service" text="Very happy to work with them, fast and honest team. Thank you" /></Arrive>
    <Arrive at={L[11][0] - 0.25} y={865} from="left" rot={-3}><Review name="Anthony" initials="AP" country="France" title="Expérience fluide" text="Expérience fluide, sérieux et pro ! Je recommande 🔥" /></Arrive>
    <Arrive at={L[11][0] + 0.9} y={1140} from="right" rot={3}><Review name="Mohamed" initials="ME" country="Singapore" title="Bonne expérience" text="Service rapide et sans problème. Je recommande à tous mes amis." /></Arrive>
  </>
);

export const P1: MixDef = {
  id: "pin-luminos",
  vo: "x22/p1.mp3",
  voEnd: VOEND1,
  words: W,
  hook: { eyebrow: "MEET LUMINOS · 徕米诺", head: ["Who's", "really", "behind", "your", { w: "company?", hl: true }], until: L[1][1] },
  segs: [
    { kind: "video", clip: "x22/office_pan.mp4", from: 0, to: b(2), zoom: [1.0, 1.05] },
    { kind: "motion", from: b(2), to: b(3), C: SWeb },
    { kind: "video", clip: "x22/wall_present.mp4", from: b(3), to: b(4), beats: [
      { at: at(W, "real", L[3][0]), until: b(4) - 0.2, y: 960, from: "left", node: <Pill size={42} icon={<Check s={38} />}>A real team</Pill> },
      { at: at(W, "office", L[3][0]) - 0.1, until: b(4) - 0.2, y: 1080, from: "right", node: <Pill size={42} icon={<Pin s={40} />}>Our office · Guangzhou <Flag h={34} /></Pill> },
    ] },
    { kind: "motion", from: b(4), to: b(7), C: SServ },
    { kind: "video", clip: "x22/box_lift.mp4", from: b(7), to: b(9), beats: [
      { at: at(W, "certificates", L[7][0]), until: b(9) - 0.2, y: 900, from: "left", node: <Pill size={40} icon={<Doc s={38} />}>Certificates</Pill> },
      { at: at(W, "seals", L[7][0]), until: b(9) - 0.2, y: 1010, from: "right", node: <Pill size={40} icon={<Check s={36} />}>Company seals</Pill> },
      { at: at(W, "kit", L[7][0]), until: b(9) - 0.2, y: 1120, from: "left", node: <Pill size={40} icon={<Check s={36} />}>Company kit</Pill> },
      { at: at(W, "sent", L[8][0]), until: b(9) - 0.2, y: 1240, from: "scale", boom: true, node: <Pill bg={B.red} color="#fff" glow size={42} icon={<Check s={38} c="#fff" />}>Sent to you</Pill> },
    ] },
    { kind: "motion", from: b(9), to: b(12), C: SReviews },
    { kind: "photo", src: "x22/img/team-desks.jpg", from: b(12), to: b(13), kb: [0, 0, 1.04, 0, -30, 1.12], beats: [
      { at: L[12][0], until: b(13) - 0.2, y: 900, from: "left", node: <Pill size={44} icon={<Check s={40} />}>Real people</Pill> },
      { at: at(W, "real", L[12][0] + 0.5), until: b(13) - 0.2, y: 1020, from: "right", node: <Pill size={44} icon={<Check s={40} />}>Real documents</Pill> },
      { at: at(W, "real", L[12][0] + 1.4), until: b(13) - 0.2, y: 1140, from: "scale", boom: true, node: <Pill bg={B.red} color="#fff" glow size={44} icon={<Check s={40} c="#fff" />}>Real answers</Pill> },
    ] },
    { kind: "video", clip: "x22/wall_hi.mp4", from: b(13), to: +(L[13][1] + 0.15).toFixed(3), beats: [
      { at: L[13][0] + 0.05, until: L[13][1], y: 1060, from: "bottom", node: <Pill bg={B.red} color="#fff" glow size={42} icon={<ChatIcon s={42} />}>Message us on WhatsApp</Pill> },
    ] },
  ],
  ctaLine: <>Your {hlSpan("base")} in Asia.</>,
};
