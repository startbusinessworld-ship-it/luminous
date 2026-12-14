import React from "react";
import { AbsoluteFill, Audio, Easing, interpolate, Sequence, spring, staticFile } from "remotion";
import { Captions, ChinaFlag, Headline, Logo } from "../layers";
import { C, FONT, useT } from "../ui";
import { Shot, ShotLayer } from "./shots";

const SHOTS: Shot[] = [
  { src: "clips/s01.mp4", at: 0, end: 9.2, freezeAt: 6.55, still: "clips/s01_freeze.jpg", zoom: [1.0, 1.0] },
];

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const k = (t: number, a: number, b: number, e = Easing.bezier(0.45, 0, 0.2, 1)) => interpolate(t, [a, b], [0, 1], { ...clamp, easing: e });

/** Phone-screen tracking (1080x1920 coords), measured on the clip. */
const TRACK: [number, number, number, number, number][] = [
  [5.4, 345, 815, 540, 1250],
  [5.46, 335, 804, 539, 1262],
  [5.71, 288, 779, 536, 1290],
  [5.96, 273, 783, 539, 1326],
  [6.21, 257, 785, 536, 1356],
  [6.46, 245, 782, 534, 1373],
  [6.58, 240, 780, 533, 1380],
];
const track = (t: number) => {
  const ts = TRACK.map((r) => r[0]);
  const v = (i: number) => interpolate(Math.min(t, 6.55), ts, TRACK.map((r) => r[i]), clamp);
  return { x0: v(1), y0: v(2), x1: v(3), y1: v(4) };
};

const NOTIFS = [
  { app: "Instagram", dot: "#E1306C", text: "I'll take the black one!", amt: "+€45" },
  { app: "Snapchat", dot: "#F7C600", text: "Got it in size L?", amt: "+€80" },
  { app: "Instagram", dot: "#E1306C", text: "When do you ship? 🔥", amt: "+€120" },
];

