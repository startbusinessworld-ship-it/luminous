// Usage: node scripts/render-parts.mjs <compId> <parts> <out.mp4>
// Splits the reel in frame ranges, each in its own Chrome at concurrency 1 (higher concurrency in one Chrome drops elements), plus one audio pass, then joins them.
import { bundle } from "@remotion/bundler";
import { openBrowser, renderMedia, selectComposition } from "@remotion/renderer";
import { execFileSync } from "child_process";
import fs from "fs";
import path from "path";
const [id, nStr, out] = process.argv.slice(2);
const n = Number(nStr), exe = "/opt/pw-browsers/chromium-1243/chrome-linux64/chrome";
const serveUrl = await bundle({ entryPoint: path.resolve(process.argv[5] ?? "src/index.ts") });
const tmp = fs.mkdtempSync("/tmp/parts-");
const composition = await selectComposition({ serveUrl, id, browserExecutable: exe });
const N = composition.durationInFrames, size = Math.ceil(N / n);
await Promise.all([
  ...Array.from({ length: n }, async (_, i) => {
    const b = await openBrowser("chrome", { browserExecutable: exe });
    await renderMedia({ serveUrl, composition, puppeteerInstance: b, codec: "h264", crf: 17, pixelFormat: "yuv420p", colorSpace: "bt709", concurrency: 1, muted: true, frameRange: [i * size, Math.min(N, (i + 1) * size) - 1], outputLocation: `${tmp}/${i}.mp4` });
    await b.close({ silent: true });
    console.log("part", i, "done");
  }),
  renderMedia({ serveUrl, composition, browserExecutable: exe, codec: "wav", concurrency: 1, outputLocation: `${tmp}/a.wav` }).then(() => console.log("audio done")),
]);
fs.writeFileSync(`${tmp}/l.txt`, Array.from({ length: n }, (_, i) => `file '${tmp}/${i}.mp4'`).join("\n"));
execFileSync("ffmpeg", ["-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", `${tmp}/l.txt`, "-i", `${tmp}/a.wav`, "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-af", "loudnorm=I=-14:TP=-1.5:LRA=9,aresample=48000", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", "-shortest", out]);
fs.rmSync(tmp, { recursive: true });
console.log("ok", N);
