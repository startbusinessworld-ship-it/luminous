/** X1 "The green box": unboxing the Hong Kong company kit (real footage of the Luminos team) + motion cards. */
import React from "react";
import { B, Card, Check, Cross, Eyebrow, F, HKFlag, KHead, prog, Small, useSpr, useT } from "../v4/brand";
import { Arrive, hlSpan, Pill, Row } from "../v5/lib";
import { ChatIcon } from "../v7/talk";
import { MediaCard, MixDef, Tile, Top } from "./mix";
import { W1 } from "./words1";

const Globe: React.FC<{ s?: number }> = ({ s = 44 }) => (
  <svg width={s} height={s} viewBox="0 0 24 24"><circle cx={12} cy={12} r={10} fill="none" stroke={B.red} strokeWidth={1.8} /><ellipse cx={12} cy={12} rx={4.5} ry={10} fill="none" stroke={B.red} strokeWidth={1.8} /><path d="M2 12 H22 M4 7 H20 M4 17 H20" stroke={B.red} strokeWidth={1.5} /></svg>
);

/** B: sell worldwide with a HK company */
const SWorld: React.FC = () => (
  <>
    <Top>
      <Eyebrow at={4.05}>YOUR NEXT STEP</Eyebrow>
      <div style={{ height: 30 }} />
      <KHead at={4.1} size={100} words={["Sell", { w: "worldwide", hl: true }, "with", "a", "Hong", "Kong", { w: "company", node: <HKFlag h={64} /> }]} />
    </Top>
    <Arrive at={4.8} y={860} from="left"><Pill size={40} icon={<Globe s={40} />}>Clients everywhere</Pill></Arrive>
    <Arrive at={5.4} y={990} from="right"><Pill size={40} icon={<HKFlag h={34} />}>One Hong Kong company</Pill></Arrive>
    <Arrive at={6.0} y={1120} from="scale"><Pill bg={B.red} color="#fff" glow size={42} icon={<Check s={38} c="#fff" />}>Here's what you get</Pill></Arrive>
  </>
);

/** D: Certificate of Incorporation (illustrative SAMPLE). */
const SCert: React.FC = () => {
  const { t } = useT();
  const st = useSpr(11.7, { damping: 11, stiffness: 180 });
  return (
    <>
      <Top>
        <Eyebrow at={9.1}>DOCUMENT 1</Eyebrow>
        <div style={{ height: 26 }} />
        <KHead at={9.15} size={88} words={["Certificate", "of", { w: "Incorporation", hl: true }]} />
      </Top>
      <Arrive at={9.6} y={720}>
        <Card style={{ width: 860, padding: "44px 50px 50px", position: "relative", overflow: "hidden" }}>
          <div style={{ position: "absolute", inset: 16, border: `3px solid #E2C766`, borderRadius: 16 }} />
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <Small>COMPANIES REGISTRY · HONG KONG</Small>
            <HKFlag h={40} />
          </div>
          <div style={{ fontSize: 44, fontWeight: 650, letterSpacing: "-0.02em", marginTop: 26, textAlign: "center" }}>CERTIFICATE OF INCORPORATION</div>
          <div style={{ fontSize: 24, color: B.muted, textAlign: "center", marginTop: 14 }}>I hereby certify that</div>
          <div style={{ fontSize: 50, fontWeight: 650, letterSpacing: "-0.03em", textAlign: "center", marginTop: 12 }}>YOUR BRAND LIMITED</div>
          <div style={{ fontSize: 24, color: B.muted, textAlign: "center", marginTop: 12, lineHeight: 1.4 }}>is this day incorporated in Hong Kong<br />under the Companies Ordinance.</div>
          <div style={{ display: "flex", justifyContent: "space-between", marginTop: 34, fontSize: 22, color: B.muted }}>
            <span>No. ••••••••</span>
            <span style={{ color: B.red, fontWeight: 650, letterSpacing: "0.14em" }}>SAMPLE</span>
          </div>
          <div style={{ position: "absolute", right: 60, bottom: 70, transform: `rotate(-14deg) scale(${t < 11.7 ? 0 : 1.6 - 0.6 * st})`, opacity: t < 11.7 ? 0 : Math.min(1, st * 2), border: `5px solid ${B.red}`, color: B.red, borderRadius: 14, padding: "10px 22px", fontSize: 34, fontWeight: 700, letterSpacing: "0.06em", background: "rgba(255,255,255,0.85)" }}>
            OFFICIALLY EXISTS ✓
          </div>
        </Card>
      </Arrive>
    </>
  );
};

/** F: the rest of the kit, with the real green book as an inset. */
const SKit: React.FC = () => (
  <>
    <Top y={330}>
      <Eyebrow at={15.45}>INSIDE THE BOX</Eyebrow>
    </Top>
    <MediaCard at={15.5} y={420} w={600} h={560} src="x/green_book.mp4" video segFrom={15.38} rot={-3} label="REAL LUMINOS KIT" />
    <Arrive at={15.6} y={1040}>
      <Card style={{ width: 880, padding: "16px 40px" }}>
        <Row at={15.6} l="Articles of association" r={<Check s={36} />} size={36} />
        <Row at={17.44} l="Share certificates" r={<Check s={36} />} size={36} />
        <Row at={19.2} l="Company seal" r={<Check s={36} />} size={36} last />
      </Card>
    </Arrive>
  </>
);

