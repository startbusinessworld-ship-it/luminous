import React from "react";
import { B, HKFlag } from "../v4/brand";
import { Alert, BankIcon, ChatIcon, Check, Cross, hlSpan, HKIcon, NCard, Pill, TalkDef } from "./talk";

const send = (at: number, until: number, y = 1000): TalkDef["beats"][number] => ({
  at, until, y, from: "bottom",
  node: <Pill bg={B.red} color="#fff" glow size={42} icon={<ChatIcon s={42} />}>Send us a message</Pill>,
});

/* 81: no need to live in Hong Kong */
export const R81: TalkDef = {
  id: "non-resident",
  clip: "r7/r81.mp4",
  clipDur: 15.4,
  cuts: [3.367, 12.8],
  words: [
    [0.08, "You"], [0.24, "think"], [0.48, "you"], [0.64, "need"], [0.8, "to"], [0.96, "live"], [1.2, "in"], [1.36, "Hong"], [1.6, "Kong"], [1.84, "to"], [2.0, "open"], [2.32, "a"], [2.48, "company"], [3.04, "here?"],
    [3.6, "No."], [4.24, "You"], [4.4, "can"], [4.64, "be"], [4.72, "a"], [4.88, "foreigner,"], [5.68, "you"], [5.84, "can"], [6.0, "live"], [6.24, "abroad,"],
    [7.12, "and"], [7.36, "still"], [7.6, "want"], [7.84, "a"], [8.0, "Hong"], [8.32, "Kong"], [8.64, "company."],
    [9.36, "You"], [9.52, "don't"], [9.84, "even"], [10.08, "need"], [10.4, "a"], [10.8, "Hong"], [11.12, "Kong"], [11.36, "resident"], [12.08, "director."],
    [12.8, "Want"], [13.04, "to"], [13.28, "open"], [13.52, "yours?"], [14.4, "Send"], [14.62, "us"], [14.8, "a"], [15.0, "message."],
  ],
  hook: { eyebrow: "NON-RESIDENTS", head: ["Live", "in", { w: "Hong", hl: true }, { w: "Kong", hl: true, node: <HKFlag h={52} /> }, "to", "open", "a", "company?"], until: 3.3 },
  beats: [
    { at: 3.6, until: 4.75, y: 1010, boom: true, node: <Pill bg={B.red} color="#fff" glow size={64} icon={<Cross s={56} c="#fff" />}>No.</Pill> },
    { at: 4.88, until: 9.2, y: 960, from: "left", node: <Pill size={40} icon={<Check s={36} />}>Foreigners welcome</Pill> },
    { at: 6.24, until: 9.2, y: 1080, from: "right", node: <Pill size={40} icon={<Check s={36} />}>You can live abroad</Pill> },
    { at: 10.08, until: 12.6, y: 1020, from: "bottom", node: <NCard icon={<HKIcon />} label="NOT REQUIRED" text="A Hong Kong resident director" /> },
    send(12.8, 15.3),
  ],
  ctaLine: <>Your {hlSpan("Hong Kong")} company, from anywhere.</>,
};

