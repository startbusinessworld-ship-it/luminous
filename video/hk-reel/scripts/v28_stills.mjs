// node scripts/v28_stills.mjs <YT10|YT11> [offset|mid|end] : one still per scene (late), sheets in /tmp/st28
import { bundle } from "@remotion/bundler"; import { openBrowser, renderStill, selectComposition } from "@remotion/renderer"; import fs from "fs"; import path from "path";
const [id, only] = process.argv.slice(2); const exe = "/opt/pw-browsers/chromium-1243/chrome-linux64/chrome";
const serveUrl = await bundle({ entryPoint: path.resolve("src/v28/index.tsx") }); const d = `/tmp/st28_${id}`; fs.mkdirSync(d, { recursive: true });
const c = await selectComposition({ serveUrl, id: id + "-full", browserExecutable: exe }); console.log(c.durationInFrames / 30);
fs.writeFileSync(`${d}/marks.json`, JSON.stringify(c.props.marks));
let S = c.props.marks.flatMap((m) => m.sc.map(([a, b], k) => [`${m.id}_${k + 1}`, b - 0.45])); S = S.map(([n, t], i) => [String(i).padStart(2, "0") + "_" + n, t]); if (only) S = S.filter(([n]) => only.split(",").some((o) => n.endsWith("_" + o)));
await Promise.all([0, 1, 2, 3].map(async (k) => { const b = await openBrowser("chrome", { browserExecutable: exe }); for (let i = k; i < S.length; i += 4) await renderStill({ serveUrl, composition: c, puppeteerInstance: b, frame: Math.min(c.durationInFrames - 1, Math.round(S[i][1] * 30)), output: `${d}/${S[i][0]}.png`, scale: 0.4 }); await b.close({ silent: true }); }));
if (!only) for (const x of ["thumb"]) { const q = await selectComposition({ serveUrl, id: id + "-thumb", browserExecutable: exe }); await renderStill({ serveUrl, composition: q, browserExecutable: exe, output: `${d}/zz_thumb.png`, scale: 0.4 }); }
