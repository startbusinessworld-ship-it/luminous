/**
 * v24: three reels from the Dec 21 2026 footage (presenter rushes 225 + 227, Guangzhou tax-bureau / visa B-roll),
 * re-cut to free Kokoro EN voice-overs (af_heart; ElevenLabs had no credits). Live-footage style of v7/v8/v11.
 * Clips in public/r24 are built by a local ffmpeg script (photo wall, documents, passports and bystanders blurred).
 */
import React from "react";
import { B, Check, Cross, Flag, HKFlag } from "../v4/brand";
import { Alert, ChatIcon, HKIcon, hlSpan, NCard, Pill, TalkDef } from "../v7/talk";
import { L_A, L_B, L_C, W_A, W_B, W_C } from "./words";

const CN: React.FC = () => (
  <div style={{ width: 74, height: 74, borderRadius: 20, background: B.soft, display: "grid", placeItems: "center", flexShrink: 0 }}><Flag h={40} /></div>
);
const Ok: React.FC = () => (
  <div style={{ width: 74, height: 74, borderRadius: 20, background: B.greenSoft, display: "grid", placeItems: "center", flexShrink: 0 }}><Check s={44} c={B.green} /></div>
);
const Num: React.FC<{ n: number }> = ({ n }) => (
  <div style={{ width: 46, height: 46, borderRadius: 23, background: B.red, color: "#fff", display: "grid", placeItems: "center", fontSize: 28, fontWeight: 700 }}>{n}</div>
);
const WA = <Pill bg={B.red} color="#fff" glow size={42} icon={<ChatIcon s={42} />}>Message us on WhatsApp</Pill>;
const Y = 1010;

/** 225: what you need to open a Hong Kong company. */
export const R24a: TalkDef = {
  id: "hk-checklist",
  clip: "r24/a.mp4",
  clipDur: 18.4,
  cuts: L_A.slice(1),
  words: W_A,
  hook: { eyebrow: "HONG KONG COMPANY", head: ["What", "you", "need", "to", "open", "a", { w: "Hong Kong", hl: true, node: <HKFlag h={52} /> }, "company"], until: 3.1 },
  beats: [
    { at: L_A[2], until: 8.3, y: 880, from: "left", node: <Pill size={42} icon={<Num n={1} />}>Your passport</Pill> },
    { at: L_A[3], until: 8.3, y: 990, from: "right", node: <Pill size={42} icon={<Num n={2} />}>Proof of address</Pill> },
    { at: L_A[4], until: 8.3, y: 1100, from: "left", node: <Pill size={42} icon={<Num n={3} />}>A company name</Pill> },
    { at: L_A[5], until: 9.3, y: Y, boom: true, node: <Pill bg={B.red} color="#fff" glow size={60} icon={<Check s={52} c="#fff" />}>That's it.</Pill> },
    { at: L_A[6], until: 12.55, y: 930, from: "left", node: <Pill size={40} icon={<Cross s={36} />}>No trip to Hong Kong</Pill> },
    { at: L_A[6] + 1.5, until: 12.55, y: 1040, from: "right", node: <Pill size={40} icon={<Cross s={36} />}>No local director</Pill> },
    { at: L_A[7], until: 16.3, y: Y, from: "bottom", node: <NCard icon={<Ok />} label="LUMINOS" labelColor={B.green} text="Filing + registered address, handled" /> },
    { at: L_A[8], until: 18.3, y: Y, from: "bottom", node: WA },
  ],
  ctaLine: <>Your {hlSpan("Hong Kong")} company, 100% remote.</>,
};

/** 227: Hong Kong company or mainland China company? */
export const R24b: TalkDef = {
  id: "hk-vs-china",
  clip: "r24/b.mp4",
  clipDur: 23.1,
  cuts: L_B.slice(1),
  words: W_B,
  hook: { eyebrow: "WHICH ONE DO YOU NEED?", head: [{ w: "Hong Kong", hl: true, node: <HKFlag h={52} /> }, "or", "mainland", { w: "China?", hl: true, node: <Flag h={52} /> }], until: 4.3 },
  beats: [
    { at: L_B[2], until: 13.35, y: 860, from: "bottom", node: <NCard icon={<HKIcon />} label="HONG KONG" text="Sell worldwide" /> },
    { at: L_B[3], until: 13.35, y: 1010, from: "left", node: <Pill size={40} icon={<Check s={36} />}>Bank account + online payments</Pill> },
    { at: L_B[4], until: 13.35, y: 1120, from: "right", node: <Pill size={40} icon={<Check s={36} />}>0% tax if offshore conditions met</Pill> },
    { at: L_B[5], until: 19.6, y: 860, from: "bottom", node: <NCard icon={<CN />} label="MAINLAND CHINA" text="Operate inside China" /> },
    { at: L_B[6], until: 19.6, y: 1010, from: "left", node: <Pill size={40} icon={<Check s={36} />}>Local staff · Chinese clients</Pill> },
    { at: L_B[6] + 1.2, until: 19.6, y: 1120, from: "right", node: <Pill size={40} icon={<Check s={36} />}>Official invoices (fapiao)</Pill> },
    { at: L_B[7], until: 21.25, y: Y, boom: true, node: <Pill bg={B.red} color="#fff" glow size={46} icon={<Alert s={46} />}>Not sure? We'll tell you</Pill> },
    { at: L_B[8], until: 23.0, y: Y, from: "bottom", node: WA },
  ],
  ctaLine: <>{hlSpan("Hong Kong")} or {hlSpan("China")}: we set it up right.</>,
};

/** Guangzhou tax bureau + visa B-roll: what our team does on the ground while you stay home. */
export const R24c: TalkDef = {
  id: "gz-team",
  clip: "r24/c.mp4",
  clipDur: 21.8,
  cuts: [1.2, 3.6, 5.2, 6.9, 8.9, 10.1, 12.3, 14.0, 15.2, 16.8, 18.4, 19.8],
  words: W_C,
  hook: { eyebrow: "LUMINOS · GUANGZHOU", head: ["You", "stay", "home.", "We", "go", { w: "there.", hl: true, node: <Flag h={52} /> }], until: 3.4 },
  beats: [
    { at: L_C[2], until: 6.8, y: Y, from: "bottom", node: <Pill size={42} icon={<Flag h={38} />}>Tax bureau · Guangzhou</Pill> },
    { at: L_C[3], until: 10.0, y: Y, from: "bottom", node: <Pill size={42} icon={<Check s={38} />}>We queue, not you</Pill> },
    { at: L_C[4], until: 13.9, y: Y, from: "bottom", node: <NCard icon={<Ok />} label="TAX REGISTRATION" labelColor={B.green} text="Invoicing ready from day one" /> },
    { at: L_C[5], until: 16.7, y: Y, boom: true, node: <Pill bg={B.red} color="#fff" glow size={44} icon={<Check s={40} c="#fff" />}>Visa? Full file prepared</Pill> },
    { at: L_C[7], until: 19.55, y: Y, from: "bottom", node: <NCard icon={<CN />} label="COMPANY IN CHINA" text="Handled on the ground" /> },
    { at: L_C[8], until: 21.7, y: Y, from: "bottom", node: WA },
  ],
  ctaLine: <>Your company in {hlSpan("China")}, handled for you.</>,
};

export const REELS24 = [R24a, R24b, R24c];
