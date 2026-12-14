import React from "react";
import { Composition } from "remotion";
import "./fonts";
import { DURATION_S, FPS } from "./data";
import { HKReel } from "./Main";

export const RemotionRoot: React.FC = () => (
  <Composition id="HKReel" component={HKReel} durationInFrames={Math.round(DURATION_S * FPS)} fps={FPS} width={1080} height={1920} />
);
