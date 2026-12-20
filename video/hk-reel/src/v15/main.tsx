/** YouTube #1 full video: intro + 10 chapters, 16:9. */
import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile } from "remotion";
import { F } from "../v14/brand";
import { Tok } from "../v14/brand";
import { Bed, Captions16, Chrome, chunkWords, SceneH, Sfx, Stage16, YT_FPS } from "./yt";
import { ChapterCard } from "./parts";
import { INTRO_S, YTIntro } from "./intro";
import { C01, C02, C03, C04, C05, C06, C07, C08, C09, C10, C10_END } from "./chapters";
import { WORDS_YT1 } from "./words_yt1";

type Ch = { id: string; C: React.FC; dur: number; card?: { n: string; title: Tok[] } };
const CH: Ch[] = [
  { id: "c01", C: C01, dur: 47.6 },
  { id: "c02", C: C02, dur: 66.2, card: { n: "02", title: [{ w: "Offshore,", hl: true }, "explained"] } },
  { id: "c03", C: C03, dur: 50.4, card: { n: "03", title: ["How", "it", { w: "works", hl: true }] } },
  { id: "c04", C: C04, dur: 41.7, card: { n: "04", title: ["Your", { w: "documents", hl: true }] } },
  { id: "c05", C: C05, dur: 34.8, card: { n: "05", title: ["How", { w: "long?", hl: true }] } },
  { id: "c06", C: C06, dur: 28.1, card: { n: "06", title: ["What", "you", { w: "receive", hl: true }] } },
  { id: "c07", C: C07, dur: 33.2, card: { n: "07", title: ["Business", { w: "account", hl: true }] } },
  { id: "c08", C: C08, dur: 25.2, card: { n: "08", title: [{ w: "Every", hl: true }, { w: "year", hl: true }] } },
  { id: "c09", C: C09, dur: 32.2, card: { n: "09", title: ["Quick", { w: "answers", hl: true }] } },
  { id: "c10", C: C10, dur: C10_END, card: { n: "10", title: [{ w: "Recap", hl: true }] } },
];
const CARD = 2.6;
const START = 41.5;

type Placed = Ch & { cardAt?: number; voAt: number };
const PLACED: Placed[] = (() => {
  let t = START;
  return CH.map((c) => {
    let cardAt: number | undefined;
    if (c.card) { cardAt = t; t += CARD; }
    const voAt = t;
    t += c.dur;
    return { ...c, cardAt, voAt };
  });
})();
export const YT1_S = PLACED[PLACED.length - 1].voAt + PLACED[PLACED.length - 1].dur;
export const YT1_CHAPTERS = [{ t: 0, n: "Intro" }, ...PLACED.map((p) => ({ t: p.cardAt ?? p.voAt, n: p.id }))];

const CHUNKS: Record<string, ReturnType<typeof chunkWords>> = Object.fromEntries(Object.entries(WORDS_YT1).map(([k, v]) => [k, chunkWords(v)]));
const f = (s: number) => Math.round(s * YT_FPS);

export const YT1: React.FC = () => (
  <AbsoluteFill style={{ fontFamily: F }}>
    <Stage16 />
    <Sequence from={0} durationInFrames={f(START + 0.4)}>
      <YTIntro embedded />
    </Sequence>
    {PLACED.map((p, i) => (
      <React.Fragment key={p.id}>
        {p.card && p.cardAt !== undefined && (
          <Sequence from={f(p.cardAt)} durationInFrames={f(CARD + 0.4)}>
            <SceneH from={0.3} to={CARD}>
              <ChapterCard n={p.card.n} eyebrow={`CHAPTER ${i + 1}`} title={p.card.title} />
            </SceneH>
            <Sfx at={0.05} src="sfx/whoosh.wav" vol={0.22} />
          </Sequence>
        )}
        <Sequence from={f(p.voAt)} durationInFrames={f(p.dur + 0.4)}>
          <p.C />
          <Captions16 chunks={CHUNKS[p.id]} />
          <Audio src={staticFile(`yt/${p.id}.mp3`)} />
        </Sequence>
      </React.Fragment>
    ))}
    <Chrome tag="HONG KONG COMPANY · 2027 GUIDE" />
    <Bed src="yt/music4.mp3" dur={YT1_S} vol={0.07} voEnd={YT1_S - 5.5} />
  </AbsoluteFill>
);