/* 85: 0% tax? only if offshore */
export const R85: TalkDef = {
  id: "zero-tax",
  clip: "r7/r85.mp4",
  clipDur: 19.5,
  cuts: [7.133, 17.933],
  words: [
    [0.0, "Can"], [0.24, "you"], [0.4, "really"], [0.72, "pay"], [1.04, "0%"], [1.5, "tax"], [2.0, "with"], [2.24, "a"], [2.32, "Hong"], [2.56, "Kong"], [2.88, "company?"],
    [3.6, "Potentially,"], [4.64, "yes,"], [5.36, "but"], [5.52, "it's"], [6.0, "not"], [6.32, "automatic."],
    [7.2, "Hong"], [7.36, "Kong"], [7.6, "taxes"], [7.92, "profits"], [8.56, "based"], [8.96, "on"], [9.2, "where"], [9.6, "they"], [9.84, "come"], [10.08, "from."],
    [10.8, "Some"], [11.04, "offshore"], [11.6, "profits"], [12.32, "may"], [12.56, "qualify"], [13.04, "for"], [13.2, "an"], [13.52, "exemption."],
    [14.32, "Want"], [14.64, "to"], [14.88, "know"], [15.36, "if"], [15.76, "it"], [16.0, "can"], [16.4, "work"], [16.64, "for"], [16.88, "your"], [17.12, "business?"],
    [18.08, "Send"], [18.48, "us"], [18.64, "a"], [18.8, "message."],
  ],
  hook: { eyebrow: "TAX IN HONG KONG", head: [{ w: "0%", hl: true }, "tax", "with", "a", "Hong", { w: "Kong", node: <HKFlag h={52} /> }, "company?"], until: 3.45 },
  beats: [
    { at: 3.6, until: 5.3, y: 1010, node: <Pill size={44} icon={<Check s={40} />}>Potentially, yes</Pill> },
    { at: 6.0, until: 7.05, y: 1010, boom: true, node: <Pill bg={B.red} color="#fff" glow size={48} icon={<Alert s={52} />}>Not automatic</Pill> },
    { at: 7.6, until: 10.6, y: 1020, from: "bottom", node: <NCard icon={<HKIcon />} label="TERRITORIAL TAX" text="Taxed on where profits come from" /> },
    {
      at: 11.04, until: 14.2, y: 1020, from: "bottom",
      node: (
        <NCard
          icon={<div style={{ width: 74, height: 74, borderRadius: 20, background: B.greenSoft, display: "grid", placeItems: "center", fontSize: 30, fontWeight: 700, color: B.green, flexShrink: 0 }}>0%</div>}
          label="OFFSHORE PROFITS"
          labelColor={B.green}
          text={<>0% possible <span style={{ color: B.muted, fontWeight: 500, fontSize: 30 }}>if offshore conditions are met</span></>}
        />
      ),
    },
    send(14.32, 19.4),
  ],
  ctaLine: <>See if {hlSpan("offshore")} works for you.</>,
};

/* 169: company approved is not a bank account */
export const R169: TalkDef = {
  id: "bank-account",
  clip: "r7/r169.mp4",
  clipDur: 16.7,
  cuts: [3.0, 9.967],
  words: [
    [0.0, "Your"], [0.32, "Hong"], [0.56, "Kong"], [0.8, "company"], [1.2, "is"], [1.44, "approved."], [2.4, "Nice."],
    [3.12, "But"], [3.52, "where's"], [4.08, "your"], [4.24, "bank"], [4.64, "account?"],
    [5.6, "Company"], [6.16, "registration"], [7.12, "and"], [7.36, "bank"], [7.84, "approval"], [8.56, "are"], [8.72, "two"], [8.96, "different"], [9.44, "things."],
    [10.08, "Having"], [10.4, "a"], [10.56, "company"], [11.04, "doesn't"], [11.44, "mean"], [11.76, "the"], [12.0, "bank"], [12.4, "will"], [12.72, "accept"], [13.36, "you."],
    [13.84, "Want"], [14.24, "help"], [14.56, "with"], [14.72, "your"], [14.88, "banking?"], [15.76, "Contact"], [16.32, "us."],
  ],
  hook: { eyebrow: "AFTER INCORPORATION", head: ["Company", "approved.", { w: "Bank", hl: true }, { w: "account?", hl: true }], until: 3.0 },
  beats: [
    { at: 1.44, until: 3.0, y: 1222, node: <Pill size={38} icon={<Check s={34} />}>Approved</Pill> },
    { at: 4.24, until: 5.45, y: 1020, boom: true, node: <NCard icon={<Alert />} label="BANK ACCOUNT" text="Still not open…" /> },
    {
      at: 5.6, until: 9.85, y: 1020, from: "bottom",
      node: (
        <div style={{ display: "flex", flexDirection: "column", gap: 18, alignItems: "center" }}>
          <Pill size={40} icon={<Check s={36} />}>Company registration</Pill>
          <Pill size={40} bg={B.red} color="#fff" glow icon={<BankIcon s={44} bg="rgba(255,255,255,0.18)" />}>Bank approval: separate</Pill>
        </div>
      ),
    },
    { at: 11.04, until: 13.7, y: 1010, boom: true, node: <Pill bg={B.red} color="#fff" glow size={46} icon={<Cross s={40} c="#fff" />}>Company ≠ bank account</Pill> },
    { at: 13.84, until: 16.6, y: 1020, from: "bottom", node: <NCard icon={<BankIcon />} label="LUMINOS" text="We help with your banking" /> },
  ],
  ctaLine: <>Company {hlSpan("and")} bank account, done right.</>,
};

export const REELS7 = [R81, R85, R169];
