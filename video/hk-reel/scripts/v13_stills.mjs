import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import path from "path";
// usage: node v13_stills.mjs root id:t,t,t id:t,t ...
const root = process.argv[2];
const be = "/opt/pw-browsers/chromium-1243/chrome-linux64/chrome";
const serveUrl = await bundle({ entryPoint: path.join(root, "src/index.ts") });
for (const spec of process.argv.slice(3)) {
  const [id, ts] = spec.split(":");
  const composition = await selectComposition({ serveUrl, id, browserExecutable: be });
  for (const t of ts.split(",").map(Number)) {
    await renderStill({ serveUrl, composition, frame: Math.round(t * 30), output: `/tmp/st/${id}_${String(t).padStart(5, "0")}.png`, browserExecutable: be, scale: 0.4 });
  }
  console.log("ok", id);
}
