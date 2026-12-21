/**
 * v8b: Guangzhou foreigners' office (visa paperwork). User footage, everything after the
 * first shot blurred (client passport / names), English voice-over "Harley".
 */
import React from "react";
import { B, Check, Flag } from "../v4/brand";
import { Alert, ChatIcon, hlSpan, NCard, Pill, TalkDef } from "../v7/talk";

const Tile: React.FC<{ bg: string; children: React.ReactNode }> = ({ bg, children }) => (
  <div style={{ width: 74, height: 74, borderRadius: 20, background: bg, display: "grid", placeItems: "center", flexShrink: 0 }}>{children}</div>
);

export const R8b: TalkDef = {
  id: "china-visa",
  clip: "r8/r8b.mp4",
  clipDur: 28.2,
  cuts: [1.5, 8.333],
  words: [
    [0.14, "Our"], [0.36, "client"], [0.80, "just"], [1.04, "landed"], [1.36, "in"], [1.52, "China."], [2.32, "And"], [2.44, "the"], [2.56, "paperwork"], [3.12, "starts"], [3.52, "on"], [3.76, "day"], [4.16, "one."], [4.88, "Passport,"], [5.80, "queue"], [6.08, "ticket,"], [6.60, "and"], [6.80, "we're"], [7.00, "at"], [7.12, "the"], [7.28, "foreigners'"], [7.68, "office"], [8.08, "in"], [8.24, "Guangzhou."], [9.20, "Accommodation"], [9.92, "registration."], [11.04, "Visa"], [11.36, "forms."], [12.08, "Company"], [12.48, "letters,"], [13.12, "stamped"], [13.68, "and"], [14.00, "signed."], [14.88, "One"], [15.04, "missing"], [15.36, "page,"], [15.92, "and"], [16.08, "you"], [16.24, "come"], [16.40, "back"], [16.56, "another"], [16.96, "day."], [17.68, "That's"], [18.00, "why"], [18.16, "we"], [18.32, "check"], [18.84, "every"], [19.12, "single"], [19.44, "document"], [20.12, "before"], [20.40, "we"], [20.56, "walk"], [20.80, "in."], [21.56, "Coming"], [21.72, "to"], [21.84, "China"], [22.16, "for"], [22.24, "business?"], [23.12, "Luminos"], [23.68, "helps"], [24.00, "you"], [24.40, "prepare"], [24.72, "every"], [25.32, "document."], [26.00, "Message"], [26.44, "us"], [26.64, "on"], [26.80, "WhatsApp."],
  ],
  hook: { eyebrow: "BUSINESS IN CHINA", head: ["Day", "one", "in", { w: "China", hl: true, node: <Flag h={52} /> }], until: 2.3 },
  beats: [
    { at: 2.56, until: 4.7, y: 1010, from: "bottom", node: <NCard icon={<Alert />} label="DAY ONE" text="The paperwork starts" /> },
    { at: 4.88, until: 8.9, y: 900, from: "left", node: <Pill size={40} icon={<Check s={36} />}>Passport</Pill> },
    { at: 6.08, until: 8.9, y: 1010, from: "right", node: <Pill size={40} icon={<Check s={36} />}>Queue ticket</Pill> },
    { at: 7.28, until: 8.9, y: 1120, from: "left", node: <Pill bg={B.red} color="#fff" glow size={40} icon={<Flag h={34} />}>Foreigners' office · Guangzhou</Pill> },
    { at: 9.2, until: 14.75, y: 900, from: "left", node: <Pill size={40} icon={<Check s={36} />}>Accommodation registration</Pill> },
    { at: 11.04, until: 14.75, y: 1010, from: "right", node: <Pill size={40} icon={<Check s={36} />}>Visa forms</Pill> },
    { at: 12.08, until: 14.75, y: 1120, from: "left", node: <Pill size={40} icon={<Check s={36} />}>Company letters, stamped</Pill> },
    { at: 15.04, until: 17.55, y: 1010, boom: true, node: <Pill bg={B.red} color="#fff" glow size={46} icon={<Alert s={50} />}>1 missing page = come back</Pill> },
    { at: 17.68, until: 21.4, y: 1010, from: "bottom", node: <NCard icon={<Tile bg={B.greenSoft}><Check s={44} c={B.green} /></Tile>} label="LUMINOS" labelColor={B.green} text="We check every document first" /> },
    { at: 23.12, until: 25.9, y: 1010, from: "bottom", node: <NCard icon={<Tile bg={B.soft}><Flag h={40} /></Tile>} label="LUMINOS · CHINA" text="We help you prepare every document" /> },
    { at: 26.0, until: 28.1, y: 1010, from: "bottom", node: <Pill bg={B.red} color="#fff" glow size={42} icon={<ChatIcon s={42} />}>Message us on WhatsApp</Pill> },
  ],
  ctaLine: <>Coming to {hlSpan("China")}? Paperwork, done right.</>,
};