/** H: every year we handle renewal + filings. */
const SYear: React.FC = () => {
  const { t } = useT();
  const ring = prog(t, 24.4, 26.2);
  return (
    <>
      <Top>
        <Eyebrow at={24.3}>EVERY YEAR</Eyebrow>
        <div style={{ height: 26 }} />
        <KHead at={24.35} size={92} words={["We", "handle", "the", { w: "boring", hl: true }, { w: "part.", hl: true }]} />
      </Top>
      <Arrive at={25.1} y={760}>
        <Card style={{ width: 880, padding: "20px 40px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 8 }}>
            <Small>YOUR BRAND LIMITED · HONG KONG</Small>
            <svg width={56} height={56} viewBox="0 0 56 56"><circle cx={28} cy={28} r={22} fill="none" stroke={B.line} strokeWidth={5} /><circle cx={28} cy={28} r={22} fill="none" stroke={B.red} strokeWidth={5} pathLength={1} strokeDasharray={`${ring} 1`} transform="rotate(-90 28 28)" strokeLinecap="round" /></svg>
          </div>
          <Row at={26.16} l="Business Registration renewal" r={<Check s={34} />} />
          <Row at={26.5} l="Annual return" r={<Check s={34} />} />
          <Row at={26.8} l="Profits tax return" r={<Check s={34} />} />
          <Row at={27.1} l="Company secretary & address" r={<Check s={34} />} last />
        </Card>
      </Arrive>
      <Arrive at={28.64} y={1250} from="scale"><Pill bg={B.red} color="#fff" glow size={42} icon={<Check s={38} c="#fff" />}>Always in good standing</Pill></Arrive>
    </>
  );
};

export const X1: MixDef = {
  id: "green-box",
  vo: "x/x1.mp3",
  voEnd: 33.44,
  words: W1,
  hook: { eyebrow: "REAL LUMINOS CLIENT KIT", head: ["This", { w: "green", hl: true }, { w: "box", hl: true }, "is", "a", "Hong", "Kong", { w: "company", node: <HKFlag h={54} /> }], until: 3.85 },
  segs: [
    { kind: "video", clip: "x/box_lift.mp4", from: 0, to: 4.0, zoom: [1.0, 1.05] },
    { kind: "motion", from: 4.0, to: 6.72, C: SWorld },
    { kind: "video", clip: "x/statutory.mp4", from: 6.72, to: 9.05, beats: [
      { at: 7.32, until: 8.9, y: 1060, from: "bottom", node: <Pill size={42} icon={<Tile s={52}><Check s={34} /></Tile>}>Lands on your desk</Pill> },
    ] },
    { kind: "motion", from: 9.05, to: 13.22, C: SCert },
    { kind: "video", clip: "x/papers.mp4", from: 13.22, to: 15.38, beats: [
      { at: 13.44, until: 15.2, y: 1080, from: "bottom", node: <Card style={{ width: 860, padding: "24px 30px", display: "flex", gap: 22, alignItems: "center" }}><Tile><HKFlag h={36} /></Tile><div><Small color={B.red}>DOCUMENT 2</Small><div style={{ fontSize: 40, fontWeight: 600, letterSpacing: "-0.02em", marginTop: 4 }}>Business Registration Certificate</div></div></Card> },
    ] },
    { kind: "motion", from: 15.38, to: 20.42, C: SKit },
    { kind: "photo", src: "x/img/HISW4975.jpg", from: 20.42, to: 24.22, kb: [0, 0, 1.06, -20, -40, 1.16], beats: [
      { at: 20.72, until: 24.0, y: 1000, from: "left", node: <Pill size={42} icon={<Check s={38} />}>Prepared by our team</Pill> },
      { at: 22.56, until: 24.0, y: 1120, from: "right", boom: true, node: <Pill bg={B.red} color="#fff" glow size={42} icon={<Cross s={38} c="#fff" />}>No flight to Hong Kong</Pill> },
    ] },
    { kind: "motion", from: 24.22, to: 29.6, C: SYear },
    { kind: "video", clip: "x/box_thumb.mp4", from: 29.6, to: 33.5, beats: [
      { at: 29.92, until: 30.95, y: 1060, from: "scale", node: <Pill size={44} icon={<Tile s={54}><Check s={34} /></Tile>}>Your own green box?</Pill> },
      { at: 31.04, until: 33.3, y: 1060, from: "bottom", node: <Pill bg={B.red} color="#fff" glow size={42} icon={<ChatIcon s={42} />}>Message us on WhatsApp</Pill> },
    ] },
  ],
  ctaLine: <>Your {hlSpan("Hong Kong")} company, in a box.</>,
};
