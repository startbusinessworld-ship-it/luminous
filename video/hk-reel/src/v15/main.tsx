/** YouTube #1 full video: intro + 10 chapters, 16:9. EN + dubbed versions (time-warped onto the EN animation). */
import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile } from "remotion";
import { F, Tok, Warp, WarpCtx } from "../v14/brand";
import { Bed, Captions16, Chrome, chunkWords, SceneH, Sfx, Stage16, Wd, YT_FPS } from "./yt";
import { ChapterCard } from "./parts";
import { INTRO_S, YTIntro } from "./intro";
import { C01, C02, C03, C04, C05, C06, C07, C08, C09, C10, C10_END } from "./chapters";
import { WORDS_YT1 } from "./words_yt1";
import { WORDS_YT1FR } from "./words_yt1fr";
import { WORDS_YT1ES } from "./words_yt1es";
import { WORDS_YT1ZH } from "./words_yt1zh";
import { W_INTRO } from "./words_intro";
import { Lang, LANG, W } from "./i18n5";
import "./i18n1";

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

type Cfg = { lang: Lang; words: Record<string, Wd[]>; audio: string; chapter: string; tag: string; chunk?: [number, number] };
const CFG: Record<string, Cfg> = {
  en: { lang: "en", words: WORDS_YT1, audio: "yt", chapter: "CHAPTER", tag: "HONG KONG COMPANY · 2027 GUIDE" },
  fr: { lang: "fr", words: WORDS_YT1FR, audio: "yt1fr", chapter: "CHAPITRE", tag: "SOCIÉTÉ À HONG KONG · GUIDE 2027" },
  es: { lang: "es", words: WORDS_YT1ES, audio: "yt1es", chapter: "CAPÍTULO", tag: "EMPRESA EN HONG KONG · GUÍA 2027" },
  zh: { lang: "zh", words: WORDS_YT1ZH, audio: "yt1zh", chapter: "第", tag: "香港公司 · 2027 指南", chunk: [2, 17] },
};

const starts = (ws: Wd[]) => ws.filter((w, i) => i === 0 || /[.?!:。？！：]["»”]?$/.test(ws[i - 1][2])).map((w) => w[0]);
const lin = (xs: number[], ys: number[]) => (x: number) => {
  if (x <= xs[0]) return ys[0] + (x - xs[0]);
  for (let i = 1; i < xs.length; i++) if (x <= xs[i]) return ys[i - 1] + ((x - xs[i - 1]) / (xs[i] - xs[i - 1])) * (ys[i] - ys[i - 1]);
  return ys[ys.length - 1] + (x - xs[xs.length - 1]);
};
/** Warp from dubbed time to EN animation time, anchored on sentence starts. Returns [warp, dubbed duration]. */
const mkWarp = (en: Wd[], tr: Wd[], enDur: number): [Warp, number] => {
  const enEnd = en[en.length - 1][1], trEnd = tr[tr.length - 1][1];
  const d = trEnd + (enDur - enEnd);
  let a = starts(tr), b = starts(en);
  if (a.length !== b.length) { a = [0]; b = [0]; }
  const xs = [...a, trEnd, d], ys = [...b, enEnd, enDur];
  const X: number[] = [], Y: number[] = [];
  xs.forEach((x, i) => { if (!X.length || (x > X[X.length - 1] + 0.05 && ys[i] > Y[Y.length - 1] + 0.05)) { X.push(x); Y.push(ys[i]); } });
  return [{ fwd: lin(X, Y), inv: lin(Y, X) }, d];
};

type Placed = Ch & { cardAt?: number; voAt: number; d: number; warp?: Warp };
type Plan = { introD: number; introWarp?: Warp; ch: Placed[]; total: number };
const plan = (cfg: Cfg): Plan => {
  let introD = INTRO_S;
  let introWarp: Warp | undefined;
  if (cfg.lang !== "en") [introWarp, introD] = mkWarp(W_INTRO as Wd[], cfg.words.c00, INTRO_S);
  let t = introD;
  const ch = CH.map((c) => {
    let cardAt: number | undefined;
    if (c.card) { cardAt = t; t += CARD; }
    const voAt = t;
    let d = c.dur;
    let warp: Warp | undefined;
    if (cfg.lang !== "en") [warp, d] = mkWarp(WORDS_YT1[c.id], cfg.words[c.id], c.dur);
    t += d;
    return { ...c, cardAt, voAt, d, warp };
  });
  return { introD, introWarp, ch, total: t };
};
const PL: Record<string, Plan> = Object.fromEntries(Object.keys(CFG).map((k) => [k, plan(CFG[k])]));
export const YT1_S = PL.en.total;
export const YT1FR_S = PL.fr.total;
export const YT1ES_S = PL.es.total;
export const YT1ZH_S = PL.zh.total;
export const yt1Chapters = (l: string) => [{ t: 0, id: "c00" }, ...PL[l].ch.map((p) => ({ t: p.cardAt ?? p.voAt, id: p.id }))];

const f = (s: number) => Math.round(s * YT_FPS);

const Make = (l: string): React.FC => () => {
  const cfg = CFG[l];
  LANG.cur = cfg.lang;
  const P = PL[l];
  const S = P.total;
  const chunks = Object.fromEntries(Object.entries(cfg.words).filter(([k]) => k.startsWith("c")).map(([k, v]) => [k, chunkWords(v, ...(cfg.chunk ?? [6, 34]))]));
  const dub = cfg.lang !== "en";
  return (
    <AbsoluteFill style={{ fontFamily: F }}>
      <Stage16 />
      <Sequence from={0} durationInFrames={f(P.introD + 0.4)}>
        <WarpCtx.Provider value={P.introWarp ?? null}><YTIntro embedded dub={dub} /></WarpCtx.Provider>
        {dub && <Captions16 chunks={chunks.c00} />}
        {dub && <Audio src={staticFile(`${cfg.audio}/c00.mp3`)} />}
      </Sequence>
      {P.ch.map((p) => (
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
      <Bed src="yt/music4.mp3" dur={S} vol={0.07} voEnd={S - 5.5} />
    </AbsoluteFill>
  );
};
export const YT1 = Make("en");
export const YT1FR = Make("fr");
export const YT1ES = Make("es");
export const YT1ZH = Make("zh");
