/**
 * TR30: the quiet, high-end teaser (user feedback Dec 22: "plus subtil", razor-sharp pictures, thin type, nothing loud).
 * One line of light type at a time, slow moves, soft dissolves. No slams, flashes, shakes or stacked subtitles.
 * Pictures: public/tr/t_* (scripts/v30_prep.py), audio: scripts/v30_score.py.
 */
import React from "react";
import { AbsoluteFill, Audio, Img, interpolate, OffthreadVideo, Sequence, staticFile } from "remotion";
import { clamp, EASE_IO, F, Flag, HKFlag, LogoLockup, prog, useT } from "../v14/brand";

export const TR30_S = 36.5;
const X = 0.7; // dissolve, s

type Shot = { a: number; b: number; src: string; from?: number; z?: [number, number]; x?: [number, number]; d?: number };
const SHOTS: Shot[] = [
  { a: 0, b: 3.9, src: "t_plane.mp4", from: 0 },
  { a: 3.9, b: 7.3, src: "t_man.mp4", from: 0.3 },
  { a: 7.3, b: 10.1, src: "t_shake.mp4", from: 0 },
  { a: 10.1, b: 13.2, src: "t_files.mp4", z: [1.0, 1.04] },
  { a: 13.2, b: 15.8, src: "t_hk.mp4", from: 0.3 },
  { a: 15.8, b: 18, src: "t_gz.mp4", from: 0.3 },
  { a: 18, b: 21.3, src: "t_office.jpg", z: [1.02, 1.07] },
  { a: 21.3, b: 25.3, src: "docs" },
  // the real team at work, one after the other (scripts/v30_team.py)
  { a: 25.3, b: 27, src: "t_lina.mp4", z: [1.0, 1.03] },
  { a: 27, b: 28.4, src: "t_ailoun.jpg", z: [1.0, 1.05], d: 0.4 },
  { a: 28.4, b: 30.3, src: "t_girl.mp4", z: [1.0, 1.03], d: 0.4 },
];

/** Real documents side by side: Hong Kong on the left, China on the right. */
const Docs: React.FC<{ p: number; o: number }> = ({ p, o }) => (
  <AbsoluteFill style={{ opacity: o, background: "radial-gradient(ellipse 80% 80% at 50% 45%, #17202F 0%, #070A12 100%)", flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 36 }}>
    {([["t_doc_hk.jpg", "Hong Kong", HKFlag], ["t_doc_cn.jpg", "China", Flag]] as const).map(([img, name, Fl]) => (
      <div key={img}>
        <div style={{ width: 892, height: 738, overflow: "hidden", borderRadius: 6, boxShadow: "0 30px 80px rgba(0,0,0,0.55)" }}>
          <Img src={staticFile(`tr/${img}`)} style={{ width: "100%", height: "100%", objectFit: "cover", filter: "brightness(0.74) contrast(1.04)", transform: `scale(${interpolate(p, [0, 1], [1, 1.035])})` }} />
        </div>
        <div style={{ marginTop: 26, display: "flex", justifyContent: "center", alignItems: "center", gap: 14, fontFamily: F, fontSize: 30, fontWeight: 400, letterSpacing: "0.06em", color: "#E9E4DA" }}><Fl h={24} />{name}</div>
      </div>
    ))}
  </AbsoluteFill>
);

const ShotView: React.FC<Shot & { first: boolean; last: boolean }> = ({ a, b, src, from = 0, z = [1.0, 1.04], x = [0, 0], d = X, first, last }) => {
  const { t, fps } = useT();
  const end = b + (last ? 0 : X);
  if (t < a || t >= end) return null;
  const p = (t - a) / (end - a);
  const style: React.CSSProperties = { width: "100%", height: "100%", objectFit: "cover", transform: `scale(${interpolate(p, [0, 1], z)}) translateX(${interpolate(p, [0, 1], x)}px)` };
  const o = (first ? 1 : prog(t, a, a + d, EASE_IO)) * (last ? 1 - prog(t, b - 0.8, b, EASE_IO) : 1);
  if (src === "docs") return <Docs p={p} o={o} />;
  return (
    <AbsoluteFill style={{ overflow: "hidden", opacity: o }}>
      {src.endsWith(".mp4") ? (
        <Sequence from={Math.round(a * fps)} durationInFrames={Math.ceil((end - a) * fps)} layout="none">
          <OffthreadVideo src={staticFile(`tr/${src}`)} startFrom={Math.round(from * fps)} muted style={style} />
        </Sequence>
      ) : <Img src={staticFile(`tr/${src}`)} style={style} />}
    </AbsoluteFill>
  );
};

