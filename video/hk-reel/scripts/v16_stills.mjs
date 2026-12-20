import { bundle } from "@remotion/bundler";
import { renderStill, getCompositions } from "@remotion/renderer";
import path from "path"; import fs from "fs";
const root = process.argv[2]; const only = process.argv[3]; const times = JSON.parse(fs.readFileSync("/tmp/chk/times.json"));
const be = "/opt/pw-browsers/chromium-1243/chrome-linux64/chrome";
const serveUrl = await bundle({ entryPoint: path.join(root, "src/index.ts") });
const comps = (await getCompositions(serveUrl, { browserExecutable: fs.existsSync(be) ? be : undefined })).filter((c) => times["F-" + c.id.slice(2)] && (!only || c.id.includes(only)));
fs.mkdirSync("/tmp/st16", { recursive: true });
for (const c of comps) {
  for (const t of times[c.id]) { const f = Math.min(c.durationInFrames - 1, Math.round(t * 30)); await renderStill({ serveUrl, composition: c, frame: f, output: `/tmp/st16/${c.id}_${String(f).padStart(4, "0")}.jpg`, imageFormat: "jpeg", browserExecutable: fs.existsSync(be) ? be : undefined, scale: 0.3 }); }
  console.log("ok", c.id);
}
