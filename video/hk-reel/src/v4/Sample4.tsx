import React from "react";
import { AbsoluteFill, Audio, interpolate, staticFile } from "remotion";
import { SceneProblem, SceneSells, SceneSocial, SceneWorks } from "./act1";
import { clamp, Stage, useT } from "./brand";
import { Captions, Logo, Music, Scene, Sfx } from "./kit";

export const SAMPLE4_S = 9.2;

export const Sample4: React.FC = () => {
  const { t } = useT();
  const danger = interpolate(t, [6.4, 6.9], [0, 1], clamp);
  return (
    <AbsoluteFill>
      <Stage danger={danger} />
      <Scene from={0} to={2.55} first><SceneSells /></Scene>
      <Scene from={2.55} to={5.1}><SceneSocial /></Scene>
      <Scene from={5.1} to={6.55}><SceneWorks /></Scene>
      <Scene from={6.55} to={9.2} last><SceneProblem /></Scene>
      <Logo />
      <Captions />
      <AbsoluteFill style={{ background: "#000", opacity: interpolate(t, [SAMPLE4_S - 0.3, SAMPLE4_S], [0, 1], clamp) }} />
      <Audio src={staticFile("vo.mp3")} />
      <Music dur={SAMPLE4_S} />
      {[2.55, 5.1, 6.55].map((a) => <Sfx key={a} at={a - 0.2} src="sfx/whoosh.wav" vol={0.4} />)}
      {[0.7, 1.9, 2.85, 3.35, 3.9, 4.4].map((a) => <Sfx key={a} at={a} src="sfx/pop.wav" vol={0.3} />)}
      <Sfx at={7.85} src="sfx/boom.wav" vol={0.7} />
    </AbsoluteFill>
  );
};
