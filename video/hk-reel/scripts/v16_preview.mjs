import { bundle } from "@remotion/bundler";
import { renderMedia, selectComposition } from "@remotion/renderer";
import path from "path"; import fs from "fs";
const root = process.argv[2]; const ids = process.argv.slice(3);
const be = "/opt/pw-browsers/chromium-1243/chrome-linux64/chrome";
const serveUrl = await bundle({ entryPoint: path.join(root, "src/index.ts") });
fs.mkdirSync("/tmp/prev", { recursive: true });
for (const id of ids) {
  const composition = await selectComposition({ serveUrl, id, browserExecutable: be });
  await renderMedia({ serveUrl, composition, codec: "h264", crf: 23, pixelFormat: "yuv420p", concurrency: 1, scale: 0.5, browserExecutable: be, outputLocation: `/tmp/prev/${id}.mp4`, logLevel: "error" });
  console.log("done", id, new Date().toISOString());
}