/** One quiet line, fading in with a slight focus pull. */
const Line: React.FC<{ a: number; b: number; children: React.ReactNode; size?: number; shade?: number }> = ({ a, b, children, size = 50, shade = 0.5 }) => {
  const { t } = useT();
  if (t < a || t >= b) return null;
  const i = prog(t, a, a + 0.8, EASE_IO), o = i * (1 - prog(t, b - 0.5, b, EASE_IO));
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", opacity: o, background: `radial-gradient(ellipse 52% 26% at 50% 50%, rgba(4,6,12,${shade}) 0%, rgba(4,6,12,${shade * 0.56}) 50%, rgba(4,6,12,0) 100%)` }}>
      <div style={{ display: "flex", alignItems: "center", gap: 18, fontFamily: F, fontSize: size, fontWeight: 350, letterSpacing: `${interpolate(t, [a, b], [0.012, 0.028], clamp)}em`, color: "#FBF7F0", filter: `blur(${(1 - i) * 5}px)`, textShadow: "0 1px 22px rgba(0,0,0,0.75), 0 0 3px rgba(0,0,0,0.35)", whiteSpace: "nowrap" }}>{children}</div>
    </AbsoluteFill>
  );
};

export const Teaser: React.FC = () => {
  const { t } = useT();
  const L = 30.9;
  return (
    <AbsoluteFill style={{ background: "#05070D" }}>
      <Audio src={staticFile("tr/teaser_audio.wav")} />
      {SHOTS.map((s, i) => <ShotView key={i} {...s} first={i === 0} last={i === SHOTS.length - 1} />)}
      {t < 30.3 ? <AbsoluteFill style={{ background: "linear-gradient(0deg, rgba(4,6,12,0.4) 0%, rgba(4,6,12,0.1) 26%, rgba(4,6,12,0) 45%), radial-gradient(ellipse 80% 78% at 50% 48%, rgba(4,6,12,0) 60%, rgba(4,6,12,0.42) 100%)", opacity: 1 - prog(t, 29.5, 30.3) }} /> : null}

      <Line a={0.7} b={4.2}>The world does business in&nbsp;<HKFlag h={30} />Hong Kong and&nbsp;<Flag h={30} />China.</Line>
      <Line a={4.6} b={7.2}>And now, it’s your turn.</Line>
      <Line a={7.6} b={10.55}>Behind every great business, there is a serious firm,</Line>
      <Line a={10.6} b={13.2} shade={0.66}>taking care of the paperwork.</Line>
      <Line a={13.5} b={15.8}>Your company in&nbsp;<HKFlag h={30} />Hong Kong,</Line>
      <Line a={15.9} b={18}>or in&nbsp;<Flag h={30} />China.</Line>
      <Line a={18.3} b={21.3}>All in one place. At Luminos.</Line>
      <Line a={21.6} b={25.3}>Registration. Documents. Yearly filings. All handled.</Line>
      <Line a={25.6} b={30.1}>And behind it all, a real team.</Line>

      {t >= L ? (
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", flexDirection: "column", background: "radial-gradient(ellipse 60% 60% at 50% 50%, #101827 0%, #05070D 100%)", opacity: prog(t, L, L + 1.0, EASE_IO) * (1 - prog(t, TR30_S - 0.7, TR30_S - 0.05, EASE_IO)) }}>
          <div style={{ transform: `scale(${interpolate(t, [L, TR30_S], [0.98, 1.03])})` }}><LogoLockup h={170} /></div>
          <div style={{ marginTop: 52, display: "flex", alignItems: "center", gap: 18, fontFamily: F, fontSize: 32, fontWeight: 350, letterSpacing: "0.08em", color: "#D9DEE8", opacity: prog(t, L + 1.1, L + 2.0, EASE_IO) }}>Your company in&nbsp;<HKFlag h={24} />Hong Kong &amp;&nbsp;<Flag h={24} />China</div>
        </AbsoluteFill>
      ) : null}
    </AbsoluteFill>
  );
};
