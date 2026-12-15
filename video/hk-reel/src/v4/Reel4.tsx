import React from "react";
import { AbsoluteFill, Audio, interpolate, staticFile } from "remotion";
import { SceneProblem, SceneSells, SceneSocial } from "./act1";
import { SceneBank, SceneCompany, SceneCTA, SceneFilings, SceneFlow, SceneNeed, SceneNoTransfers, SceneStore, SceneSuppliers, SceneTax, SceneTerritorial, SceneZero } from "./act2";
import { B, clamp, F, Stage, useT } from "./brand";
import { Logo, Music, Scene, Sfx } from "./kit";
import { CHUNKS4, S } from "./timing";

export const REEL4_S = 87.0;

/** Captions driven by the real word timings of the new voiceover. */
const Captions4: React.FC = () => {
  const { t } = useT();
  if (t > S(30) - 0.1) return null;
  const c = CHUNKS4.find((x) => t >= x.s && t < x.e);
  if (!c) return null;
  const p = interpolate(t, [c.s, c.s + 0.2], [0, 1], clamp);
  return (
    <div style={{ position: "absolute", left: 110, right: 110, top: 1350, display: "flex", justifyContent: "center", flexWrap: "wrap", gap: 16, fontFamily: F, opacity: p, transform: `translateY(${(1 - p) * 16}px)` }}>
      {c.words.map((w, i) => {
        const active = t >= w.s - 0.03 && t < w.e + 0.08;
        return (
          <span key={i} style={{ position: "relative", fontSize: 54, fontWeight: 650, letterSpacing: "-0.02em", color: active ? B.white : "rgba(255,255,255,0.6)", textShadow: "0 4px 24px rgba(0,0,0,0.6)" }}>
            {w.w}
            <span style={{ position: "absolute", left: 0, right: 0, bottom: -6, height: 6, borderRadius: 3, background: B.red, transformOrigin: "left", transform: `scaleX(${active ? 1 : 0})`, boxShadow: "0 0 14px rgba(211,9,50,0.8)" }} />
          </span>
        );
      })}
    </div>
  );
};

/** Screen shake on hard hits. */
const useShake = () => {
  const { t } = useT();
  let x = 0, y = 0;
  for (const [at, k] of [[25.92, 22], [S(7) + 0.15, 8]] as [number, number][]) {
    const d = t - at;
    if (d >= 0 && d < 0.5) {
      const a = k * Math.exp(-d * 9);
      x += a * Math.sin(d * 90);
      y += a * Math.cos(d * 70);
    }
  }
  return { x, y };
};

// Scene boundaries (cut on sentence gaps)
const CUTS = [0, S(1) - 0.04, S(2) - 0.1, S(4) - 0.08, S(8) - 0.06, S(11) - 0.04, S(12) - 0.06, S(14) - 0.02, S(16) - 0.04, S(18) - 0.02, S(20) - 0.06, S(23) - 0.02, S(24) - 0.02, S(26) - 0.02, S(28) - 0.02, REEL4_S];
const SCENES = [SceneSells, SceneSocial, SceneProblem, SceneBank, SceneTax, SceneNeed, SceneCompany, SceneStore, SceneNoTransfers, SceneSuppliers, SceneFlow, SceneZero, SceneTerritorial, SceneFilings, SceneCTA];

export const Reel4: React.FC = () => {
  const { t } = useT();
  const danger = interpolate(t, [S(4) - 0.3, S(4) + 0.3, S(11) - 0.3, S(11) + 0.2], [0, 1, 1, 0], clamp);
  const shake = useShake();
  const flash = Math.max(interpolate(t, [S(11) + 0.96, S(11) + 1.3], [0.22, 0], clamp) * (t > S(11) + 0.96 ? 1 : 0), 0);
  return (
    <AbsoluteFill>
      <Stage danger={danger} />
      <AbsoluteFill style={{ transform: `translate(${shake.x}px, ${shake.y}px) scale(0.86)`, transformOrigin: "540px 900px" }}>
        {SCENES.map((C, i) => (
          <Scene key={i} from={CUTS[i]} to={CUTS[i + 1]} first={i === 0} last={i === SCENES.length - 1}>
            <C />
          </Scene>
        ))}
      </AbsoluteFill>
      <Logo />
      <Captions4 />
      
      <AbsoluteFill style={{ background: "#000", opacity: interpolate(t, [REEL4_S - 0.4, REEL4_S], [0, 1], clamp) }} />
      <Audio src={staticFile("vo4.mp3")} />
      <Music dur={REEL4_S} vol={0.05} src="music4.mp3" voEnd={84.85} />
      {CUTS.slice(1, -1).map((a) => <Sfx key={a} at={a - 0.2} src="sfx/whoosh.wav" vol={0.35} />)}
      {[0.7, 1.9, 2.95, 3.3, 3.65, 4.0, 52.4, 52.9, 55.3].map((a) => <Sfx key={a} at={a} src="sfx/pop.wav" vol={0.28} />)}
      {[7.95, S(7) + 0.15, 25.92, 28.24, 64.4].map((a) => <Sfx key={a} at={a} src="sfx/boom.wav" vol={0.7} />)}
    </AbsoluteFill>
  );
};
