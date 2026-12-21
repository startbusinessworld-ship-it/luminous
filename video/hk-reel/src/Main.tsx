import React from "react";
import { AbsoluteFill, Audio, staticFile } from "remotion";
import { Background, Captions, Character, Flashes, Headline, Logo, useShake } from "./layers";
import { Scenes } from "./scenes";

export const HKReel: React.FC = () => {
  const shake = useShake();
  return (
    <AbsoluteFill style={{ background: "#111521" }}>
      <AbsoluteFill style={{ transform: `translate(${shake.x}px, ${shake.y}px)` }}>
        <Background />
        <Character />
        <Scenes />
        <Headline />
        <Captions />
      </AbsoluteFill>
      <Logo />
      <Flashes />
      <Audio src={staticFile("vo.mp3")} />
    </AbsoluteFill>
  );
};
