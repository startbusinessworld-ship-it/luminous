/** YouTube #5: Luminos, your base in Asia (home page), 16:9. EN + dubbed versions (time-warped onto the EN animation). */
import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile } from "remotion";
import { F, Tok, WarpCtx, Warp } from "../v14/brand";
import { Bed, Captions16, Chrome, chunkWords, SceneH, Sfx, Stage16, Wd, YT_FPS } from "./yt";
import { ChapterCard } from "./parts";
import { G00, G01, G02, G03, G04, G05, G06, G06_END } from "./chapters5";
import { WORDS_YT5 } from "./words_yt5";
import { WORDS_YT5FR } from "./words_yt5fr";
import { WORDS_YT5ES } from "./words_yt5es";
import { WORDS_YT5ZH } from "./words_yt5zh";
import { Lang, LANG, T, W } from "./i18n5";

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
const TAIL_LAST = G06_END - 4.28; // EN g06 voice is 4.28 s

type Cfg = { lang: Lang; words: Record<string, Wd[]>; audio: string; voDur: Record<string, number>; chapter: string; tag: string; chunk?: [number, number] };
const CFG: Record<string, Cfg> = {
  en: { lang: "en", words: WORDS_YT5, audio: "yt5", voDur: {}, chapter: "CHAPTER", tag: "HONG KONG · CHINA · VISAS" },
  fr: { lang: "fr", words: WORDS_YT5FR, audio: "yt5fr", voDur: {}, chapter: "CHAPITRE", tag: "HONG KONG · CHINE · VISAS" },
  es: { lang: "es", words: WORDS_YT5ES, audio: "yt5es", voDur: {}, chapter: "CAPÍTULO", tag: "HONG KONG · CHINA · VISADOS" },
  zh: { lang: "zh", words: WORDS_YT5ZH, audio: "yt5zh", voDur: {}, chapter: "第", tag: "香港 · 中国内地 · 签证", chunk: [2, 17] },
};

/* sentence starts, for the warp anchors */
const starts = (ws: Wd[]) => ws.filter((w, i) => i === 0 || /[.?!:。？！：]["»”]?$/.test(ws[i - 1][2])).map((w) => w[0]);
const lin = (xs: number[], ys: number[]) => (x: number) => {
  if (x <= xs[0]) return ys[0] + (x - xs[0]);
  for (let i = 1; i < xs.length; i++) if (x <= xs[i]) return ys[i - 1] + ((x - xs[i - 1]) / (xs[i] - xs[i - 1])) * (ys[i] - ys[i - 1]);
  return ys[ys.length - 1] + (x - xs[xs.length - 1]);
};

type Placed = Ch & { cardAt?: number; voAt: number; d: number; warp?: Warp };
const place = (cfg: Cfg): Placed[] => {
  let t = 0;
  return CH.map((c) => {
    let cardAt: number | undefined;
    if (c.card) { cardAt = t; t += CARD; }
    const voAt = t;
    let d = c.dur;
    let warp: Warp | undefined;
    if (cfg.lang !== "en") {
      const en = WORDS_YT5[c.id], tr = cfg.words[c.id];
      const enEnd = en[en.length - 1][1], trEnd = tr[tr.length - 1][1];
      const tail = c.id === "g06" ? TAIL_LAST : c.dur - enEnd;
      d = trEnd + tail;
      let a = starts(tr), b = starts(en);
      if (a.length !== b.length) { a = [0]; b = [0]; }
      const xs = [...a, trEnd, d], ys = [...b, enEnd, c.dur];
      // keep strictly increasing
      const X: number[] = [], Y: number[] = [];
      xs.forEach((x, i) => { if (!X.length || (x > X[X.length - 1] + 0.05 && ys[i] > Y[Y.length - 1] + 0.05)) { X.push(x); Y.push(ys[i]); } });
      warp = { fwd: lin(X, Y), inv: lin(Y, X) };
    }
    t += d;
    return { ...c, cardAt, voAt, d, warp };
  });
};
const PL: Record<string, Placed[]> = Object.fromEntries(Object.keys(CFG).map((k) => [k, place(CFG[k])]));
const total = (p: Placed[]) => p[p.length - 1].voAt + p[p.length - 1].d;
export const YT5_S = total(PL.en);
export const YT5FR_S = total(PL.fr);
export const YT5ES_S = total(PL.es);
export const YT5ZH_S = total(PL.zh);
export const yt5Chapters = (l: string) => PL[l].map((p) => ({ t: p.cardAt ?? p.voAt, id: p.id }));

const f = (s: number) => Math.round(s * YT_FPS);

const Make = (l: string): React.FC => () => {
  const cfg = CFG[l];
  LANG.cur = cfg.lang;
  const placed = PL[l];
  const S = total(placed);
  const chunks = Object.fromEntries(Object.entries(cfg.words).filter(([k]) => k.startsWith("g")).map(([k, v]) => [k, chunkWords(v, ...(cfg.chunk ?? [6, 34]))]));
  return (
    <AbsoluteFill style={{ fontFamily: F }}>
      <Stage16 />
      {placed.map((p) => (
        <React.Fragment key={p.id}>
          {p.card && p.cardAt !== undefined && (
            <Sequence from={f(p.cardAt)} durationInFrames={f(CARD + 0.4)}>
              <SceneH from={0.3} to={CARD}>
                <ChapterCard n={p.card.n} eyebrow={cfg.lang === "zh" ? `第 ${Number(p.card.n)} 章` : `${cfg.chapter} ${Number(p.card.n)}`} title={W(p.card.title)} />
              </SceneH>
              <Sfx at={0.05} src="sfx/whoosh.wav" vol={0.22} />
            </Sequence>
          )}
          <Sequence from={f(p.voAt)} durationInFrames={f(p.d + 0.4)}>
            <WarpCtx.Provider value={p.warp ?? null}><p.C /></WarpCtx.Provider>
            <Captions16 chunks={chunks[p.id]} />
            <Audio src={staticFile(`${cfg.audio}/${p.id}.mp3`)} />
          </Sequence>
        </React.Fragment>
      ))}
      <Chrome tag={cfg.tag} />
      <Bed src="yt5/music4.mp3" dur={S} vol={0.07} voEnd={S - 5.8} />
    </AbsoluteFill>
  );
};
export const YT5 = Make("en");
export const YT5FR = Make("fr");
export const YT5ES = Make("es");
export const YT5ZH = Make("zh");
void T;
