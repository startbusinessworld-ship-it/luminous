import { bundle } from "@remotion/bundler";
import { renderMedia, selectComposition } from "@remotion/renderer";
import path from "path";
const root = process.argv[2];
const ids = process.argv.slice(3);
const serveUrl = await bundle({ entryPoint: path.join(root, "src/index.ts") });
await Promise.all(ids.map(async (id) => {
  const composition = await selectComposition({ serveUrl, id, browserExecutable: "/opt/pw-browsers/chromium-1243/chrome-linux64/chrome" });
  let last = -1;
  await renderMedia({ serveUrl, composition, codec: "h264", crf: 18, pixelFormat: "yuv420p", concurrency: 1, audioBitrate: "192k",
    browserExecutable: "/opt/pw-browsers/chromium-1243/chrome-linux64/chrome",
    outputLocation: `out/${id}.mp4`,
    onProgress: ({ progress }) => { const p = Math.floor(progress * 10); if (p !== last) { last = p; console.log(id, p * 10 + "%"); } } });
  console.log("done", id);
}));
