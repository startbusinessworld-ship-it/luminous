import { REELS_VC } from "./v14/reels_vc";
import { YT1Thumb, YT1FRThumb, YT1ESThumb, YT1ZHThumb, YT2Thumb, YT3Thumb, YT4Thumb, YT5Thumb, YT5FRThumb, YT5ESThumb, YT5ZHThumb, YT6Thumb, YT7Thumb, YT8Thumb } from "./v15/thumb";
import { YT5, YT5_S, YT5FR, YT5FR_S, YT5ES, YT5ES_S, YT5ZH, YT5ZH_S } from "./v15/main5";
import { Trailer, TR_S } from "./v23/trailer";
import { Trailer2, TR2_S } from "./v23/trailer2";
import { ChannelBanner, ExplainerPoster, TrailerThumb } from "./v23/covers";
import { Trailer3, TR3_S } from "./v23/trailer3";
import { Teaser, TR30_S, TR34_S } from "./v23/teaser";
import { TeaserV } from "./v23/teaser_v";
import { YT4, YT4_S } from "./v15/main4";
import { YT6, YT6_S } from "./v15/main6";
import { YT7, YT7_S } from "./v15/main7";
import { YT8, YT8_S } from "./v15/main8";
import { YT3, YT3_S } from "./v15/main3";
import { YT2, YT2_S } from "./v15/main2";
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
import { R8 } from "./v8/reel";
import { R8b } from "./v8/visa";
import { R10, R10_S } from "./v10/reel";
import { R11 } from "./v11/office";
import { R12, R12_S } from "./v12/reel";
import { MixReel, mixDuration } from "./v13/mix";
import { X1 } from "./v13/x1";
import { X2 } from "./v13/x2";
import { X3 } from "./v13/x3";
import { X4 } from "./v13/x4";
import { X5 } from "./v13/x5";
import { REELS14 } from "./v14/reels";
import { YTIntro, INTRO_S } from "./v15/intro";
import { YT1, YT1_S, YT1FR, YT1FR_S, YT1ES, YT1ES_S, YT1ZH, YT1ZH_S } from "./v15/main";
import { buildReel as buildReel14 } from "./v14/spec";
const BUILT14 = [...REELS14, ...REELS_VC].map((s) => ({ id: s.id, ...buildReel14(s) }));
const MIX = [X1, X2, X3, X4, X5];
const BUILT6 = REELS6.map((s) => ({ id: s.id, ...buildReel(s) }));

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="YT1-full" component={YT1} durationInFrames={Math.round(YT1_S * FPS)} fps={FPS} width={1920} height={1080} />
    <Composition id="YT1FR-full" component={YT1FR} durationInFrames={Math.round(YT1FR_S * FPS)} fps={FPS} width={1920} height={1080} />
    <Composition id="YT1ES-full" component={YT1ES} durationInFrames={Math.round(YT1ES_S * FPS)} fps={FPS} width={1920} height={1080} />
    <Composition id="YT1ZH-full" component={YT1ZH} durationInFrames={Math.round(YT1ZH_S * FPS)} fps={FPS} width={1920} height={1080} />
    <Composition id="YT1-intro" component={YTIntro} durationInFrames={Math.round(INTRO_S * FPS)} fps={FPS} width={1920} height={1080} />
    {BUILT14.map((b) => <Composition key={b.id} id={"F-" + b.id} component={b.Comp} durationInFrames={Math.round(b.dur * FPS)} fps={FPS} width={1080} height={1920} />)}
    {MIX.map((d) => <Composition key={d.id} id={"X-" + d.id} component={() => <MixReel d={d} />} durationInFrames={Math.round(mixDuration(d) * FPS)} fps={FPS} width={1080} height={1920} />)}
    <Composition id="R12-tools" component={R12} durationInFrames={Math.round(R12_S * FPS)} fps={FPS} width={1080} height={1920} />
    <Composition id="R11-gz-office" component={() => <TalkReel d={R11} />} durationInFrames={Math.round(talkDuration(R11) * FPS)} fps={FPS} width={1080} height={1920} />
    <Composition id="R10-mehdi" component={R10} durationInFrames={Math.round(R10_S * FPS)} fps={FPS} width={1080} height={1920} />
    <Composition id="R8-china-visa" component={() => <TalkReel d={R8b} />} durationInFrames={Math.round(talkDuration(R8b) * FPS)} fps={FPS} width={1080} height={1920} />
    <Composition id="R8-china-tax" component={() => <TalkReel d={R8} />} durationInFrames={Math.round(talkDuration(R8) * FPS)} fps={FPS} width={1080} height={1920} />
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
        <Composition id="YT2-full" component={YT2} durationInFrames={Math.round(YT2_S * 30)} fps={30} width={1920} height={1080} />
        <Composition id="YT2-thumb" component={YT2Thumb} durationInFrames={1} fps={30} width={1920} height={1080} />
        <Composition id="YT3-full" component={YT3} durationInFrames={Math.round(YT3_S * 30)} fps={30} width={1920} height={1080} />
        <Composition id="YT3-thumb" component={YT3Thumb} durationInFrames={1} fps={30} width={1920} height={1080} />
        <Composition id="YT4-full" component={YT4} durationInFrames={Math.round(YT4_S * 30)} fps={30} width={1920} height={1080} />
        <Composition id="YT4-thumb" component={YT4Thumb} durationInFrames={1} fps={30} width={1920} height={1080} />
        <Composition id="YT6-full" component={YT6} durationInFrames={Math.round(YT6_S * 30)} fps={30} width={1920} height={1080} />
        <Composition id="YT6-thumb" component={YT6Thumb} durationInFrames={1} fps={30} width={1920} height={1080} />
        <Composition id="YT7-full" component={YT7} durationInFrames={Math.round(YT7_S * 30)} fps={30} width={1920} height={1080} />
        <Composition id="YT7-thumb" component={YT7Thumb} durationInFrames={1} fps={30} width={1920} height={1080} />
        <Composition id="YT8-full" component={YT8} durationInFrames={Math.round(YT8_S * 30)} fps={30} width={1920} height={1080} />
        <Composition id="YT8-thumb" component={YT8Thumb} durationInFrames={1} fps={30} width={1920} height={1080} />
        <Composition id="YT5-full" component={YT5} durationInFrames={Math.round(YT5_S * 30)} fps={30} width={1920} height={1080} />
        <Composition id="YT5FR-full" component={YT5FR} durationInFrames={Math.round(YT5FR_S * 30)} fps={30} width={1920} height={1080} />
        <Composition id="YT5ES-full" component={YT5ES} durationInFrames={Math.round(YT5ES_S * 30)} fps={30} width={1920} height={1080} />
        <Composition id="YT5ZH-full" component={YT5ZH} durationInFrames={Math.round(YT5ZH_S * 30)} fps={30} width={1920} height={1080} />
        <Composition id="YT5-thumb" component={YT5Thumb} durationInFrames={1} fps={30} width={1920} height={1080} />
        <Composition id="YT5FR-thumb" component={YT5FRThumb} durationInFrames={1} fps={30} width={1920} height={1080} />
        <Composition id="YT5ES-thumb" component={YT5ESThumb} durationInFrames={1} fps={30} width={1920} height={1080} />
        <Composition id="YT5ZH-thumb" component={YT5ZHThumb} durationInFrames={1} fps={30} width={1920} height={1080} />
        <Composition id="YT1-thumb" component={YT1Thumb} durationInFrames={1} fps={30} width={1920} height={1080} />
        <Composition id="YT1FR-thumb" component={YT1FRThumb} durationInFrames={1} fps={30} width={1920} height={1080} />
        <Composition id="YT1ES-thumb" component={YT1ESThumb} durationInFrames={1} fps={30} width={1920} height={1080} />
        {["en", "fr", "es", "zh"].map((l) => <Composition key={l} id={`explainer-poster-${l}`} component={ExplainerPoster} defaultProps={{ l }} durationInFrames={1} fps={30} width={1280} height={720} />)}
        <Composition id="TR26-thumb" component={TrailerThumb} durationInFrames={1} fps={30} width={1280} height={720} />
        <Composition id="TR26-banner" component={ChannelBanner} durationInFrames={1} fps={30} width={2560} height={1440} />
        <Composition id="TR26" component={Trailer3} durationInFrames={Math.round(TR3_S * 30)} fps={30} width={1920} height={1080} />
        <Composition id="TR30" component={Teaser} durationInFrames={Math.round(TR30_S * 24)} fps={24} width={1920} height={1080} />
        <Composition id="TR34" component={Teaser} defaultProps={{ v2: true }} durationInFrames={Math.round(TR34_S * 24)} fps={24} width={1920} height={1080} />
        <Composition id="TR30-v" component={TeaserV} durationInFrames={Math.round(TR30_S * 24)} fps={24} width={1080} height={1920} />
        <Composition id="TR34-v" component={TeaserV} defaultProps={{ v2: true }} durationInFrames={Math.round(TR34_S * 24)} fps={24} width={1080} height={1920} />
        {(["fr", "es", "zh"] as const).map((lang) => <Composition key={lang} id={`TR34-v-${lang}`} component={TeaserV} defaultProps={{ lang, v2: true }} durationInFrames={Math.round(TR34_S * 24)} fps={24} width={1080} height={1920} />)}
        {(["fr", "es", "zh"] as const).map((lang) => <Composition key={lang} id={`TR30-${lang}`} component={Teaser} defaultProps={{ lang }} durationInFrames={Math.round(TR30_S * 24)} fps={24} width={1920} height={1080} />)}
        {(["fr", "es", "zh"] as const).map((lang) => <Composition key={lang} id={`TR34-${lang}`} component={Teaser} defaultProps={{ lang, v2: true }} durationInFrames={Math.round(TR34_S * 24)} fps={24} width={1920} height={1080} />)}
        <Composition id="TR24" component={Trailer2} durationInFrames={Math.round(TR2_S * 30)} fps={30} width={1920} height={1080} />
        <Composition id="TR23" component={Trailer} durationInFrames={Math.round(TR_S * 30)} fps={30} width={1920} height={1080} />
        <Composition id="YT1ZH-thumb" component={YT1ZHThumb} durationInFrames={1} fps={30} width={1920} height={1080} />
    </>
);
