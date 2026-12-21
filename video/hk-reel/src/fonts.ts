import { continueRender, delayRender, staticFile } from "remotion";
import NSC from "./nsc_files.json";

// DM Sans (Luminos brand font, SIL OFL, from @fontsource/dm-sans)
const faces: [string, string][] = [
  ["500", "fonts/dm-sans-latin-500-normal.woff2"],
  ["700", "fonts/dm-sans-latin-700-normal.woff2"],
  ["800", "fonts/dm-sans-latin-800-normal.woff2"],
  ["900", "fonts/dm-sans-latin-900-normal.woff2"],
];

if (typeof document !== "undefined") {
  const handle = delayRender("Loading DM Sans");
  const extra = [
    new FontFace("DM Sans Var", `url(${staticFile("fonts/dm-sans-var.woff2")}) format("woff2")`, { weight: "100 1000" }),
    new FontFace("Luminos Han", `url(${staticFile("fonts/luminos-han.woff2")}) format("woff2")`, { weight: "100 900" }),
    ...(NSC as [string, string][]).map(([file, range]) => new FontFace("Noto Sans SC", `url(${staticFile("fonts/nsc/" + file)}) format("woff2")`, { weight: "100 900", unicodeRange: range })),
  ];
  extra.forEach((f) => (document.fonts as unknown as { add: (f: FontFace) => void }).add(f));
  Promise.all([
    ...extra.map((f) => f.load()),
    ...faces.map(([weight, file]) => {
      const f = new FontFace("DM Sans", `url(${staticFile(file)}) format("woff2")`, { weight });
      (document.fonts as unknown as { add: (f: FontFace) => void }).add(f);
      return f.load();
    }),
  ])
    .then(() => continueRender(handle))
    .catch((e) => {
      console.error(e);
      continueRender(handle);
    });
}
