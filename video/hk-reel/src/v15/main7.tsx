/** YouTube #7: 10 mistakes in year one, 16:9. */
import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile } from "remotion";
import { F, Tok } from "../v14/brand";
import { Bed, Captions16, Chrome, chunkWords, SceneH, Sfx, Stage16, YT_FPS } from "./yt";
import { ChapterCard } from "./parts";
import { K00, K01, K02, K03, K04, K05, K06, K07, K08, K09, K10, K11, K12, K12_END } from "./chapters7";
import { WORDS_YT7 } from "./words_yt7";

type Ch = { id: string; C: React.FC; dur: number; card?: { n: string; title: Tok[] } };
const CH: Ch[] = [
  { id: "k00", C: K00, dur: 13.8 },
  { id: "k01", C: K01, dur: 17.6, card: { n: "01", title: ["Personal", "vs", { w: "business", hl: true }] } },
  { id: "k02", C: K02, dur: 14.5, card: { n: "02", title: ["Keep", "your", { w: "documents", hl: true }] } },
  { id: "k03", C: K03, dur: 17.1, card: { n: "03", title: ["The", { w: "annual return", hl: true }] } },
  { id: "k04", C: K04, dur: 13.1, card: { n: "04", title: [{ w: "Business", hl: true }, { w: "registration", hl: true }] } },
  { id: "k05", C: K05, dur: 16.0, card: { n: "05", title: ["No", "tax", "≠", { w: "no accounts", hl: true }] } },
  { id: "k06", C: K06, dur: 16.2, card: { n: "06", title: ["Your", { w: "first", hl: true }, { w: "tax return", hl: true }] } },
  { id: "k07", C: K07, dur: 17.9, card: { n: "07", title: ["Offshore", { w: "proof", hl: true }] } },
  { id: "k08", C: K08, dur: 16.4, card: { n: "08", title: ["Answer", "your", { w: "bank", hl: true }] } },
  { id: "k09", C: K09, dur: 14.3, card: { n: "09", title: ["Report", "your", { w: "changes", hl: true }] } },
  { id: "k10", C: K10, dur: 11.3, card: { n: "10", title: ["Don't", "do", "it", { w: "alone", hl: true }] } },
  { id: "k11", C: K11, dur: 14.7, card: { n: "+", title: ["With", { w: "Luminos", hl: true }] } },
  { id: "k12", C: K12, dur: K12_END },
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
export const YT7_S = PLACED[PLACED.length - 1].voAt + PLACED[PLACED.length - 1].dur;
export const YT7_CHAPTERS = PLACED.map((p) => ({ t: p.cardAt ?? p.voAt, id: p.id }));

const CHUNKS: Record<string, ReturnType<typeof chunkWords>> = Object.fromEntries(Object.entries(WORDS_YT7).map(([k, v]) => [k, chunkWords(v)]));
const f = (s: number) => Math.round(s * YT_FPS);

export const YT7: React.FC = () => (
  <AbsoluteFill style={{ fontFamily: F }}>
    <Stage16 />
    {PLACED.map((p) => (
      <React.Fragment key={p.id}>
        {p.card && p.cardAt !== undefined && (
          <Sequence from={f(p.cardAt)} durationInFrames={f(CARD + 0.4)}>
            <SceneH from={0.3} to={CARD}>
              <ChapterCard n={p.card.n} eyebrow={p.card.n === "+" ? "LUMINOS" : `MISTAKE ${Number(p.card.n)} OF 10`} title={p.card.title} />
            </SceneH>
            <Sfx at={0.05} src="sfx/whoosh.wav" vol={0.22} />
          </Sequence>
        )}
        <Sequence from={f(p.voAt)} durationInFrames={f(p.dur + 0.4)}>
          <p.C />
          <Captions16 chunks={CHUNKS[p.id]} />
          <Audio src={staticFile(`yt7/${p.id}.mp3`)} />
        </Sequence>
      </React.Fragment>
    ))}
    <Chrome tag="HONG KONG COMPANY · YEAR ONE" />
    <Bed src="yt7/music4.mp3" dur={YT7_S} vol={0.07} voEnd={YT7_S - 5.5} />
  </AbsoluteFill>
);