/** The clean UI we lay over the (AI-garbled) phone screen. */
export const PhoneScreen: React.FC = () => {
  const { t, frame, fps } = useT();
  if (t < 5.4) return null;
  const { x0, y0, x1, y1 } = track(t);
  const w = x1 - x0, h = y1 - y0;
  const op = k(t, 5.4, 5.6);
  const s = w / 290; // design at 290px wide
  return (
    <div style={{ position: "absolute", left: x0 + 3, top: y0 + 3, width: w - 6, height: h - 6, borderRadius: 26 * s, overflow: "hidden", background: "#F4F6FA", opacity: op }}>
      <div style={{ width: 290, transform: `scale(${s})`, transformOrigin: "top left", fontFamily: FONT, padding: "34px 14px" }}>
        <div style={{ fontSize: 15, fontWeight: 700, color: C.grey, textAlign: "center" }}>Today</div>
        <div style={{ fontSize: 40, fontWeight: 900, color: C.ink, textAlign: "center", letterSpacing: -1 }}>€{Math.round(interpolate(t, [5.6, 6.4], [0, 245], clamp))}</div>
        <div style={{ fontSize: 13, fontWeight: 700, color: C.green, textAlign: "center", marginBottom: 12 }}>▲ 3 new orders</div>
        {NOTIFS.map((n, i) => {
          const sp = spring({ frame: frame - Math.round((5.55 + i * 0.16) * fps), fps, config: { damping: 13, stiffness: 220 } });
          return (
            <div key={i} style={{ background: C.white, borderRadius: 14, padding: "9px 11px", marginBottom: 8, boxShadow: "0 3px 10px rgba(10,15,30,0.1)", transform: `translateY(${(1 - sp) * -40}px) scale(${0.9 + 0.1 * sp})`, opacity: sp }}>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, fontWeight: 700, color: C.grey }}>
                <span><span style={{ display: "inline-block", width: 8, height: 8, borderRadius: 4, background: n.dot, marginRight: 5 }} />{n.app}</span>
                <span style={{ color: C.green }}>{n.amt}</span>
              </div>
              <div style={{ fontSize: 15, fontWeight: 800, color: C.ink, marginTop: 2 }}>{n.text}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

/** DM bubbles that pop around him while he sells, then get sucked into the phone. */
export const Bubble: React.FC<{ at: number; x: number; y: number; app: string; dot: string; text: string; tilt: number }> = ({ at, x, y, app, dot, text, tilt }) => {
  const { t, frame, fps } = useT();
  if (t < at || t > 5.75) return null;
  const sp = spring({ frame: frame - Math.round(at * fps), fps, config: { damping: 11, stiffness: 210, mass: 0.7 } });
  const fly = k(t, 5.15, 5.6, Easing.in(Easing.cubic));
  const tx = interpolate(fly, [0, 1], [x, 330]);
  const ty = interpolate(fly, [0, 1], [y, 980]) - Math.sin(fly * Math.PI) * 120;
  const float = Math.sin((t - at) * 3 + x) * 6;
  return (
    <div
      style={{
        position: "absolute",
        left: tx,
        top: ty + float,
        transform: `translate(-50%,-50%) rotate(${tilt * (1 - fly)}deg) scale(${interpolate(sp, [0, 1], [0.4, 1]) * (1 - fly * 0.8)})`,
        opacity: Math.min(sp * 2, 1) * (1 - k(t, 5.45, 5.6)),
        fontFamily: FONT,
        background: "rgba(255,255,255,0.97)",
        borderRadius: 26,
        padding: "16px 24px 18px",
        boxShadow: "0 20px 50px rgba(10,15,30,0.35)",
        whiteSpace: "nowrap",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 9, fontSize: 22, fontWeight: 700, color: C.grey }}>
        <span style={{ width: 13, height: 13, borderRadius: 7, background: dot }} />
        {app} · now
      </div>
      <div style={{ fontSize: 36, fontWeight: 800, color: C.ink, marginTop: 2 }}>{text}</div>
    </div>
  );
};

/** "Imported from China" badge with a waving flag. */
export const ChinaBadge: React.FC<{ at: number; out: number; x: number; y: number }> = ({ at, out, x, y }) => {
  const { t, frame, fps } = useT();
  if (t < at || t > out + 0.3) return null;
  const sp = spring({ frame: frame - Math.round(at * fps), fps, config: { damping: 10, stiffness: 200, mass: 0.7 } });
  const ex = k(t, out, out + 0.3, Easing.in(Easing.cubic));
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) scale(${interpolate(sp, [0, 1], [0.3, 1]) * (1 - ex * 0.3)}) rotate(${(1 - sp) * -12 + 3}deg)`, opacity: Math.min(1, sp * 2) * (1 - ex), fontFamily: FONT, background: "rgba(255,255,255,0.97)", borderRadius: 26, padding: "14px 26px 14px 18px", display: "flex", alignItems: "center", gap: 6, boxShadow: "0 20px 50px rgba(10,15,30,0.35)" }}>
      <ChinaFlag size={64} at={at + 0.1} />
      <div style={{ marginLeft: 10 }}>
        <div style={{ fontSize: 22, fontWeight: 700, color: C.grey, letterSpacing: 1.5 }}>IMPORTED FROM</div>
        <div style={{ fontSize: 44, fontWeight: 900, color: "#DE2910", lineHeight: 1 }}>CHINA</div>
      </div>
    </div>
  );
};

/** Freeze-frame "record scratch" treatment for the problem beat. */
export const Problem: React.FC = () => {
  const { t, frame, fps } = useT();
  if (t < 6.55 || t > 9.25) return null;
  const stamp = spring({ frame: frame - Math.round(7.75 * fps), fps, config: { damping: 9, stiffness: 260, mass: 0.6 } });
  const flash = interpolate(t, [6.55, 6.8], [0.85, 0], clamp);
  return (
    <>
      <AbsoluteFill style={{ background: "#fff", opacity: flash }} />
      {t >= 7.75 && (
        <div style={{ position: "absolute", left: 0, right: 0, top: 1060, display: "flex", justifyContent: "center" }}>
          <div
            style={{
              fontFamily: FONT,
              fontWeight: 900,
              fontSize: 92,
              letterSpacing: 2,
              color: C.red,
              border: `10px solid ${C.red}`,
              borderRadius: 22,
              padding: "6px 34px",
              background: "rgba(255,255,255,0.92)",
              transform: `rotate(-8deg) scale(${interpolate(stamp, [0, 1], [2.6, 1])})`,
              opacity: Math.min(1, stamp * 3),
              boxShadow: "0 30px 70px rgba(0,0,0,0.45)",
            }}
          >
            NO COMPANY
          </div>
        </div>
      )}
    </>
  );
};

export const Grade: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { t } = useT();
  const cold = k(t, 6.55, 6.9);
  const push = k(t, 6.55, 9.2, Easing.out(Easing.quad));
  return (
    <AbsoluteFill
      style={{
        filter: `saturate(${1.08 - cold * 0.75}) contrast(${1.04 + cold * 0.08}) brightness(${1 - cold * 0.12})`,
        transform: `scale(${1 + push * 0.14 + interpolate(t, [0, 6.5], [0, 0.05], clamp)})`,
        transformOrigin: "50% 30%",
      }}
    >
      {children}
      <AbsoluteFill style={{ background: `rgba(30,45,90,${cold * 0.28})`, mixBlendMode: "multiply" }} />
    </AbsoluteFill>
  );
};

export const Sfx: React.FC<{ at: number; src: string; vol?: number }> = ({ at, src, vol = 1 }) => {
  const { fps } = useT();
  return (
    <Sequence from={Math.round(at * fps)} layout="none">
      <Audio src={staticFile(src)} volume={vol} />
    </Sequence>
  );
};

export const SAMPLE_S = 9.2;

export const Sample: React.FC = () => {
  const { t } = useT();
  const fadeOut = interpolate(t, [SAMPLE_S - 0.35, SAMPLE_S], [0, 1], clamp);
  return (
    <AbsoluteFill style={{ background: "#0A0A0A" }}>
      <Grade>
        <ShotLayer shots={SHOTS}>{() => <PhoneScreen />}</ShotLayer>
      </Grade>
      {/* top/bottom readability gradients */}
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(10,10,10,0.45) 0%, rgba(10,10,10,0) 20%, rgba(10,10,10,0) 68%, rgba(10,10,10,0.55) 100%)" }} />
      <ChinaBadge at={1.55} out={2.6} x={790} y={640} />
      <Bubble at={2.75} x={250} y={700} app="Instagram" dot="#E1306C" text="I'll take it!" tilt={-4} />
      <Bubble at={3.3} x={820} y={860} app="Snapchat" dot="#F7C600" text="Got it in L?" tilt={4} />
      <Bubble at={3.9} x={290} y={1040} app="Instagram" dot="#E1306C" text="When do you ship?" tilt={-3} />
      <Problem />
      <Headline />
      <Captions />
      <Logo />
      <AbsoluteFill style={{ background: "#0A0A0A", opacity: fadeOut }} />
      <Audio src={staticFile("vo.mp3")} />
      <Audio src={staticFile("music.mp3")} volume={(f) => 0.16 * interpolate(f, [0, 8, 9.2 * 30 - 12, 9.2 * 30], [0, 1, 1, 0], clamp)} />
      {[2.75, 3.3, 3.9].map((a) => <Sfx key={a} at={a} src="sfx/pop.wav" vol={0.35} />)}
      <Sfx at={1.55} src="sfx/pop.wav" vol={0.35} />
      <Sfx at={5.1} src="sfx/whoosh.wav" vol={0.5} />
      <Sfx at={6.5} src="sfx/scratch.wav" vol={0.6} />
      <Sfx at={7.75} src="sfx/boom.wav" vol={0.8} />
    </AbsoluteFill>
  );
};
