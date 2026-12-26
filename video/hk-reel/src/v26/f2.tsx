/** F2 "How your Hong Kong company gets made": real team and office footage only, with short labels. */
import React from "react";
import { B, Check, HKFlag } from "../v4/brand";
import { hlSpan, Pill } from "../v5/lib";
import { ChatIcon } from "../v7/talk";
import { MixDef } from "../v13/mix";
import { Doc } from "../v13/parts";
import { at, bound } from "../v22/util";
import { Box, Phone } from "./parts";
import { L2 as L, VOEND2, W2 as W } from "./timing";

const b = (i: number) => bound(L, i);
const V = (n: string) => `f26/${n}.mp4`;
const Red: React.FC<{ icon?: React.ReactNode; children: React.ReactNode; size?: number }> = ({ icon, children, size = 44 }) => <Pill bg={B.red} color="#fff" glow size={size} icon={icon}>{children}</Pill>;

export const F2: MixDef = {
  id: "f-company-made",
  vo: "f26/f2.mp3",
  voEnd: VOEND2,
  words: W,
  hook: { eyebrow: "BEHIND THE SCENES", head: ["How", "your", { w: "Hong", hl: true }, { w: "Kong", hl: true, node: <HKFlag h={58} /> }, "company", "gets", "made"], until: L[0][1], y: 330, size: 80 },
  segs: [
    { kind: "video", clip: V("shelf_a"), from: 0, to: b(2), zoom: [1.0, 1.12], beats: [
      { at: at(W, "green", L[1][0]) - 0.1, until: b(2) - 0.2, y: 720, from: "scale", boom: true, node: <Red icon={<Check s={40} c="#fff" />}>1 green file = 1 real company</Red> },
    ] },
    { kind: "video", clip: V("docs_side"), from: b(2), to: b(3), beats: [
      { at: at(W, "passport", L[2][0]) - 0.1, until: b(3) - 0.2, y: 1130, from: "left", node: <Pill size={42} icon={<Doc s={40} />}>Passport</Pill> },
      { at: at(W, "proof", L[2][0]) - 0.1, until: b(3) - 0.2, y: 1240, from: "right", node: <Pill size={42} icon={<Doc s={40} />}>Proof of address</Pill> },
      { at: at(W, "from", L[2][0]) - 0.1, until: b(3) - 0.2, y: 1350, from: "left", node: <Pill size={42} icon={<Phone s={40} />}>Sent from their phone</Pill> },
    ] },
    { kind: "video", clip: V("check"), from: b(3), to: b(4), beats: [
      { at: at(W, "checked", L[3][0]) - 0.1, until: b(4) - 0.2, y: 1300, from: "scale", node: <Pill size={46} icon={<Check s={42} />}>Every page checked</Pill> },
    ] },
    { kind: "video", clip: V("registered"), from: b(4), to: b(5), beats: [
      { at: at(W, "registered", L[4][0]) - 0.1, until: b(5) - 0.2, y: 1290, from: "scale", boom: true, node: <Red size={46} icon={<HKFlag h={44} />}>Registered in Hong Kong</Red> },
    ] },
    { kind: "video", clip: V("kit_open"), from: b(5), to: b(6), beats: [
      { at: at(W, "certificate", L[5][0]) - 0.1, until: b(6) - 0.2, y: 1120, from: "left", node: <Pill size={42} icon={<Doc s={40} />}>Certificate</Pill> },
      { at: at(W, "articles", L[5][0]) - 0.1, until: b(6) - 0.2, y: 1230, from: "right", node: <Pill size={42} icon={<Doc s={40} />}>Articles</Pill> },
      { at: at(W, "company", L[5][0]) - 0.1, until: b(6) - 0.2, y: 1340, from: "left", node: <Pill size={42} icon={<Check s={40} />}>Company stamp</Pill> },
    ] },
    { kind: "video", clip: V("box_lift"), from: b(6), to: b(7), beats: [
      { at: L[6][0], until: b(7) - 0.2, y: 760, from: "scale", node: <Pill size={46} icon={<Box s={44} />}>Sent to their door</Pill> },
    ] },
    { kind: "video", clip: V("shelf_b"), from: b(7), to: +(L[8][1] + 0.15).toFixed(3), zoom: [1.12, 1.0], beats: [
      { at: L[7][0], until: L[8][1], y: 720, from: "scale", boom: true, node: <Red size={46}>The next one could be yours</Red> },
      { at: L[8][0], until: L[8][1], y: 1290, from: "bottom", node: <Pill size={42} icon={<div style={{ width: 52, height: 52, borderRadius: 26, background: "#25D366", display: "grid", placeItems: "center" }}><ChatIcon s={32} /></div>}>Message Luminos on WhatsApp</Pill> },
    ] },
  ],
  ctaLine: <>Your {hlSpan("Hong Kong")} company.</>,
};
