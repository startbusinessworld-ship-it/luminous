import { continueRender, delayRender, staticFile } from "remotion";

const faces: [string, string][] = [
  ["600", "fonts/Inter-SemiBold.otf"],
  ["700", "fonts/Inter-Bold.otf"],
  ["800", "fonts/Inter-ExtraBold.otf"],
  ["900", "fonts/Inter-Black.otf"],
];

if (typeof document !== "undefined") {
  const handle = delayRender("Loading Inter");
  Promise.all(
    faces.map(([weight, file]) => {
      const f = new FontFace("Inter", `url(${staticFile(file)}) format("opentype")`, { weight });
      (document.fonts as unknown as { add: (f: FontFace) => void }).add(f);
      return f.load();
    }),
  )
    .then(() => continueRender(handle))
    .catch((e) => {
      console.error(e);
      continueRender(handle);
    });
}
