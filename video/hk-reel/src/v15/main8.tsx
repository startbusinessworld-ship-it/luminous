/** YouTube #8: selling online with a HK company, 16:9. */
import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile } from "remotion";
import { F, Tok } from "../v14/brand";
import { Bed, Captions16, Chrome, chunkWords, SceneH, Sfx, Stage16, YT_FPS } from "./yt";
import { ChapterCard } from "./parts";
import { M00, M01, M02, M03, M04, M05, M06, M07, M08, M09, M09_END } from "./chapters8";
import { WORDS_YT8 } from "./words_yt8";

type Ch = { id: string; C: React.FC; dur: number; card?: { n: string; title: Tok[] } };
const CH: Ch[] = [
  { id: "m00", C: M00, dur: 16.2 },
  { id: "m01", C: M01, dur: 14.3, card: { n: "01", title: ["Why", { w: "Hong Kong?", hl: true }] } },
  { id: "m02", C: M02, dur: 23.6, card: { n: "02", title: [{ w: "Stripe", hl: true }] } },
  { id: "m03", C: M03, dur: 15.1, card: { n: "03", title: [{ w: "PayPal", hl: true }] } },
  { id: "m04", C: M04, dur: 10.2, card: { n: "04", title: [{ w: "Shopify", hl: true }] } },
  { id: "m05", C: M05, dur: 12.5, card: { n: "05", title: [{ w: "Amazon", hl: true }] } },
  { id: "m06", C: M06, dur: 15.7, card: { n: "06", title: ["The", { w: "business account", hl: true }] } },
  { id: "m07", C: M07, dur: 19.3, card: { n: "07", title: ["Three", { w: "rules", hl: true }] } },
  { id: "m08", C: M08, dur: 13.0, card: { n: "+", title: ["With", { w: "Luminos", hl: true }] } },
  { id: "m09", C: M09, dur: M09_END },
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
export const YT8_S = PLACED[PLACED.length - 1].voAt + PLACED[PLACED.length - 1].dur;
export const YT8_CHAPTERS = PLACED.map((p) => ({ t: p.cardAt ?? p.voAt, id: p.id }));

const CHUNKS: Record<string, ReturnType<typeof chunkWords>> = Object.fromEntries(Object.entries(WORDS_YT8).map(([k, v]) => [k, chunkWords(v)]));
const f = (s: number) => Math.round(s * YT_FPS);

export const YT8: React.FC = () => (
  <AbsoluteFill style={{ fontFamily: F }}>
    <Stage16 />
    {PLACED.map((p) => (
      <React.Fragment key={p.id}>
        {p.card && p.cardAt !== undefined && (
          <Sequence from={f(p.cardAt)} durationInFrames={f(CARD + 0.4)}>
            <SceneH from={0.3} to={CARD}>
              <ChapterCard n={p.card.n} eyebrow={p.card.n === "+" ? "LUMINOS" : `CHAPTER ${Number(p.card.n)}`} title={p.card.title} />
            </SceneH>
            <Sfx at={0.05} src="sfx/whoosh.wav" vol={0.22} />
          </Sequence>
        )}
        <Sequence from={f(p.voAt)} durationInFrames={f(p.dur + 0.4)}>
          <p.C />
          <Captions16 chunks={CHUNKS[p.id]} />
          <Audio src={staticFile(`yt8/${p.id}.mp3`)} />
        </Sequence>
      </React.Fragment>
    ))}
    <Chrome tag="SELL ONLINE · HONG KONG COMPANY" />
    <Bed src="yt8/music4.mp3" dur={YT8_S} vol={0.07} voEnd={YT8_S - 5.5} />
  </AbsoluteFill>
);
