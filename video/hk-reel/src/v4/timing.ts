// Generated from the "you" voiceover (ElevenLabs Alex, eleven_v4). Regenerate with scripts/timing4.py.
import { SEG4_RAW, WORDS4_RAW } from "./timing.gen";

export const SEG4 = SEG4_RAW;
export const S = (i: number) => SEG4[i][0];
export const E = (i: number) => SEG4[i][1];
export type W = { s: number; e: number; w: string };
export const WORDS4: W[] = WORDS4_RAW.map(([s, e, w]) => ({ s, e, w }));
export type Chunk = { s: number; e: number; words: W[] };
export const CHUNKS4: Chunk[] = (() => {
  const groups: W[][] = [];
  let cur: W[] = [];
  for (const w of WORDS4) {
    cur.push(w);
    const chars = cur.reduce((a, x) => a + x.w.length, 0);
    if (cur.length === 3 || /[,.?:!]$/.test(w.w) || chars > 16) {
      groups.push(cur);
      cur = [];
    }
  }
  if (cur.length) groups.push(cur);
  return groups.map((g, i) => {
    const end = g[g.length - 1].e;
    const next = i + 1 < groups.length ? groups[i + 1][0].s : end + 0.6;
    return { s: g[0].s, e: Math.min(next, end + 0.4), words: g };
  });
})();
