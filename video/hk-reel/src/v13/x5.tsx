/** X5 "Your suppliers are in China. So is our team.": Guangzhou office footage + motion payment card. */
import React from "react";
import { interpolate } from "remotion";
import { B, Card, Check, clamp, Eyebrow, Flag, HKFlag, KHead, Small, useT } from "../v4/brand";
import { Arrive, hlSpan, Pill, Row, USFlag } from "../v5/lib";
import { ChatIcon } from "../v7/talk";
import { MixDef, Tile, Top } from "./mix";
import { Pin } from "./parts";
import { W5 } from "./words5";

const SCity: React.FC = () => (
  <>
    <Top y={360}>
      <Eyebrow at={3.05}>WHY GUANGZHOU</Eyebrow>
      <div style={{ height: 24 }} />
      <KHead at={3.06} size={100} words={[{ w: "Guangzhou", hl: true, node: <Flag h={64} /> }]} />
    </Top>
    <Arrive at={4.4} y={760} from="left"><Pill size={44} icon={<Pin s={42} />}>City of the Canton Fair</Pill></Arrive>
    <Arrive at={5.6} y={900} from="right"><Pill size={44} icon={<Tile s={54}><span style={{ fontSize: 30 }}>🏭</span></Tile>}>Thousands of factories</Pill></Arrive>
    <Arrive at={7.2} y={1060} from="scale"><Pill bg={B.red} color="#fff" glow size={44} icon={<Check s={40} c="#fff" />}>Our office is here</Pill></Arrive>
  </>
);

const SPay: React.FC = () => {
  const { t } = useT();
  const cny = t > 12.84;
  const amt = interpolate(t, [10.5, 11.6], [0, 1], clamp);
  return (
    <>
      <Top y={340}>
        <Eyebrow at={8.9}>PAY YOUR SUPPLIERS</Eyebrow>
        <div style={{ height: 24 }} />
        <KHead at={8.92} size={88} words={["In", { w: "dollars", hl: true }, "or", "in", { w: "yuan", hl: true }]} />
      </Top>
      <Arrive at={9.4} y={700}>
        <Card style={{ width: 880, padding: "20px 40px 26px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 8 }}>
            <Small>NEW PAYMENT</Small>
            <div style={{ display: "flex", gap: 10, background: B.soft, borderRadius: 999, padding: 6 }}>
              {[["USD", <USFlag h={24} />], ["CNY", <Flag h={24} />]].map(([c, f], i) => {
                const on = (i === 1) === cny;
                return <div key={i} style={{ display: "flex", alignItems: "center", gap: 8, padding: "8px 18px", borderRadius: 999, background: on ? B.red : "transparent", color: on ? "#fff" : B.muted, fontSize: 26, fontWeight: 650 }}>{f}{c as string}</div>;
              })}
            </div>
          </div>
          <Row at={9.6} l={<>From <HKFlag h={28} /></>} r="Your HK company account" />
          <Row at={10.8} l={<>To <Flag h={28} /></>} r="Supplier · Guangzhou" />
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginTop: 24 }}>
            <span style={{ fontSize: 30, color: B.muted, fontWeight: 500 }}>Amount</span>
            <span style={{ fontSize: 64, fontWeight: 650, letterSpacing: "-0.03em" }}>{cny ? "¥" : "$"}{Math.round(amt * (cny ? 36000 : 5000)).toLocaleString("en-US")}</span>
          </div>
        </Card>
      </Arrive>
      <Arrive at={13.84} y={1240} from="scale"><Pill bg={B.red} color="#fff" glow size={42} icon={<Check s={38} c="#fff" />}>Account built for trade</Pill></Arrive>
    </>
  );
};

export const X5: MixDef = {
  id: "china-team",
  vo: "x/x5.mp3",
  voEnd: 26.32,
  words: W5,
  hook: { eyebrow: "LUMINOS · GUANGZHOU", head: ["Your", "suppliers", "are", "in", { w: "China", hl: true, node: <Flag h={54} /> }, "So", "is", "our", { w: "team", hl: true }], until: 2.85 },
  segs: [
    { kind: "video", clip: "x/office_pan.mp4", from: 0, to: 2.95, zoom: [1.0, 1.05] },
    { kind: "motion", from: 2.95, to: 7.15, C: SCity },
    { kind: "video", clip: "x/sign.mp4", from: 7.15, to: 8.85, beats: [
      { at: 7.3, until: 8.7, y: 1100, from: "bottom", node: <Pill size={42} icon={<Pin s={40} />}>Luminos office · Guangzhou <Flag h={34} /></Pill> },
    ] },
    { kind: "motion", from: 8.85, to: 15.3, C: SPay },
    { kind: "video", clip: "x/wall_talk2b.mp4", from: 15.3, to: 20.2, beats: [
      { at: 15.76, until: 20.0, y: 900, from: "left", node: <Pill size={40} icon={<Flag h={34} />}>Company in mainland China</Pill> },
      { at: 17.36, until: 20.0, y: 1010, from: "right", node: <Pill size={40} icon={<Check s={36} />}>Business visa</Pill> },
      { at: 18.76, until: 20.0, y: 1120, from: "scale", boom: true, node: <Pill bg={B.red} color="#fff" glow size={42} icon={<Check s={38} c="#fff" />}>Our team handles it</Pill> },
    ] },
    { kind: "photo", src: "x/img/IMG_E0557.jpg", from: 20.2, to: 23.95, kb: [0, 0, 1.04, 0, -40, 1.14], beats: [
      { at: 20.48, until: 23.8, y: 960, from: "left", node: <Pill size={42} icon={<HKFlag h={36} />}>Your Hong Kong company</Pill> },
      { at: 22.24, until: 23.8, y: 1080, from: "right", node: <Pill bg={B.red} color="#fff" glow size={42} icon={<Flag h={36} />}>Set up by people who know China</Pill> },
    ] },
    { kind: "video", clip: "x/wall_hi.mp4", from: 23.95, to: 26.45, beats: [
      { at: 24.0, until: 26.3, y: 1060, from: "bottom", node: <Pill bg={B.red} color="#fff" glow size={42} icon={<ChatIcon s={42} />}>Message us on WhatsApp</Pill> },
    ] },
  ],
  ctaLine: <>Hong Kong company. {hlSpan("China")} know-how.</>,
};
