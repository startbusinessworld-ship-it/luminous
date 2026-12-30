// node scripts/v28_plan.mjs <llc|equiv> : sound events (same timing rules as video.tsx / kit.tsx) as JSON
import fs from "fs";
const k = process.argv[2], M = await import(`../src/v28/${k}.mjs`), P = JSON.parse(fs.readFileSync(`src/v28/${k}.t.json`));
const src = fs.readFileSync("src/v28/kit.tsx", "utf8"); const nzs = src.match(/const nz = \(s: string\) => (.*);/)[1]; const nz = eval(`(s)=>${nzs}`);
const res = (p, i0) => (at) => { if (typeof at === "number") return p.lines[i0 + at][0]; const c = at.indexOf(":"), [a, b] = p.lines[i0 + +at.slice(0, c)], w = nz(at.slice(c + 1)); const inl = p.words.filter((x) => x[0] >= a - 0.01 && x[0] < b); return (inl.find((x) => nz(x[2]) === w) ?? inl.find((x) => nz(x[2]).includes(w)))[0]; };
let T = 0; const ev = []; const f = (s) => Math.round(s * 30) / 30;
for (const c of M.PARTS) { if (c.title) { ev.push(["sfx/whoosh.wav", f(T) + f(0.05), 0.2]); T += 1.9; } const vo = f(T), p = P[c.id], dur = p.dur + (c.tail ?? 0.25); ev.push([`${M.DIR}/${c.id}.wav`, vo, 1]); T += dur; let i0 = 0;
  c.sc.forEach((sc, n) => { const r = res(p, i0), from = n ? p.lines[i0][0] - 0.2 : 0; i0 += sc.n.length; const cues = []; const seen = (a) => { if (a !== undefined) { const x = r(a); if (x > from + 0.3 && cues.every((q) => Math.abs(q - x) > 0.45)) cues.push(x); } };
    (sc.items ?? []).forEach((i) => typeof i === "object" ? seen(i.at) : seen(i)); (sc.chips ?? []).forEach((q) => seen(q.at)); if (sc.side) seen(sc.side.at); cues.forEach((q) => ev.push(["sfx/pop.wav", vo + f(q), 0.1])); }); }
console.log(JSON.stringify({ total: T, frames: Math.round(T * 30), ev }));
