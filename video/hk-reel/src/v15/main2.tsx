/** YouTube #2: "0% tax in Hong Kong: true or false?" 16:9. */
import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile } from "remotion";
import { F, Tok } from "../v14/brand";
import { Bed, Captions16, Chrome, chunkWords, SceneH, Sfx, Stage16, YT_FPS } from "./yt";
import { ChapterCard } from "./parts";
import { D00, D01, D02, D03, D04, D05, D06, D07, D08, D08_END } from "./chapters2";
import { WORDS_YT2 } from "./words_yt2";

type Ch = { id: string; C: React.FC; dur: number; card?: { n: string; title: Tok[] } };
const CH: Ch[] = [
  { id: "d00", C: D00, dur: 23.0 },
  { id: "d01", C: D01, dur: 21.5, card: { n: "01", title: ["Where", { w: "0%", hl: true }, "comes", "from"] } },
  { id: "d02", C: D02, dur: 21.3, card: { n: "02", title: ["What's", { w: "true", hl: true }] } },
  { id: "d03", C: D03, dur: 24.2, card: { n: "03", title: ["The", { w: "conditions", hl: true }] } },
  { id: "d04", C: D04, dur: 36.4, card: { n: "04", title: ["What's", { w: "false", hl: true }] } },
  { id: "d05", C: D05, dur: 17.8, card: { n: "05", title: ["Your", { w: "personal", hl: true }, "tax"] } },
  { id: "d06", C: D06, dur: 32.1, card: { n: "06", title: ["Three", { w: "examples", hl: true }] } },
  { id: "d07", C: D07, dur: 22.3, card: { n: "07", title: ["Keep", "it", { w: "clean", hl: true }] } },
  { id: "d08", C: D08, dur: D08_END, card: { n: "08", title: [{ w: "Recap", hl: true }] } },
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
export const YT2_S = PLACED[PLACED.length - 1].voAt + PLACED[PLACED.length - 1].dur;
export const YT2_CHAPTERS = PLACED.map((p) => ({ t: p.cardAt ?? p.voAt, id: p.id }));

const CHUNKS: Record<string, ReturnType<typeof chunkWords>> = Object.fromEntries(Object.entries(WORDS_YT2).map(([k, v]) => [k, chunkWords(v)]));
const f = (s: number) => Math.round(s * YT_FPS);

export const YT2: React.FC = () => (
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
          <Audio src={staticFile(`yt2/${p.id}.mp3`)} />
        </Sequence>
      </React.Fragment>
    ))}
    <Chrome tag="0% TAX · TRUE OR FALSE?" />
    <Bed src="yt2/music4.mp3" dur={YT2_S} vol={0.07} voEnd={YT2_S - 5.5} />
  </AbsoluteFill>
);
