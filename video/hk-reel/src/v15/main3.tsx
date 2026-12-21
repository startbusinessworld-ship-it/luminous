/** YouTube #3: HK business account as a non-resident, 16:9. */
import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile } from "remotion";
import { F, Tok } from "../v14/brand";
import { Bed, Captions16, Chrome, chunkWords, SceneH, Sfx, Stage16, YT_FPS } from "./yt";
import { ChapterCard } from "./parts";
import { E00, E01, E02, E03, E04, E05, E06, E06_END } from "./chapters3";
import { WORDS_YT3 } from "./words_yt3";

type Ch = { id: string; C: React.FC; dur: number; card?: { n: string; title: Tok[] } };
const CH: Ch[] = [
  { id: "e00", C: E00, dur: 20.4 },
  { id: "e01", C: E01, dur: 25.0, card: { n: "01", title: ["Your", { w: "options", hl: true }] } },
  { id: "e02", C: E02, dur: 19.8, card: { n: "02", title: ["What", "the", "bank", { w: "asks", hl: true }] } },
  { id: "e03", C: E03, dur: 23.0, card: { n: "03", title: ["Your", { w: "documents", hl: true }] } },
  { id: "e04", C: E04, dur: 22.8, card: { n: "04", title: ["The", { w: "mistakes", hl: true }] } },
  { id: "e05", C: E05, dur: 18.9, card: { n: "05", title: ["How", "we", { w: "help", hl: true }] } },
  { id: "e06", C: E06, dur: E06_END, card: { n: "06", title: [{ w: "Recap", hl: true }] } },
];
const CARD = 2.4;

type Placed = Ch & { cardAt?: number; voAt: number };
const PLACED: Placed[] = (() => {
  let t = 0;
  return CH.map((c) => {
    let cardAt: number | undefined;
    if (c.card) { cardAt = t; t += CARD; }
    const voAt = t;
    t += c.dur;
    return { ...c, cardAt, voAt };
  });
})();
export const YT3_S = PLACED[PLACED.length - 1].voAt + PLACED[PLACED.length - 1].dur;
export const YT3_CHAPTERS = PLACED.map((p) => ({ t: p.cardAt ?? p.voAt, id: p.id }));

const CHUNKS: Record<string, ReturnType<typeof chunkWords>> = Object.fromEntries(Object.entries(WORDS_YT3).map(([k, v]) => [k, chunkWords(v)]));
const f = (s: number) => Math.round(s * YT_FPS);

export const YT3: React.FC = () => (
  <AbsoluteFill style={{ fontFamily: F }}>
    <Stage16 />
    {PLACED.map((p) => (
      <React.Fragment key={p.id}>
        {p.card && p.cardAt !== undefined && (
          <Sequence from={f(p.cardAt)} durationInFrames={f(CARD + 0.4)}>
            <SceneH from={0.3} to={CARD}>
              <ChapterCard n={p.card.n} eyebrow={`CHAPTER ${Number(p.card.n)}`} title={p.card.title} />
            </SceneH>
            <Sfx at={0.05} src="sfx/whoosh.wav" vol={0.22} />
          </Sequence>
        )}
        <Sequence from={f(p.voAt)} durationInFrames={f(p.dur + 0.4)}>
          <p.C />
          <Captions16 chunks={CHUNKS[p.id]} />
          <Audio src={staticFile(`yt3/${p.id}.mp3`)} />
        </Sequence>
      </React.Fragment>
    ))}
    <Chrome tag="HK BUSINESS ACCOUNT · NON-RESIDENTS" />
    <Bed src="yt3/music4.mp3" dur={YT3_S} vol={0.07} voEnd={YT3_S - 5.5} />
  </AbsoluteFill>
);
