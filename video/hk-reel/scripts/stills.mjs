// Usage: node scripts/stills.mjs <compId> <outDir> t1 t2 ... (seconds). One bundle, 3 stills at a time.
import { bundle } from "@remotion/bundler";
import { openBrowser, renderStill, selectComposition } from "@remotion/renderer";
import path from "path";
const [id, out, ...ts] = process.argv.slice(2);
const exe = "/opt/pw-browsers/chromium-1243/chrome-linux64/chrome";
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts") });
const b = await openBrowser("chrome", { browserExecutable: exe });
const composition = await selectComposition({ serveUrl, id, puppeteerInstance: b });
const q = ts.map(Number);
await Promise.all([0, 1, 2].map(async () => {
  while (q.length) { const t = q.shift(); await renderStill({ serveUrl, composition, puppeteerInstance: b, frame: Math.round(t * 30), scale: 0.4, imageFormat: "jpeg", output: `${out}/${String(Math.round(t * 100)).padStart(6, "0")}.jpg` }); }
}));
await b.close({ silent: true });
