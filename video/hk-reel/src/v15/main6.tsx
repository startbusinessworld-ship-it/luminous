/** YouTube #6: Buying from China safely, 16:9. */
import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile } from "remotion";
import { F, Tok } from "../v14/brand";
import { Bed, Captions16, Chrome, chunkWords, SceneH, Sfx, Stage16, YT_FPS } from "./yt";
import { ChapterCard } from "./parts";
import { H00, H01, H02, H03, H04, H05, H06, H07, H08, H09, H09_END } from "./chapters6";
import { WORDS_YT6 } from "./words_yt6";

type Ch = { id: string; C: React.FC; dur: number; card?: { n: string; title: Tok[] } };
const CH: Ch[] = [
  { id: "h00", C: H00, dur: 14.8 },
  { id: "h01", C: H01, dur: 21.8, card: { n: "01", title: ["Is", "it", { w: "real?", hl: true }] } },
  { id: "h02", C: H02, dur: 18.4, card: { n: "02", title: [{ w: "Factory", hl: true }, "or", { w: "trader?", hl: true }] } },
  { id: "h03", C: H03, dur: 13.8, card: { n: "03", title: [{ w: "Samples", hl: true }, "first"] } },
  { id: "h04", C: H04, dur: 16.3, card: { n: "04", title: ["In", { w: "writing", hl: true }] } },
  { id: "h05", C: H05, dur: 22.6, card: { n: "05", title: ["Pay", { w: "safely", hl: true }] } },
  { id: "h06", C: H06, dur: 13.6, card: { n: "06", title: [{ w: "Inspect", hl: true }, "first"] } },
  { id: "h07", C: H07, dur: 13.1, card: { n: "07", title: ["Go", "and", { w: "see", hl: true }] } },
  { id: "h08", C: H08, dur: 21.9, card: { n: "+", title: ["Where", { w: "Luminos", hl: true }, "helps"] } },
  { id: "h09", C: H09, dur: H09_END },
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
export const YT6_S = PLACED[PLACED.length - 1].voAt + PLACED[PLACED.length - 1].dur;
export const YT6_CHAPTERS = PLACED.map((p) => ({ t: p.cardAt ?? p.voAt, id: p.id }));

const CHUNKS: Record<string, ReturnType<typeof chunkWords>> = Object.fromEntries(Object.entries(WORDS_YT6).map(([k, v]) => [k, chunkWords(v)]));
const f = (s: number) => Math.round(s * YT_FPS);

export const YT6: React.FC = () => (
  <AbsoluteFill style={{ fontFamily: F }}>
    <Stage16 />
    {PLACED.map((p) => (
      <React.Fragment key={p.id}>
        {p.card && p.cardAt !== undefined && (
          <Sequence from={f(p.cardAt)} durationInFrames={f(CARD + 0.4)}>
            <SceneH from={0.3} to={CARD}>
              <ChapterCard n={p.card.n} eyebrow={p.card.n === "+" ? "LUMINOS" : `CHECK ${Number(p.card.n)} OF 7`} title={p.card.title} />
            </SceneH>
            <Sfx at={0.05} src="sfx/whoosh.wav" vol={0.22} />
          </Sequence>
        )}
        <Sequence from={f(p.voAt)} durationInFrames={f(p.dur + 0.4)}>
          <p.C />
          <Captions16 chunks={CHUNKS[p.id]} />
          <Audio src={staticFile(`yt6/${p.id}.mp3`)} />
        </Sequence>
      </React.Fragment>
    ))}
    <Chrome tag="BUYING FROM CHINA · 7 CHECKS" />
    <Bed src="yt6/music4.mp3" dur={YT6_S} vol={0.07} voEnd={YT6_S - 5.5} />
  </AbsoluteFill>
);
