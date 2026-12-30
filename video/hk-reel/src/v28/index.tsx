import React from "react";
import { Composition, registerRoot } from "remotion";
import "../fonts";
import * as L from "./llc.mjs"; import * as E from "./equiv.mjs"; import lt from "./llc.t.json"; import et from "./equiv.t.json";
import { build } from "./video"; import { ThumbL, ThumbE } from "./thumb";
const A = build(L, lt as any), Q = build(E, et as any);
const meta = (b: any) => ({ marks: b.placed.map((p: any) => ({ id: p.id, title: p.title ?? "", at: p.cardAt, sc: p.scenes.map((s: any) => [p.voAt + s.from, p.voAt + s.to]) })) });
registerRoot(() => (<>
  <Composition id="YT10-full" component={A.Video} durationInFrames={Math.round(A.total * 30)} fps={30} width={1920} height={1080} defaultProps={meta(A) as any} />
  <Composition id="YT11-full" component={Q.Video} durationInFrames={Math.round(Q.total * 30)} fps={30} width={1920} height={1080} defaultProps={meta(Q) as any} />
  <Composition id="YT10-thumb" component={ThumbL} durationInFrames={1} fps={30} width={1920} height={1080} />
  <Composition id="YT11-thumb" component={ThumbE} durationInFrames={1} fps={30} width={1920} height={1080} />
</>));
