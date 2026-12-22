import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import path from "path";
const root = process.argv[2]; const times = process.argv.slice(3).map(Number);
const exe = "/opt/pw-browsers/chromium-1243/chrome-linux64/chrome";
const serveUrl = await bundle({ entryPoint: path.join(root, "src/index.ts") });
const composition = await selectComposition({ serveUrl, id: process.env.COMP || "TR23", browserExecutable: exe });
for (const s of times) {
  await renderStill({ serveUrl, composition, frame: Math.round(s * composition.fps), output: `/tmp/tr/st2/${String(s).padStart(5, "0")}.png`, browserExecutable: exe, scale: 0.5 });
  console.log(s);
}
