/**
 * TR30-v: the English teaser in full-screen 9:16 for Instagram and TikTok (same voice, music and timing as TR30).
 * Office shots are cut from the vertical originals (scripts/v33_vertical.py); the AI shots are framed on their subject, with slow pans.
 */
import React from "react";
import { AbsoluteFill, Audio, Img, interpolate, OffthreadVideo, Sequence, staticFile } from "remotion";
import { clamp, EASE_IO, F, Flag, HKFlag, LogoLockup, prog, useT } from "../v14/brand";
import { TR30_S } from "./teaser";

const X = 0.7;
/** x = centre of the frame in the 1920 px wide source, at the start and end of the shot (vertical sources have none). */
type Shot = { a: number; b: number; src: string; from?: number; x?: [number, number]; z?: [number, number]; d?: number };
const SHOTS: Shot[] = [
  { a: 0, b: 3.9, src: "t_plane.mp4", from: 0, x: [1180, 1440] },
  { a: 3.9, b: 7.3, src: "t_man.mp4", from: 0.3, x: [850, 900] },
  { a: 7.3, b: 10.1, src: "t_shake.mp4", from: 0, x: [560, 1330] },
  { a: 10.1, b: 13.2, src: "tv_files.mp4", z: [1.0, 1.03] },
  { a: 13.2, b: 15.8, src: "t_hk.mp4", from: 0.3, x: [860, 920] },
  { a: 15.8, b: 18, src: "t_gz.mp4", from: 0.3, x: [500, 580] },
  { a: 18, b: 21.3, src: "tv_office.jpg", z: [1.0, 1.05] },
  { a: 21.3, b: 25.3, src: "docs" },
  { a: 25.3, b: 27, src: "tv_lina.mp4", z: [1.0, 1.03] },
  { a: 27, b: 28.4, src: "tv_ailoun.jpg", z: [1.0, 1.04], d: 0.4 },
  { a: 28.4, b: 30.3, src: "tv_girl.mp4", z: [1.0, 1.03], d: 0.4 },
];

const Docs: React.FC<{ p: number; o: number }> = ({ p, o }) => (
  <AbsoluteFill style={{ opacity: o, background: "radial-gradient(ellipse 90% 70% at 50% 45%, #17202F 0%, #070A12 100%)", alignItems: "center", justifyContent: "center", gap: 210 }}>
    {([["t_doc_hk.jpg", "Hong Kong", HKFlag], ["t_doc_cn.jpg", "China", Flag]] as const).map(([img, name, Fl]) => (
      <div key={img}>
        <div style={{ width: 820, height: 560, overflow: "hidden", borderRadius: 8, boxShadow: "0 30px 80px rgba(0,0,0,0.55)" }}>
          <Img src={staticFile(`tr/${img}`)} style={{ width: "100%", height: "100%", objectFit: "cover", filter: "brightness(0.86) contrast(1.04)", transform: `scale(${interpolate(p, [0, 1], [1, 1.035])})` }} />
        </div>
        <div style={{ marginTop: 22, display: "flex", justifyContent: "center", alignItems: "center", gap: 14, fontFamily: F, fontSize: 36, letterSpacing: "0.05em", color: "#E9E4DA" }}><Fl h={28} />{name}</div>
      </div>
    ))}
  </AbsoluteFill>
);

const ShotView: React.FC<Shot & { first: boolean; last: boolean }> = ({ a, b, src, from = 0, x, z = [1, 1.02], d = X, first, last }) => {
  const { t, fps } = useT();
  const end = b + (last ? 0 : X);
  if (t < a || t >= end) return null;
  const p = (t - a) / (end - a), o = (first ? 1 : prog(t, a, a + d, EASE_IO)) * (last ? 1 - prog(t, b - 0.8, b, EASE_IO) : 1);
  if (src === "docs") return <Docs p={p} o={o} />;
  const k = 1920 / 1080, zoom = interpolate(p, [0, 1], z);
  const style: React.CSSProperties = x
    ? { position: "absolute", top: 0, left: 540 - interpolate(EASE_IO(p), [0, 1], x) * k, width: 1920 * k, height: 1920, maxWidth: "none" }
    : { width: "100%", height: "100%", objectFit: "cover" };
  return (
    <AbsoluteFill style={{ overflow: "hidden", opacity: o }}>
      <AbsoluteFill style={{ transform: `scale(${zoom})` }}>
        {src.endsWith(".mp4") ? (
          <Sequence from={Math.round(a * fps)} durationInFrames={Math.ceil((end - a) * fps)} layout="none">
            <OffthreadVideo src={staticFile(`tr/${src}`)} startFrom={Math.round(from * fps)} muted style={style} />
          </Sequence>
        ) : <Img src={staticFile(`tr/${src}`)} style={style} />}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const Row: React.FC<{ children: React.ReactNode }> = ({ children }) => <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 16, whiteSpace: "pre" }}>{children}</div>;

