import { bundle } from "@remotion/bundler";
import { renderStill, getCompositions } from "@remotion/renderer";
import path from "path"; import fs from "fs";
const root = process.argv[2]; const only = process.argv[3];
const be = "/opt/pw-browsers/chromium-1243/chrome-linux64/chrome";
const serveUrl = await bundle({ entryPoint: path.join(root, "src/index.ts") });
const comps = (await getCompositions(serveUrl, { browserExecutable: be })).filter((c) => c.id.startsWith("F-") && (!only || c.id.includes(only)));
fs.mkdirSync("/tmp/st14", { recursive: true });
for (const c of comps) {
  const n = 8, frames = [0, ...Array.from({ length: n - 1 }, (_, i) => Math.round(((i + 1) / n) * (c.durationInFrames - 1)))];
  for (const f of frames) await renderStill({ serveUrl, composition: c, frame: f, output: `/tmp/st14/${c.id}_${String(f).padStart(4, "0")}.png`, browserExecutable: be, scale: 0.25 });
  console.log("ok", c.id, c.durationInFrames / 30);
}
