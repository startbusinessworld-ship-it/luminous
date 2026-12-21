import { bundle } from "@remotion/bundler";
import { renderStill, getCompositions } from "@remotion/renderer";
import path from "path"; import fs from "fs";
const root = process.argv[2]; const jobs = process.argv.slice(3).map((a) => { const [id, secs, sc] = a.split(":"); return { id, secs: secs.split(",").map(Number), sc: Number(sc || 0.4) }; });
const be = "/opt/pw-browsers/chromium-1243/chrome-linux64/chrome";
const serveUrl = await bundle({ entryPoint: path.join(root, "src/index.ts") });
const comps = await getCompositions(serveUrl, { browserExecutable: be });
fs.mkdirSync("/tmp/st16", { recursive: true });
for (const j of jobs) { const c = comps.find((c) => c.id === j.id); for (const s of j.secs) await renderStill({ serveUrl, composition: c, frame: Math.round(s * 30), output: `/tmp/st16/${j.id}_${String(s).padStart(6, "0")}.png`, browserExecutable: be, scale: j.sc }); }
console.log("done");
