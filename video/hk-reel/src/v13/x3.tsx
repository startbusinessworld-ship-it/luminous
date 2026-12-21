/** X3 "What the bank wants to see": KYC file prep. Real footage (team at work, product wall) + motion bank cards. */
import React from "react";
import { B, Card, Check, Eyebrow, HKFlag, KHead, Small } from "../v4/brand";
import { Arrive, BankIcon, hlSpan, Pill, Row } from "../v5/lib";
import { ChatIcon } from "../v7/talk";
import { MediaCard, MixDef, Tile, Top } from "./mix";
import { CertCard, Doc, Globe } from "./parts";
import { W3 } from "./words3";

const Mag: React.FC<{ s?: number }> = ({ s = 44 }) => (
  <svg width={s} height={s} viewBox="0 0 24 24"><circle cx={10} cy={10} r={6.5} fill="none" stroke="#fff" strokeWidth={2.4} /><path d="M15 15 L21 21" stroke="#fff" strokeWidth={2.6} strokeLinecap="round" /></svg>
);

const SNot: React.FC = () => (
  <>
    <Top y={340}>
      <Eyebrow at={4.1}>BANK REVIEW</Eyebrow>
      <div style={{ height: 24 }} />
      <KHead at={4.12} size={84} words={["Your", "certificate", "is", "not", { w: "enough", hl: true }]} />
    </Top>
    <Arrive at={4.6} y={760}><div style={{ transform: "scale(0.78)", transformOrigin: "top center", opacity: 0.9 }}><CertCard stampAt={99} /></div></Arrive>
    <Arrive at={6.72} y={1180} from="scale"><Pill bg={B.red} color="#fff" glow size={42} icon={<Mag s={40} />}>They want to understand your business</Pill></Arrive>
  </>
);

const Q: React.FC<{ at: number; y: number; text: string }> = ({ at, y, text }) => (
  <Arrive at={at} y={y} from="left">
    <Card style={{ width: 880, padding: "24px 30px", display: "flex", gap: 22, alignItems: "center" }}>
      <BankIcon s={68} />
      <div>
        <Small color={B.red}>THE BANK ASKS</Small>
        <div style={{ fontSize: 40, fontWeight: 600, letterSpacing: "-0.02em", marginTop: 4 }}>{text}</div>
      </div>
    </Card>
  </Arrive>
);
const SQ: React.FC = () => (
  <>
    <Top y={340}>
      <Eyebrow at={8.35}>KNOW YOUR CUSTOMER</Eyebrow>
      <div style={{ height: 24 }} />
      <KHead at={8.36} size={92} words={["3", { w: "questions", hl: true }]} />
    </Top>
    <Q at={8.4} y={640} text="What do you sell?" />
    <Q at={9.44} y={850} text="Who are your clients and suppliers?" />
    <Q at={11.28} y={1060} text="Where does the money come from?" />
  </>
);

const SFile: React.FC = () => (
  <>
    <Top y={330}>
      <Eyebrow at={12.75}>HAVE THIS READY</Eyebrow>
    </Top>
    <MediaCard at={12.8} y={420} w={620} h={520} src="x/desk_read.mp4" video segFrom={12.7} rot={-2} label="LUMINOS TEAM AT WORK" />
    <Arrive at={13.0} y={1010}>
      <Card style={{ width: 880, padding: "16px 40px" }}>
        <Row at={13.12} l={<><Doc s={36} /> Invoices</>} r={<Check s={36} />} size={36} />
        <Row at={14.12} l={<><Doc s={36} /> Contracts</>} r={<Check s={36} />} size={36} />
        <Row at={14.64} l={<><Globe s={36} /> Website</>} r={<Check s={36} />} size={36} last />
      </Card>
    </Arrive>
  </>
);

const SFinal: React.FC = () => (
  <>
    <Top y={360}>
      <Eyebrow at={21.95}>GOOD TO KNOW</Eyebrow>
      <div style={{ height: 24 }} />
      <KHead at={21.96} size={92} words={["The", "final", "decision", "is", "the", { w: "bank's", hl: true }]} />
    </Top>
    <Arrive at={22.6} y={860}>
      <Card style={{ width: 860, padding: "30px 36px", display: "flex", gap: 24, alignItems: "center" }}>
        <BankIcon s={80} />
        <div>
          <Small>NO AGENT CAN PROMISE AN ACCOUNT</Small>
          <div style={{ fontSize: 38, fontWeight: 600, letterSpacing: "-0.02em", marginTop: 6 }}>Each bank approves its own clients</div>
        </div>
      </Card>
    </Arrive>
    <Arrive at={24.48} y={1150} from="scale"><Pill bg={B.red} color="#fff" glow size={46} icon={<Check s={40} c="#fff" />}>Preparation is everything</Pill></Arrive>
  </>
);

export const X3: MixDef = {
  id: "bank-file",
  vo: "x/x3.mp3",
  voEnd: 28.88,
  words: W3,
  hook: { eyebrow: "AFTER YOUR COMPANY", head: ["Now", "the", { w: "bank", hl: true }, "wants", "to", { w: "know", hl: true }, { w: "you", node: <HKFlag h={54} /> }], until: 3.85 },
  segs: [
    { kind: "photo", src: "x/img/IMG_E8196.jpg", from: 0, to: 3.95, kb: [0, 0, 1.0, 0, -20, 1.1] },
    { kind: "motion", from: 3.95, to: 8.3, C: SNot },
    { kind: "motion", from: 8.3, to: 12.7, C: SQ },
    { kind: "motion", from: 12.7, to: 17.75, C: SFile },
    { kind: "video", clip: "x/bank_wall2.mp4", from: 17.75, to: 21.9, beats: [
      { at: 17.84, until: 21.7, y: 960, from: "left", node: <Pill size={42} icon={<Tile s={52}><Check s={34} /></Tile>}>We help you prepare the file</Pill> },
      { at: 20.16, until: 21.7, y: 1090, from: "right", node: <Pill bg={B.red} color="#fff" glow size={42} icon={<BankIcon s={46} bg="rgba(255,255,255,0.18)" />}>Right bank or business account</Pill> },
    ] },
    { kind: "motion", from: 21.9, to: 26.35, C: SFinal },
    { kind: "video", clip: "x/wall_talk3.mp4", from: 26.35, to: 29.0, beats: [
      { at: 26.4, until: 28.85, y: 1060, from: "bottom", node: <Pill bg={B.red} color="#fff" glow size={42} icon={<ChatIcon s={42} />}>Message us on WhatsApp</Pill> },
    ] },
  ],
  ctaLine: <>Get your {hlSpan("bank file")} ready.</>,
};
