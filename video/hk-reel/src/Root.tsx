import React from "react";
import { Composition } from "remotion";
import "./fonts";
import { DURATION_S, FPS } from "./data";
import { HKReel } from "./Main";
import { Reel, REEL_S } from "./v3/Reel";
import { Sample, SAMPLE_S } from "./v3/Sample";
import { Sample4, SAMPLE4_S } from "./v4/Sample4";
import { Reel4, REEL4_S } from "./v4/Reel4";
import { Reel1, REEL1_S } from "./v5/Reel1";
import { Reel2, REEL2_S } from "./v5/Reel2";
import { Reel3, REEL3_S } from "./v5/Reel3";
import { REELS6 } from "./v6/reels";
import { buildReel } from "./v6/spec";
import { REELS7 } from "./v7/reels";
import { TalkReel, talkDuration } from "./v7/talk";
const BUILT6 = REELS6.map((s) => ({ id: s.id, ...buildReel(s) }));
import { REELS8 } from "./v8/reels";
import { REELS9 } from "./v9/reels";
const BUILT9 = REELS9.map((s) => ({ id: s.id, ...buildReel(s) }));
const BUILT8 = REELS8.map((s) => ({ id: s.id, ...buildReel(s) }));

export const RemotionRoot: React.FC = () => (
  <>
    {BUILT9.map((b) => <Composition key={b.id} id={"R9-" + b.id} component={b.Comp} durationInFrames={Math.round(b.dur * FPS)} fps={FPS} width={1080} height={1920} />)}
    {BUILT8.map((b) => <Composition key={b.id} id={"R8-" + b.id} component={b.Comp} durationInFrames={Math.round(b.dur * FPS)} fps={FPS} width={1080} height={1920} />)}
    {REELS7.map((d) => <Composition key={d.id} id={"R7-" + d.id} component={() => <TalkReel d={d} />} durationInFrames={Math.round(talkDuration(d) * FPS)} fps={FPS} width={1080} height={1920} />)}
    <Composition id="R5Stripe" component={Reel2} durationInFrames={Math.round(REEL2_S * FPS)} fps={FPS} width={1080} height={1920} />
    <Composition id="R5China" component={Reel3} durationInFrames={Math.round(REEL3_S * FPS)} fps={FPS} width={1080} height={1920} />
    {BUILT6.map((b) => <Composition key={b.id} id={"R6-" + b.id} component={b.Comp} durationInFrames={Math.round(b.dur * FPS)} fps={FPS} width={1080} height={1920} />)}
    <Composition id="R5Freelance" component={Reel1} durationInFrames={Math.round(REEL1_S * FPS)} fps={FPS} width={1080} height={1920} />
    <Composition id="Reel4" component={Reel4} durationInFrames={Math.round(REEL4_S * FPS)} fps={FPS} width={1080} height={1920} />
    <Composition id="Sample4" component={Sample4} durationInFrames={Math.round(SAMPLE4_S * FPS)} fps={FPS} width={1080} height={1920} />
    <Composition id="Reel" component={Reel} durationInFrames={Math.round(REEL_S * FPS)} fps={FPS} width={1080} height={1920} />
    <Composition id="Sample" component={Sample} durationInFrames={Math.round(SAMPLE_S * FPS)} fps={FPS} width={1080} height={1920} />
    <Composition id="HKReel" component={HKReel} durationInFrames={Math.round(DURATION_S * FPS)} fps={FPS} width={1080} height={1920} />
  </>
);
