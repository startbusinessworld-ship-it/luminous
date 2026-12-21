/** YouTube #4: HK vs Dubai vs UK vs Singapore, 16:9. */
import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile } from "remotion";
import { F, Tok } from "../v14/brand";
import { Bed, Captions16, Chrome, chunkWords, SceneH, Sfx, Stage16, YT_FPS } from "./yt";
import { ChapterCard } from "./parts";
import { F00, F01, F02, F03, F04, F05, F06, F06_END } from "./chapters4";
import { WORDS_YT4 } from "./words_yt4";

type Ch = { id: string; C: React.FC; dur: number; card?: { n: string; title: Tok[] } };
const CH: Ch[] = [
  { id: "f00", C: F00, dur: 18.5 },
  { id: "f01", C: F01, dur: 22.2, card: { n: "01", title: [{ w: "Dubai", hl: true }] } },
  { id: "f02", C: F02, dur: 22.1, card: { n: "02", title: ["The", { w: "UK", hl: true }] } },
  { id: "f03", C: F03, dur: 15.8, card: { n: "03", title: [{ w: "Singapore", hl: true }] } },
  { id: "f04", C: F04, dur: 23.5, card: { n: "04", title: [{ w: "Hong Kong", hl: true }] } },
  { id: "f05", C: F05, dur: 20.5, card: { n: "05", title: ["Who", "should", { w: "choose", hl: true }, { w: "what?", hl: true }] } },
  { id: "f06", C: F06, dur: F06_END },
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
export const YT4_S = PLACED[PLACED.length - 1].voAt + PLACED[PLACED.length - 1].dur;
export const YT4_CHAPTERS = PLACED.map((p) => ({ t: p.cardAt ?? p.voAt, id: p.id }));

const CHUNKS: Record<string, ReturnType<typeof chunkWords>> = Object.fromEntries(Object.entries(WORDS_YT4).map(([k, v]) => [k, chunkWords(v)]));
const f = (s: number) => Math.round(s * YT_FPS);

export const YT4: React.FC = () => (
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
          <Audio src={staticFile(`yt4/${p.id}.mp3`)} />
        </Sequence>
      </React.Fragment>
    ))}
    <Chrome tag="HK · DUBAI · UK · SINGAPORE" />
    <Bed src="yt4/music4.mp3" dur={YT4_S} vol={0.07} voEnd={YT4_S - 5.5} />
  </AbsoluteFill>
);
