/** X2 "5 checks before you pay a formation agent": real office/team footage as proof + motion checks. */
import React from "react";
import { B, Card, Check, Cross, Flag, HKFlag, useT } from "../v4/brand";
import { Arrive, hlSpan, Pill, Row, Strike } from "../v5/lib";
import { ChatIcon } from "../v7/talk";
import { MediaCard, MixDef, Num, Tile, Top } from "./mix";
import { Doc, Pin, StepHead, ZeroBlock } from "./parts";
import { KHead, Eyebrow, prog } from "../v4/brand";
import { W2 } from "./words2";

const S1: React.FC = () => (
  <>
    <StepHead at={4.96} n="1" eyebrow="CHECK ONE" words={["A", { w: "real", hl: true }, "office", "you", "can", "visit"]} />
    <MediaCard at={5.6} y={800} w={700} h={560} src="x/img/IMG_0440.jpg" rot={2} label="LUMINOS · GUANGZHOU" />
  </>
);

const S3: React.FC = () => {
  const { t } = useT();
  return (
    <>
      <StepHead at={13.56} n="3" eyebrow="CHECK THREE" words={["Official", "documents", "in", "your", { w: "hands", hl: true }]} size={80} />
      <MediaCard at={14.3} x={560} y={790} w={600} h={520} src="x/statutory.mp4" video segFrom={13.45} rot={-2} label="REAL CLIENT KIT" />
      <Arrive at={16.32} y={1330} from="right">
        <div style={{ position: "relative" }}>
          <Pill size={40} icon={<Doc s={38} />}>Just a PDF</Pill>
          <div style={{ position: "absolute", inset: 0 }}><Strike p={prog(t, 16.8, 17.2)} /></div>
        </div>
      </Arrive>
    </>
  );
};

const S4: React.FC = () => (
  <>
    <StepHead at={18.0} n="4" eyebrow="CHECK FOUR" words={["They", "tell", "you", "the", { w: "truth", hl: true }]} />
    <ZeroBlock at={20.0} zeroAt={20.1} noteAt={21.4} y={760} />
  </>
);

const S6: React.FC = () => (
  <>
    <Top y={360}>
      <Eyebrow at={28.15}>THE CHECKLIST</Eyebrow>
      <div style={{ height: 24 }} />
      <KHead at={28.16} size={92} words={[{ w: "Luminos", hl: true }, "ticks", "all", "five"]} />
    </Top>
    <Arrive at={28.4} y={720}>
      <Card style={{ width: 880, padding: "14px 40px" }}>
        <Row at={28.5} l="Real office you can visit" r={<Check s={36} />} size={34} />
        <Row at={28.7} l="Real team, not a chatbot" r={<Check s={36} />} size={34} />
        <Row at={28.9} l="Official documents" r={<Check s={36} />} size={34} />
        <Row at={29.1} l="Honest about tax" r={<Check s={36} />} size={34} />
        <Row at={29.3} l="Renewals & annual filings" r={<Check s={36} />} size={34} last />
      </Card>
    </Arrive>
    <Arrive at={30.16} y={1290} from="scale"><Pill bg={B.red} color="#fff" glow size={42} icon={<ChatIcon s={42} />}>Message us on WhatsApp</Pill></Arrive>
  </>
);

export const X2: MixDef = {
  id: "five-checks",
  vo: "x/x2.mp3",
  voEnd: 31.36,
  words: W2,
  hook: { eyebrow: "BEFORE YOU PAY ANYONE", head: [{ w: "5", hl: true }, { w: "checks", hl: true }, "before", "you", "open", "a", "Hong", "Kong", { w: "company", node: <HKFlag h={54} /> }], until: 4.8 },
  segs: [
    { kind: "video", clip: "x/office_wall.mp4", from: 0, to: 4.9, zoom: [1.0, 1.06] },
    { kind: "motion", from: 4.9, to: 7.45, C: S1 },
    { kind: "video", clip: "x/office_view.mp4", from: 7.45, to: 9.45, beats: [
      { at: 7.6, until: 9.3, y: 1040, from: "bottom", node: <Pill size={44} icon={<Pin s={42} />}>Our office · Guangzhou <Flag h={36} /></Pill> },
    ] },
    { kind: "video", clip: "x/wall_talk.mp4", from: 9.45, to: 13.45, beats: [
      { at: 9.6, until: 13.3, y: 960, from: "left", node: <Pill size={42} icon={<Num n="2" s={54} />}>A real team you can talk to</Pill> },
      { at: 11.92, until: 13.3, y: 1090, from: "right", boom: true, node: <Pill bg={B.red} color="#fff" glow size={42} icon={<Cross s={38} c="#fff" />}>Not just a chatbot</Pill> },
    ] },
    { kind: "motion", from: 13.45, to: 17.9, C: S3 },
    { kind: "motion", from: 17.9, to: 23.55, C: S4 },
    { kind: "photo", src: "x/img/NCBY8441.jpg", from: 23.55, to: 28.1, kb: [0, 0, 1.05, 20, -40, 1.15], beats: [
      { at: 23.65, until: 27.9, y: 940, from: "left", node: <Pill size={42} icon={<Num n="5" s={54} />}>Still there next year</Pill> },
      { at: 26.08, until: 27.9, y: 1070, from: "bottom", node: <Card style={{ width: 820, padding: "20px 30px", display: "flex", gap: 20, alignItems: "center" }}><Tile><HKFlag h={36} /></Tile><div style={{ fontSize: 36, fontWeight: 600, letterSpacing: "-0.02em" }}>Renewal + annual filings <span style={{ color: B.red }}>✓</span></div></Card> },
    ] },
    { kind: "motion", from: 28.1, to: 31.5, C: S6 },
  ],
  ctaLine: <>A {hlSpan("real team")} behind your company.</>,
};
