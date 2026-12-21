/**
 * v8: Guangzhou tax-bureau reel. User's silent footage (presenter + tax office B-roll),
 * re-cut to an English ElevenLabs voice-over (voice "Harley"), same live-footage style as v7.
 */
import React from "react";
import { B, Check, Cross, Flag } from "../v4/brand";
import { Alert, ChatIcon, hlSpan, NCard, Pill, TalkDef } from "../v7/talk";

const CN: React.FC = () => (
  <div style={{ width: 74, height: 74, borderRadius: 20, background: B.soft, display: "grid", placeItems: "center", flexShrink: 0 }}><Flag h={40} /></div>
);
const Ok: React.FC = () => (
  <div style={{ width: 74, height: 74, borderRadius: 20, background: B.greenSoft, display: "grid", placeItems: "center", flexShrink: 0 }}><Check s={44} c={B.green} /></div>
);
const TOP = 460; // y for labels over B-roll (below the logo, above the action)

export const R8: TalkDef = {
  id: "china-tax",
  clip: "r8/r8.mp4",
  clipDur: 59.3,
  cuts: [3.3, 5.633, 11.633, 18.733, 25.067, 30.667, 37.7, 42.1, 50.3, 55.1],
  words: [
    [0.08, "Opening"], [0.53, "a"], [0.64, "company"], [1.04, "in"], [1.20, "mainland"], [1.60, "China?"], [2.48, "Getting"], [2.76, "the"], [2.88, "business"], [3.28, "licence"], [3.84, "is"], [4.24, "not"], [4.52, "the"], [4.64, "finish"], [4.96, "line."], [5.92, "This"], [6.40, "is"], [6.52, "the"], [6.64, "licence."], [7.60, "And"], [7.76, "with"], [7.92, "it,"], [8.32, "we"], [8.52, "go"], [8.80, "straight"], [9.00, "to"], [9.12, "the"], [9.20, "tax"], [9.60, "bureau,"], [10.16, "here"], [10.48, "in"], [10.64, "Guangzhou."], [11.80, "Many"], [12.00, "founders"], [12.48, "think"], [12.80, "that"], [13.12, "once"], [13.36, "they"], [13.52, "have"], [13.68, "the"], [14.04, "licence,"], [14.60, "they're"], [14.96, "done."], [15.68, "They're"], [16.12, "not."], [16.92, "Without"], [17.24, "tax"], [17.44, "registration,"], [18.40, "your"], [18.56, "company"], [19.04, "can't"], [19.52, "issue"], [19.88, "official"], [20.16, "invoices,"], [21.12, "the"], [21.33, "famous"], [21.76, "fapiao,"], [22.80, "and"], [23.04, "it"], [23.20, "can't"], [23.64, "file"], [23.84, "its"], [24.00, "tax"], [24.24, "returns."], [25.28, "So"], [25.60, "our"], [25.88, "team"], [26.08, "goes"], [26.52, "in"], [26.84, "person"], [27.12, "to"], [27.24, "the"], [27.36, "local"], [27.68, "tax"], [28.00, "office,"], [28.56, "for"], [28.92, "every"], [29.20, "new"], [29.36, "company"], [29.76, "we"], [29.92, "set"], [30.08, "up."], [30.80, "We"], [30.96, "register"], [31.36, "the"], [31.52, "company"], [31.92, "with"], [32.04, "the"], [32.16, "tax"], [32.48, "bureau,"], [33.20, "set"], [33.32, "up"], [33.44, "its"], [33.72, "tax"], [33.92, "profile,"], [34.72, "and"], [34.88, "make"], [35.04, "sure"], [35.36, "invoicing"], [35.92, "is"], [36.24, "ready"], [36.48, "from"], [36.84, "day"], [37.12, "one."], [38.00, "Take"], [38.16, "a"], [38.24, "ticket,"], [39.00, "wait"], [39.20, "for"], [39.32, "your"], [39.44, "window:"], [40.32, "new"], [40.56, "company"], [40.96, "registration."], [42.20, "And"], [42.32, "it"], [42.48, "doesn't"], [42.88, "stop"], [43.28, "there."], [43.92, "Every"], [44.24, "month"], [44.52, "or"], [44.64, "quarter,"], [45.40, "returns"], [45.76, "must"], [46.08, "be"], [46.24, "filed,"], [46.92, "even"], [47.12, "with"], [47.36, "zero"], [47.76, "revenue."], [48.76, "Miss"], [48.96, "one,"], [49.48, "and"], [49.68, "you"], [49.88, "get"], [50.08, "penalties."], [51.12, "That's"], [51.36, "exactly"], [52.00, "what"], [52.24, "we"], [52.48, "keep"], [52.64, "on"], [52.80, "track"], [53.12, "for"], [53.28, "you."], [54.08, "Opening"], [54.32, "a"], [54.40, "company"], [54.80, "in"], [55.04, "China?"], [55.68, "Message"], [56.08, "Luminos"], [56.64, "on"], [56.96, "WhatsApp."], [57.60, "Link"], [57.76, "in"], [58.04, "bio."],
  ],
  hook: { eyebrow: "COMPANY IN CHINA", head: ["Company", "in", "mainland", { w: "China?", hl: true, node: <Flag h={52} /> }], until: 2.35 },
  beats: [
    { at: 2.48, until: 5.5, y: 1010, from: "bottom", node: <NCard icon={<Alert />} label="BUSINESS LICENCE" text="Not the finish line" /> },
    { at: 6.64, until: 9.1, y: TOP, node: <Pill size={42} icon={<Check s={38} />}>营业执照 · Business licence</Pill> },
    { at: 9.2, until: 11.55, y: TOP, node: <Pill size={42} icon={<Flag h={38} />}>Tax bureau · Guangzhou</Pill> },
    { at: 12.0, until: 15.9, y: 1010, from: "bottom", node: <Pill size={42} icon={<Check s={38} />}>Licence = done?</Pill> },
    { at: 16.12, until: 17.2, y: 1010, boom: true, node: <Pill bg={B.red} color="#fff" glow size={60} icon={<Cross s={52} c="#fff" />}>Not yet.</Pill> },
    { at: 17.24, until: 25.0, y: 900, from: "bottom", node: <NCard icon={<Alert />} label="WITHOUT TAX REGISTRATION" text="Your company is stuck" /> },
    { at: 19.52, until: 25.0, y: 1060, from: "left", node: <Pill size={40} icon={<Cross s={36} />}>No official invoices (fapiao)</Pill> },
    { at: 23.2, until: 25.0, y: 1170, from: "right", node: <Pill size={40} icon={<Cross s={36} />}>No tax returns</Pill> },
    { at: 25.88, until: 30.6, y: TOP, node: <Pill bg={B.red} color="#fff" glow size={42} icon={<Check s={38} c="#fff" />}>In person, at the tax office</Pill> },
    { at: 30.96, until: 37.6, y: 930, from: "left", node: <Pill size={40} icon={<Check s={36} />}>Tax registration</Pill> },
    { at: 33.72, until: 37.6, y: 1040, from: "right", node: <Pill size={40} icon={<Check s={36} />}>Tax profile set up</Pill> },
    { at: 35.36, until: 37.6, y: 1150, from: "left", node: <Pill size={40} icon={<Check s={36} />}>Invoicing ready, day one</Pill> },
    { at: 40.32, until: 42.05, y: TOP, node: <Pill bg={B.red} color="#fff" glow size={42}>新办 · New company registration</Pill> },
    { at: 43.92, until: 48.7, y: 1010, from: "bottom", node: <NCard icon={<CN />} label="EVERY MONTH OR QUARTER" text={<>Tax returns, <span style={{ color: B.red }}>even with zero revenue</span></>} /> },
    { at: 48.76, until: 50.25, y: 1010, boom: true, node: <Pill bg={B.red} color="#fff" glow size={52} icon={<Alert s={52} />}>Missed = penalties</Pill> },
    { at: 51.12, until: 55.0, y: TOP + 20, from: "bottom", node: <NCard icon={<Ok />} label="LUMINOS" labelColor={B.green} text="We keep your filings on track" /> },
    { at: 55.68, until: 59.2, y: 1010, from: "bottom", node: <Pill bg={B.red} color="#fff" glow size={42} icon={<ChatIcon s={42} />}>Message us on WhatsApp</Pill> },
  ],
  ctaLine: <>Your company in {hlSpan("China")}, set up right.</>,
};
