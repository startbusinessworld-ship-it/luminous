/** X4 "From one WhatsApp message to your HK company": 5-step journey, real footage for steps 3 and 5. */
import React from "react";
import { B, Card, Check, Cross, HKFlag, Small, useT } from "../v4/brand";
import { interpolate } from "remotion";
import { clamp } from "../v4/brand";
import { Arrive, hlSpan, Pill } from "../v5/lib";
import { ChatIcon } from "../v7/talk";
import { MixDef, Num, Tile } from "./mix";
import { Bubble, CertCard, Doc, Home, Plane, StepHead } from "./parts";
import { W4 } from "./words4";

const S1: React.FC = () => (
  <>
    <StepHead at={5.12} n="1" eyebrow="STEP ONE" words={["You", "message", { w: "us", hl: true }]} />
    <Bubble at={6.36} me y={760}>Hi! I sell clothes online. I'd like a Hong Kong company 👋</Bubble>
    <Bubble at={7.6} y={1010}>Welcome! Tell us about your business, we'll set it all up 🙌</Bubble>
  </>
);

const Up: React.FC<{ at: number; label: string; y: number; icon: React.ReactNode }> = ({ at, label, y, icon }) => {
  const { t } = useT();
  const p = interpolate(t, [at + 0.3, at + 1.4], [0, 1], clamp);
  return (
    <Arrive at={at} y={y}>
      <Card style={{ width: 880, padding: "24px 30px" }}>
        <div style={{ display: "flex", gap: 22, alignItems: "center" }}>
          <Tile>{icon}</Tile>
          <div style={{ flex: 1 }}>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <div style={{ fontSize: 38, fontWeight: 600, letterSpacing: "-0.02em" }}>{label}</div>
              <div style={{ opacity: p >= 1 ? 1 : 0 }}><Check s={40} /></div>
            </div>
            <div style={{ height: 12, borderRadius: 6, background: B.soft, marginTop: 14, overflow: "hidden" }}>
              <div style={{ height: "100%", width: `${p * 100}%`, background: `linear-gradient(90deg, ${B.red}, ${B.pink})` }} />
            </div>
          </div>
        </div>
      </Card>
    </Arrive>
  );
};
const S2: React.FC = () => (
  <>
    <StepHead at={8.56} n="2" eyebrow="STEP TWO" words={["Send", "your", "documents", { w: "online", hl: true }]} />
    <Up at={10.24} y={800} label="Passport" icon={<Doc s={40} />} />
    <Up at={10.72} y={1010} label="Proof of address" icon={<Home s={40} />} />
  </>
);

const S4: React.FC = () => (
  <>
    <StepHead at={16.48} n="4" eyebrow="STEP FOUR" words={[{ w: "Hong", hl: true }, { w: "Kong", hl: true }, "issues", "your", "certificates"]} size={80} />
    <Arrive at={17.2} y={790}><div style={{ transform: "scale(0.86)", transformOrigin: "top center" }}><CertCard stampAt={18.64} stamp="ISSUED ✓" /></div></Arrive>
  </>
);

const SHome: React.FC = () => (
  <>
    <div style={{ position: "absolute", left: 0, right: 0, top: 560, display: "flex", flexDirection: "column", alignItems: "center", gap: 60 }}>
      <Arrive at={22.64} y={0} from="scale">
        <div style={{ width: 260, height: 260, borderRadius: 130, background: "rgba(255,255,255,0.08)", border: "2px solid rgba(255,255,255,0.18)", display: "grid", placeItems: "center", boxShadow: "0 0 80px rgba(211,9,50,0.3)" }}><Home s={150} c="#fff" /></div>
      </Arrive>
    </div>
    <Arrive at={23.2} y={940} from="left"><Pill size={44} icon={<Plane s={40} />}>No flight</Pill></Arrive>
    <Arrive at={23.5} y={1070} from="right"><Pill bg={B.red} color="#fff" glow size={46} icon={<Cross s={40} c="#fff" />}>You never left home</Pill></Arrive>
  </>
);

export const X4: MixDef = {
  id: "journey",
  vo: "x/x4.mp3",
  voEnd: 27.28,
  words: W4,
  hook: { eyebrow: "THE WHOLE JOURNEY", head: ["From", "1", { w: "WhatsApp", hl: true }, "to", "your", "Hong", "Kong", { w: "company", node: <HKFlag h={54} /> }], until: 4.85 },
  segs: [
    { kind: "video", clip: "x/wall_present.mp4", from: 0, to: 5.0, zoom: [1.0, 1.06] },
    { kind: "motion", from: 5.0, to: 8.5, C: S1 },
    { kind: "motion", from: 8.5, to: 12.65, C: S2 },
    { kind: "video", clip: "x/desk_read.mp4", from: 12.65, to: 16.4, beats: [
      { at: 12.72, until: 16.2, y: 940, from: "left", node: <Pill size={42} icon={<Num n="3" s={54} />}>We prepare the forms</Pill> },
      { at: 14.24, until: 16.2, y: 1080, from: "bottom", node: <Card style={{ width: 820, padding: "20px 30px", display: "flex", gap: 20, alignItems: "center" }}><Tile><HKFlag h={36} /></Tile><div><Small>NAME CHECK</Small><div style={{ fontSize: 38, fontWeight: 600, letterSpacing: "-0.02em", marginTop: 2 }}>YOUR BRAND LIMITED <span style={{ color: B.green }}>· available</span></div></div></Card> },
    ] },
    { kind: "motion", from: 16.4, to: 19.65, C: S4 },
    { kind: "video", clip: "x/box_talk.mp4", from: 19.65, to: 22.6, beats: [
      { at: 19.76, until: 22.4, y: 1000, from: "left", node: <Pill size={42} icon={<Num n="5" s={54} />}>Your company kit is ready</Pill> },
    ] },
    { kind: "motion", from: 22.6, to: 24.45, C: SHome },
    { kind: "video", clip: "x/office_wide.mp4", from: 24.45, to: 27.4, beats: [
      { at: 24.5, until: 25.6, y: 1040, from: "scale", node: <Pill size={44} icon={<Num n="1" s={54} />}>Ready for step one?</Pill> },
      { at: 25.68, until: 27.25, y: 1040, from: "bottom", node: <Pill bg={B.red} color="#fff" glow size={42} icon={<ChatIcon s={42} />}>Message us on WhatsApp</Pill> },
    ] },
  ],
  ctaLine: <>Step one: {hlSpan("say hi")}.</>,
};
