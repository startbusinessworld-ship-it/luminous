/**
 * v11: Luminos Guangzhou office tour (Garden Hotel). User's silent walk-through footage, re-cut to an
 * English voice-over ("Harley"), live-footage overlay style of v7/v8.
 */
import React from "react";
import { B, Check, Cross, Flag, HKFlag } from "../v4/brand";
import { ChatIcon, hlSpan, NCard, Pill, TalkDef } from "../v7/talk";

const Tile: React.FC<{ bg: string; children: React.ReactNode }> = ({ bg, children }) => (
  <div style={{ width: 74, height: 74, borderRadius: 20, background: bg, display: "grid", placeItems: "center", flexShrink: 0 }}>{children}</div>
);
const Globe: React.FC = () => (
  <svg width={44} height={44} viewBox="0 0 24 24"><circle cx={12} cy={12} r={10} fill="none" stroke={B.red} strokeWidth={1.8} /><ellipse cx={12} cy={12} rx={4.5} ry={10} fill="none" stroke={B.red} strokeWidth={1.8} /><path d="M2 12 H22 M4 7 H20 M4 17 H20" stroke={B.red} strokeWidth={1.5} /></svg>
);
const Pin: React.FC<{ s?: number; c?: string }> = ({ s = 36, c = B.red }) => (
  <svg width={s} height={s} viewBox="0 0 24 24"><path d="M12 2 a7 7 0 0 1 7 7 c0 5 -7 13 -7 13 S5 14 5 9 a7 7 0 0 1 7 -7z" fill={c} /><circle cx={12} cy={9} r={2.6} fill="#fff" /></svg>
);

const W: [number, number, string][] = [
  [0, 0.48, "Welcome"], [0.52, 0.56, "to"], [0.64, 0.72, "the"], [0.8, 1.2, "Luminos"], [1.28, 1.6, "office"], [1.68, 1.76, "in"], [1.84, 2.72, "Guangzhou,"], [2.8, 3.04, "right"], [3.12, 3.44, "inside"], [3.52, 3.56, "the"], [3.6, 3.92, "Garden"], [4, 4.68, "Hotel."],
  [4.96, 5.12, "This"], [5.2, 5.28, "is"], [5.36, 5.52, "where"], [5.64, 5.76, "our"], [5.88, 6, "team"], [6.08, 6.4, "helps"], [6.52, 7.12, "entrepreneurs"], [7.2, 7.44, "from"], [7.52, 7.76, "all"], [7.84, 8.08, "over"], [8.16, 8.24, "the"], [8.4, 9.04, "world."],
  [9.16, 9.28, "Want"], [9.32, 9.36, "a"], [9.48, 9.6, "Hong"], [9.64, 9.76, "Kong"], [9.84, 10.64, "company?"], [10.68, 10.72, "You"], [10.8, 10.96, "don't"], [11.04, 11.12, "need"], [11.16, 11.2, "to"], [11.28, 11.44, "come"], [11.48, 11.52, "to"], [11.6, 12.4, "China."],
  [12.48, 12.96, "Everything"], [13.04, 13.12, "can"], [13.2, 13.28, "be"], [13.36, 13.44, "done"], [13.52, 14.24, "remotely,"], [14.32, 14.48, "from"], [14.56, 15.04, "start"], [15.12, 15.2, "to"], [15.44, 16.08, "finish."],
  [16.16, 16.32, "Need"], [16.36, 16.4, "a"], [16.48, 16.8, "company"], [16.88, 16.96, "in"], [17.04, 17.44, "mainland"], [17.64, 18.08, "China,"], [18.12, 18.16, "or"], [18.24, 18.28, "a"], [18.32, 19.12, "visa?"], [19.2, 19.28, "We"], [19.36, 19.44, "can"], [19.56, 19.68, "handle"], [19.8, 19.92, "that"], [20.24, 20.61, "too."],
  [20.67, 20.72, "And"], [20.8, 20.88, "if"], [20.91, 20.96, "you're"], [21.04, 21.12, "in"], [21.2, 22, "Guangzhou,"], [22.08, 22.16, "come"], [22.24, 22.32, "say"], [22.4, 22.96, "hi."], [23.08, 23.2, "Our"], [23.36, 23.52, "door"], [23.64, 23.76, "is"], [23.84, 24.56, "open."],
  [24.72, 24.88, "Message"], [24.96, 25.04, "us"], [25.12, 25.2, "on"], [25.44, 25.92, "WhatsApp."],
];

export const R11: TalkDef = {
  id: "gz-office",
  clip: "r11/r11.mp4",
  clipDur: 26.6,
  cuts: [4.9, 9.1, 12.5, 16.1, 20.6, 22.6, 25.0],
  words: W.map(([s, , w]) => [s, w]),
  hook: { eyebrow: "LUMINOS · CHINA", head: ["Inside", "our", { w: "Guangzhou", hl: true, node: <Flag h={52} /> }, "office"], until: 2.7 },
  beats: [
    { at: 2.8, until: 4.85, y: 1010, from: "bottom", node: <Pill size={42} icon={<Pin s={40} />}>Garden Hotel · Guangzhou <Flag h={34} /></Pill> },
    { at: 5.88, until: 9.0, y: 1010, from: "bottom", node: <NCard icon={<Tile bg={B.soft}><Globe /></Tile>} label="OUR TEAM" text="Helping entrepreneurs worldwide" /> },
    { at: 9.48, until: 16.0, y: 880, from: "left", node: <Pill size={40} icon={<HKFlag h={34} />}>Hong Kong company</Pill> },
    { at: 10.8, until: 16.0, y: 990, from: "right", node: <Pill size={40} icon={<Cross s={36} />}>No trip to China needed</Pill> },
    { at: 13.52, until: 16.0, y: 1100, from: "scale", boom: true, node: <Pill bg={B.red} color="#fff" glow size={42} icon={<Check s={38} c="#fff" />}>100% remote, start to finish</Pill> },
    { at: 16.48, until: 20.5, y: 880, from: "left", node: <Pill size={40} icon={<Flag h={34} />}>Company in mainland China</Pill> },
    { at: 18.32, until: 20.5, y: 990, from: "right", node: <Pill size={40} icon={<Check s={36} />}>Visas</Pill> },
    { at: 19.56, until: 20.5, y: 1100, from: "scale", node: <Pill bg={B.red} color="#fff" glow size={42} icon={<Check s={38} c="#fff" />}>We handle it</Pill> },
    { at: 21.2, until: 24.6, y: 1010, from: "bottom", node: <NCard icon={<Tile bg={B.soft}><Pin s={44} /></Tile>} label="VISIT US" text={<>Garden Hotel, Guangzhou · Our door is open</>} /> },
    { at: 24.72, until: 26.5, y: 1010, from: "bottom", node: <Pill bg={B.red} color="#fff" glow size={42} icon={<ChatIcon s={42} />}>Message us on WhatsApp</Pill> },
  ],
  ctaLine: <>Visit us in {hlSpan("Guangzhou")}, or do it all {hlSpan("remotely")}.</>,
};
