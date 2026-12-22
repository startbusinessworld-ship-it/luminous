/** Renders the dubbed teasers. usage: node scripts/v31_render.mjs <out dir> fr es zh (3 parallel segments each, video only; add the audio with ffmpeg) */
import { bundle } from "@remotion/bundler";
import { renderMedia, selectComposition } from "@remotion/renderer";
const [out, ...langs] = process.argv.slice(2), exe = process.env.REMOTION_BROWSER;
const serveUrl = await bundle({ entryPoint: process.cwd() + "/src/index.ts" });
for (const lang of langs) {
  const composition = await selectComposition({ serveUrl, id: lang.startsWith("TR") ? lang : lang === "en" ? "TR30" : `TR30-${lang}`, browserExecutable: exe });
  const n = 3, L = composition.durationInFrames;
  await Promise.all([...Array(n).keys()].filter((i) => !process.env.ONLY || process.env.ONLY.includes(i)).map((i) => renderMedia({ serveUrl, composition, codec: "h264", crf: 14, pixelFormat: "yuv420p", concurrency: 1, muted: true, browserExecutable: exe, frameRange: [Math.round((L * i) / n), Math.round((L * (i + 1)) / n) - 1], outputLocation: `${out}/${lang}${i}.mp4` })));
  console.log("DONE", lang);
}
