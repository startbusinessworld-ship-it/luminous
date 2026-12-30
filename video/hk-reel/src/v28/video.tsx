import React from "react";
import { AbsoluteFill, Audio, Img, Sequence, staticFile, useCurrentFrame } from "remotion";
import { F } from "../v14/brand";
import { Bed, Captions16, Chrome, chunkWords, SceneH, Sfx, Stage16, YT_FPS } from "../v15/yt";
import { ChapterCard } from "../v15/parts";
import { resolver, Scene28, T4 } from "./kit";
const CARD = 1.9; const f = (s: number) => Math.round(s * YT_FPS);
type Ch = ReturnType<typeof chunkWords>[number]; const len = (ws: Ch["words"]) => ws.reduce((a, x) => a + x.w.length + 1, 0);
const tidy = (cs: Ch[]): Ch[] => { const out: Ch[] = []; for (const c of cs) { const p = out[out.length - 1]; const ends = p && /[.?!]$/.test(p.words[p.words.length - 1].w); if (p && !ends && c.words.length <= 2 && len(c.words) <= 17) { const all = [...p.words, ...c.words]; if (len(all) <= 46) { out[out.length - 1] = { s: p.s, e: c.e, words: all }; continue; } let k = 1; while (k < all.length - 1 && len(all.slice(0, k)) < len(all) / 2) k++; out[out.length - 1] = { s: p.s, e: all[k].s, words: all.slice(0, k) }; out.push({ s: all[k].s, e: c.e, words: all.slice(k) }); continue; } out.push(c); } return out; };
const Skyline: React.FC = () => { const t = useCurrentFrame() / YT_FPS; return <AbsoluteFill style={{ opacity: 0.42, WebkitMaskImage: "linear-gradient(180deg, transparent 38%, #000 82%)", maskImage: "linear-gradient(180deg, transparent 38%, #000 82%)" }}><Img src={staticFile("r25/hk.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "50% 45%", transform: `scale(1.12) translate(${Math.sin(t / 22) * 40}px, 40px)` }} /></AbsoluteFill>; };
export const build = (M: any, P: Record<string, T4>) => {
  let T0 = 0;
  const placed = M.PARTS.map((c: any) => { const cardAt = T0; if (c.title) T0 += CARD; const voAt = T0, dur = P[c.id].dur + (c.tail ?? 0.25); T0 += dur;
    let i0 = 0; const scenes = c.sc.map((sc: any, k: number) => { const st = i0; i0 += sc.n.length; const from = k ? P[c.id].lines[st][0] - 0.2 : 0, to = i0 >= P[c.id].lines.length ? dur : P[c.id].lines[i0][0] - 0.2; const r = resolver(P[c.id], st); return { sc, from, to, r }; });
    if (i0 !== P[c.id].lines.length) throw new Error(c.id + " lines"); return { ...c, cardAt, voAt, dur, scenes, chunks: tidy(chunkWords(P[c.id].words)) }; });
  const total = T0;
  const Video: React.FC = () => (<AbsoluteFill style={{ fontFamily: F }}><Stage16 /><Skyline />
    {placed.map((p: any, i: number) => <React.Fragment key={p.id}>
      {p.title && <Sequence from={f(p.cardAt)} durationInFrames={f(CARD + 0.3)}><SceneH from={0.2} to={CARD}><ChapterCard n={String(i)} eyebrow={`${M.PARTWORD} ${i}`} title={p.title.replace(/ ([?!:])/g, "\u00a0$1").split(/ (?![^[]*\])/).flatMap((w: string) => w.startsWith("[") ? w.replace(/[[\]]/g, "").split(" ").map((x) => ({ w: x, hl: true })) : [w])} /></SceneH><Sfx at={0.05} src="sfx/whoosh.wav" vol={0.2} /></Sequence>}
      <Sequence from={f(p.voAt)} durationInFrames={f(p.dur)}>{p.scenes.map((s: any, k: number) => <Scene28 key={k} {...s} first={k === 0} last={k === p.scenes.length - 1} />)}<Captions16 chunks={p.chunks} /><Audio src={staticFile(`${M.DIR}/${p.id}.wav`)} /></Sequence>
    </React.Fragment>)}
    <Chrome tag={M.TAG} /><Bed src="yt9/music4.mp3" dur={total} vol={0.02} voEnd={total - 5.2} /></AbsoluteFill>);
  return { Video, total, placed };
};
