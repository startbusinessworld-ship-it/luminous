import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import path from "path";
const root = process.argv[2]; const id = process.argv[3]; const times = process.argv.slice(4).map(Number);
const be = "/opt/pw-browsers/chromium-1243/chrome-linux64/chrome";
const serveUrl = await bundle({ entryPoint: path.join(root, "src/index.ts") });
const composition = await selectComposition({ serveUrl, id, browserExecutable: be });
for (const t of times) {
  await renderStill({ serveUrl, composition, frame: Math.round(t * 30), output: `/tmp/st/${String(t).padStart(5,"0")}.png`, browserExecutable: be, scale: 0.5 });
  console.log("ok", t);
}