const Line: React.FC<{ a: number; b: number; rows: React.ReactNode[]; y?: number }> = ({ a, b, rows, y = 0 }) => {
  const { t } = useT();
  if (t < a || t >= b) return null;
  const i = prog(t, a, a + 0.7, EASE_IO), o = i * (1 - prog(t, b - 0.45, b, EASE_IO));
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", opacity: o, transform: `translateY(${y}px)`, background: "radial-gradient(ellipse 78% 22% at 50% 50%, rgba(4,6,12,0.66) 0%, rgba(4,6,12,0.38) 50%, rgba(4,6,12,0) 100%)" }}>
      <div style={{ fontFamily: F, fontSize: 66, lineHeight: 1.32, fontWeight: 400, letterSpacing: `${interpolate(t, [a, b], [0.004, 0.016], clamp)}em`, color: "#FBF7F0", filter: `blur(${(1 - i) * 5}px)`, textShadow: "0 1px 22px rgba(0,0,0,0.8), 0 0 4px rgba(0,0,0,0.4)" }}>{rows.map((r, k) => <Row key={k}>{r}</Row>)}</div>
    </AbsoluteFill>
  );
};

export const TeaserV: React.FC = () => {
  const { t } = useT();
  const L = 30.9;
  const hk = <HKFlag h={40} />, cn = <Flag h={40} />;
  return (
    <AbsoluteFill style={{ background: "#05070D" }}>
      <Audio src={staticFile("tr/teaser_audio.wav")} />
      {SHOTS.map((s, i) => <ShotView key={i} {...s} first={i === 0} last={i === SHOTS.length - 1} />)}
      <Line a={0.3} b={4.2} rows={["The world does business", <>in {hk}Hong Kong</>, <>and {cn}China.</>]} />
      <Line a={4.6} b={7.2} y={330} rows={["And now,", "it’s your turn."]} />
      <Line a={7.6} b={10.55} y={330} rows={["Behind every great business,", "there is a serious firm,"]} />
      <Line a={10.6} b={13.2} y={-330} rows={["taking care", "of the paperwork."]} />
      <Line a={13.5} b={15.8} rows={["Your company in", <>{hk}Hong Kong,</>]} />
      <Line a={15.9} b={18} rows={[<>or in {cn}China.</>]} />
      <Line a={18.3} b={21.3} rows={["All in one place.", "At Luminos."]} />
      <Line a={21.6} b={25.3} rows={["Registration. Documents.", "Yearly filings. All handled."]} />
      <Line a={25.6} b={30.1} y={330} rows={["And behind it all,", "a real team."]} />
      {t >= L ? (
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", background: "radial-gradient(ellipse 80% 45% at 50% 50%, #101827 0%, #05070D 100%)", opacity: prog(t, L, L + 1, EASE_IO) * (1 - prog(t, TR30_S - 0.7, TR30_S - 0.05, EASE_IO)) }}>
          <div style={{ transform: `scale(${interpolate(t, [L, TR30_S], [0.98, 1.03])})` }}><LogoLockup h={210} /></div>
          <div style={{ marginTop: 70, fontFamily: F, fontSize: 46, lineHeight: 1.5, fontWeight: 350, letterSpacing: "0.04em", color: "#D9DEE8", opacity: prog(t, L + 1.1, L + 2, EASE_IO) }}><Row>Your company in</Row><Row><HKFlag h={32} />Hong Kong & <Flag h={32} />China</Row></div>
        </AbsoluteFill>
      ) : null}
    </AbsoluteFill>
  );
};
