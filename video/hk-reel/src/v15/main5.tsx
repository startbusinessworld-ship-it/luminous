/** YouTube #5: Luminos, your base in Asia (home page), 16:9. */
import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile } from "remotion";
import { F, Tok } from "../v14/brand";
import { Bed, Captions16, Chrome, chunkWords, SceneH, Sfx, Stage16, YT_FPS } from "./yt";
import { ChapterCard } from "./parts";
import { G00, G01, G02, G03, G04, G05, G06, G06_END } from "./chapters5";
import { WORDS_YT5 } from "./words_yt5";

type Ch = { id: string; C: React.FC; dur: number; card?: { n: string; title: Tok[] } };
const CH: Ch[] = [
  { id: "g00", C: G00, dur: 18.6 },
  { id: "g01", C: G01, dur: 19.6, card: { n: "01", title: ["A", { w: "Hong Kong", hl: true }, "company"] } },
  { id: "g02", C: G02, dur: 16.4, card: { n: "02", title: ["A", { w: "China", hl: true }, "company"] } },
  { id: "g03", C: G03, dur: 16.0, card: { n: "03", title: [{ w: "China", hl: true }, { w: "visas", hl: true }] } },
  { id: "g04", C: G04, dur: 15.6, card: { n: "04", title: ["Why", { w: "Luminos", hl: true }] } },
  { id: "g05", C: G05, dur: 14.8, card: { n: "05", title: ["Find", "your", "way", "on", "the", { w: "site", hl: true }] } },
  { id: "g06", C: G06, dur: G06_END },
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
export const YT5_S = PLACED[PLACED.length - 1].voAt + PLACED[PLACED.length - 1].dur;
export const YT5_CHAPTERS = PLACED.map((p) => ({ t: p.cardAt ?? p.voAt, id: p.id }));

const CHUNKS: Record<string, ReturnType<typeof chunkWords>> = Object.fromEntries(Object.entries(WORDS_YT5).map(([k, v]) => [k, chunkWords(v)]));
const f = (s: number) => Math.round(s * YT_FPS);

export const YT5: React.FC = () => (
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
          <Audio src={staticFile(`yt5/${p.id}.mp3`)} />
        </Sequence>
      </React.Fragment>
    ))}
    <Chrome tag="HONG KONG · CHINA · VISAS" />
    <Bed src="yt5/music4.mp3" dur={YT5_S} vol={0.07} voEnd={YT5_S - 5.8} />
  </AbsoluteFill>
);
