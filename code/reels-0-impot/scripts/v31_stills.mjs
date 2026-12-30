// node scripts/v31_stills.mjs <id> : one image per scene (mid and just before the cut), in out/<id>/
import { bundle } from "@remotion/bundler"; import { openBrowser, renderStill, selectComposition } from "@remotion/renderer"; import path from "path"; import fs from "fs";
const exe = process.env.CH, serveUrl = await bundle({ entryPoint: path.resolve("src/v31/index.tsx") });
const b = await openBrowser("chrome", { browserExecutable: exe });
await Promise.all(process.argv.slice(2).map(async (k) => {
  const d = JSON.parse(fs.readFileSync(`src/v31/t_${k}.json`)); fs.rmSync(`out/${k}`, { recursive: true, force: true }); fs.mkdirSync(`out/${k}`, { recursive: true });
  const c = await selectComposition({ serveUrl, id: `R31-${k}`, puppeteerInstance: b });
  for (const t of [0, ...d.lines.map((l) => l[1] - 0.12)]) await renderStill({ serveUrl, composition: c, puppeteerInstance: b, frame: Math.round(t * 30), scale: 0.3, imageFormat: "jpeg", output: `out/${k}/${String(Math.round(t * 100)).padStart(5, "0")}.jpg` });
}));
await b.close({ silent: true });
