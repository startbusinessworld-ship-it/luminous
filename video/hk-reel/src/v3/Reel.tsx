import React from "react";
import { AbsoluteFill, Audio, Easing, interpolate, staticFile } from "remotion";
import { Captions, Flashes, Headline, Logo, useShake } from "../layers";
import { Act2, ActCompany, ActFilings, ActNeed, ActStore, ActSuppliers, ActTax, EndCard } from "../scenes";
import { ChinaFlag } from "../layers";
import { FONT, useT } from "../ui";
import { Bubble, ChinaBadge, PhoneScreen, Problem, Sfx } from "./Sample";
import { Shot, ShotLayer } from "./shots";

export const REEL_S = 91.2;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

const SHOTS: Shot[] = [
  { src: "clips/s01.mp4", at: 0, end: 9.2, freezeAt: 6.55, still: "clips/s01_freeze.jpg", zoom: [1.0, 1.0] },
  { src: "clips/s02.mp4", at: 9.2, end: 20.2, rate: 0.91, zoom: [1.04, 1.12] },
  { src: "clips/s03.mp4", at: 20.2, end: 31.98, rate: 0.85, zoom: [1.05, 1.22] },
  { src: "clips/s04.mp4", at: 31.98, end: 41.3, rate: 0.86, zoom: [1.12, 1.02] },
  { src: "clips/s05.mp4", at: 41.3, end: 52.9, rate: 0.86, zoom: [1.02, 1.1] },
  { src: "clips/s06.mp4", at: 52.9, end: 63.9, rate: 0.91, zoom: [1.08, 1.0] },
  { src: "clips/s07.mp4", at: 63.9, end: 77.0, rate: 0.76, zoom: [1.0, 1.1] },
  { src: "clips/s04.mp4", at: 77.0, end: 80.4, clipFrom: 3.5, zoom: [1.1, 1.16] },
  { src: "clips/s08.mp4", at: 80.4, end: 91.2, rate: 0.74, zoom: [1.0, 1.08] },
];

/** Colour story: warm open, cold freeze, red danger, clean blue-warm solution. */
const Graded: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { t } = useT();
  const kf = (keys: number[], vals: number[]) => interpolate(t, keys, vals, clamp);
  const sat = kf([0, 6.55, 6.9, 9.2, 9.4, 31.9, 32.0], [1.08, 1.08, 0.35, 0.35, 0.95, 0.9, 1.08]);
  const cold = kf([6.55, 6.9, 9.2, 9.4], [0, 1, 1, 0]);
  const red = kf([20.2, 21, 31.9, 32.0], [0, 0.1, 0.14, 0]);
  const push = t < 9.2 ? interpolate(t, [0, 6.5], [0, 0.05], clamp) + interpolate(t, [6.55, 9.2], [0, 0.14], { ...clamp, easing: Easing.out(Easing.quad) }) : 0;
  return (
    <AbsoluteFill style={{ filter: `saturate(${sat}) contrast(${1.04 + cold * 0.08})`, transform: `scale(${1 + push})`, transformOrigin: "50% 30%" }}>
      {children}
      <AbsoluteFill style={{ background: `rgba(30,45,90,${cold * 0.28})`, mixBlendMode: "multiply" }} />
      <AbsoluteFill style={{ background: `rgba(200,16,46,${red})`, mixBlendMode: "multiply" }} />
    </AbsoluteFill>
  );
};

/** Overlay cards sit a bit smaller and lower so Nassim's face stays visible. */
const Cards: React.FC = () => (
  <AbsoluteFill style={{ fontFamily: FONT, transform: "scale(0.8)", transformOrigin: "50% 78%" }}>
    <Act2 />
    <ActNeed />
    <ActCompany />
    <ActStore />
    <ActSuppliers />
    <ActTax />
    <ActFilings />
  </AbsoluteFill>
);


export const Reel: React.FC = () => {
  const { t } = useT();
  const shake = useShake();
  const fadeOut = interpolate(t, [REEL_S - 0.4, REEL_S], [0, 1], clamp);
  return (
    <AbsoluteFill style={{ background: "#0A0A0A" }}>
      <AbsoluteFill style={{ transform: `translate(${shake.x}px, ${shake.y}px)` }}>
        <Graded>
          <ShotLayer shots={SHOTS}>{(s) => (s.src === "clips/s01.mp4" ? <PhoneScreen /> : null)}</ShotLayer>
        </Graded>
        <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(10,10,10,0.45) 0%, rgba(10,10,10,0) 20%, rgba(10,10,10,0) 66%, rgba(10,10,10,0.6) 100%)" }} />
        <ChinaBadge at={1.55} out={2.6} x={790} y={640} />
        <Bubble at={2.75} x={250} y={700} app="Instagram" dot="#E1306C" text="I'll take it!" tilt={-4} />
        <Bubble at={3.3} x={820} y={860} app="Snapchat" dot="#F7C600" text="Got it in L?" tilt={4} />
        <Bubble at={3.9} x={290} y={1040} app="Instagram" dot="#E1306C" text="When do you ship?" tilt={-3} />
        <Problem />
        <ChinaBadge at={53.1} out={56.2} x={800} y={470} />
        <Cards />
        <EndCard />
        <Headline />
        {t < 83.1 && <Captions top={1590} />}
      </AbsoluteFill>
      <Logo />
      <Flashes />
      <AbsoluteFill style={{ background: "#0A0A0A", opacity: fadeOut }} />
      <Audio src={staticFile("vo.mp3")} />
      <Audio src={staticFile("music.mp3")} volume={(f) => 0.15 * interpolate(f / 30, [0, 0.3, REEL_S - 1.5, REEL_S], [0, 1, 1, 0], clamp)} />
      {[1.55, 2.75, 3.3, 3.9, 53.1].map((a) => <Sfx key={a} at={a} src="sfx/pop.wav" vol={0.35} />)}
      {[5.1, 9.2, 20.2, 31.98, 41.3, 52.9, 63.9, 77.0, 80.4].map((a) => <Sfx key={a} at={a - 0.15} src="sfx/whoosh.wav" vol={0.4} />)}
      <Sfx at={6.5} src="sfx/scratch.wav" vol={0.6} />
      {[7.75, 29.6, 32.15, 68.9].map((a) => <Sfx key={a} at={a} src="sfx/boom.wav" vol={0.8} />)}
    </AbsoluteFill>
  );
};
