import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, OffthreadVideo, Sequence, staticFile } from "remotion";
import { useT } from "../ui";

/** One AI-video shot placed on the reel timeline (seconds). */
export type Shot = {
  src: string; // public/clips/...
  at: number; // reel time where the shot starts
  end: number; // reel time where the shot ends
  clipFrom?: number; // offset into the clip
  rate?: number; // playback rate
  freezeAt?: number; // reel time after which we hold a still (needs `still`)
  still?: string;
  zoom?: [number, number]; // camera scale at start / end of the shot
  pan?: [number, number]; // y offset px start / end
};

const ease = Easing.bezier(0.45, 0, 0.2, 1);

export const ShotLayer: React.FC<{ shots: Shot[]; children?: (shot: Shot, t: number) => React.ReactNode }> = ({ shots, children }) => {
  const { t, fps } = useT();
  return (
    <AbsoluteFill style={{ background: "#0A0A0A", overflow: "hidden" }}>
      {shots.map((s, i) => {
        if (t < s.at - 0.01 || t >= s.end) return null;
        const k = interpolate(t, [s.at, s.end], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: ease });
        const [z0, z1] = s.zoom ?? [1.0, 1.06];
        const [p0, p1] = s.pan ?? [0, 0];
        // Entry punch: each new shot lands with a tiny scale settle (cut on motion)
        const land = interpolate(t - s.at, [0, 0.35], [1.06, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
        const scale = (z0 + (z1 - z0) * k) * (i === 0 ? 1 : land);
        const y = p0 + (p1 - p0) * k;
        const frozen = s.freezeAt !== undefined && t >= s.freezeAt;
        const durF = Math.round((s.end - s.at) * fps);
        return (
          <AbsoluteFill key={i} style={{ transform: `translateY(${y}px) scale(${scale})`, transformOrigin: "50% 42%" }}>
            {frozen ? (
              <Img src={staticFile(s.still!)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            ) : (
              <Sequence from={Math.round(s.at * fps)} durationInFrames={durF} layout="none">
                <OffthreadVideo
                  src={staticFile(s.src)}
                  muted
                  playbackRate={s.rate ?? 1}
                  startFrom={Math.round((s.clipFrom ?? 0) * fps)}
                  style={{ width: "100%", height: "100%", objectFit: "cover" }}
                />
              </Sequence>
            )}
            {children?.(s, t)}
          </AbsoluteFill>
        );
      })}
    </AbsoluteFill>
  );
};
