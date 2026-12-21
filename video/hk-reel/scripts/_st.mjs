import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import path from "path";
const root = process.argv[2]; const id = process.argv[3]; const frames = process.argv.slice(4).map(Number);
const be = process.env.BE;
const serveUrl = await bundle({ entryPoint: path.join(root, "src/index.ts") });
const composition = await selectComposition({ serveUrl, id, browserExecutable: be });
console.log("dur", composition.durationInFrames);
for (const f of frames) { await renderStill({ serveUrl, composition, frame: f, output: `/tmp/st/${id}_${f}.jpg`, imageFormat: "jpeg", scale: 0.33, browserExecutable: be }); }
console.log("ok");
