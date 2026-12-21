import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, spring, staticFile } from "remotion";
import { CAMERA, CHUNKS, GRADE, HEADS, KEYWORDS, POSES } from "./data";
import { C, FONT, useT } from "./ui";

const kf = (t: number, keys: number[], vals: number[]) =>
  interpolate(t, keys, vals, { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.cubic) });

/** Screen shake impulses: [time, strength] */
const SHAKES: [number, number][] = [
  [11.75, 10],
  [20.45, 8],
  [29.65, 22],
];
export const useShake = () => {
  const { t } = useT();
  let x = 0, y = 0;
  for (const [at, k] of SHAKES) {
    const d = t - at;
    if (d >= 0 && d < 0.5) {
      const a = k * Math.exp(-d * 9);
      x += a * Math.sin(d * 90);
      y += a * Math.cos(d * 70);
    }
  }
  return { x, y };
};

export const Background: React.FC = () => {
  const { t } = useT();
  const ks = CAMERA.map((c) => c[0]);
  const scale = kf(t, ks, CAMERA.map((c) => c[1]));
  const x = kf(t, ks, CAMERA.map((c) => c[2])) + Math.sin(t / 5) * 10;
  const y = kf(t, ks, CAMERA.map((c) => c[3]));
  const gk = GRADE.map((g) => g[0]);
  const r = kf(t, gk, GRADE.map((g) => g[1][0]));
  const g = kf(t, gk, GRADE.map((g) => g[1][1]));
  const b = kf(t, gk, GRADE.map((g) => g[1][2]));
  const a = kf(t, gk, GRADE.map((g) => g[2]));
  const sat = kf(t, gk, GRADE.map((g) => g[3]));
  // Soft depth of field while cards are on screen
  const blur = 2.5;
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: C.navy }}>
      <Img
        src={staticFile("bg.png")}
        style={{
          position: "absolute",
          width: "100%",
          height: "100%",
          objectFit: "cover",
          transform: `translate(${x}px, ${y}px) scale(${scale})`,
          filter: `saturate(${sat}) blur(${blur}px)`,
        }}
      />
      <AbsoluteFill style={{ background: `rgba(${r},${g},${b},${a})` }} />
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 45%, rgba(8,10,20,0.45) 100%), linear-gradient(180deg, rgba(8,10,20,0.25) 0%, rgba(0,0,0,0) 22%, rgba(0,0,0,0) 70%, rgba(8,10,20,0.35) 100%)",
        }}
      />
    </AbsoluteFill>
  );
};

const poseAt = (t: number) => {
  let p = POSES[0];
  for (const q of POSES) if (t >= q.s) p = q;
  return p;
};

const Box: React.FC<{ x: number; y: number; at: number; scale?: number }> = ({ x, y, at, scale = 1 }) => {
  const { frame, fps } = useT();
  const s = spring({ frame: frame - Math.round(at * fps), fps, config: { damping: 9, stiffness: 140 } });
  const drop = interpolate(s, [0, 1], [-900, 0]);
  const out = spring({ frame: frame - Math.round((6.4 + at * 0.3) * fps), fps, config: { damping: 200, stiffness: 120 } });
  if (out > 0.999) return null;
  return (
    <div style={{ position: "absolute", left: x + out * 700, top: y + drop, opacity: 1 - out, transform: `scale(${scale}) rotate(${out * 25}deg)`, transformOrigin: "bottom left" }}>
      <svg width={240} height={190} viewBox="0 0 240 190">
        <polygon points="0,40 180,40 180,190 0,190" fill="#CDA069" />
        <polygon points="180,40 240,10 240,160 180,190" fill="#B08250" />
        <polygon points="0,40 60,10 240,10 180,40" fill="#DEB682" />
        <line x1={90} y1={40} x2={150} y2={10} stroke="#BE915F" strokeWidth={10} />
        <rect x={22} y={118} width={136} height={50} rx={8} fill="#fff" />
        <rect x={30} y={128} width={30} height={30} fill="#DE2910" />
        <text x={68} y={140} fontFamily={FONT} fontWeight={800} fontSize={15} fill={C.ink}>Made in</text>
        <text x={68} y={159} fontFamily={FONT} fontWeight={800} fontSize={15} fill={C.ink}>China</text>
      </svg>
    </div>
  );
};

export const Character: React.FC = () => {
  const { t, frame, fps } = useT();
  const cur = poseAt(t);
  const since = t - cur.s;
  const enter = spring({ frame, fps, config: { damping: 14, stiffness: 90 } });
  const pop = cur.s > 0 ? spring({ frame: frame - Math.round(cur.s * fps), fps, config: { damping: 8, stiffness: 220, mass: 0.6 } }) : 1;
  const squash = cur.s > 0 && since < 1 ? interpolate(pop, [0, 1], [0.9, 1]) : 1;
  const breathe = 1 + Math.sin(t * 2.4) * 0.012;
  // A little jump when he finds the solution
  const jumpT = t - 32.0;
  const jump = jumpT > 0 && jumpT < 0.6 ? -Math.sin((jumpT / 0.6) * Math.PI) * 70 : 0;
  // Slide left and shrink a bit on the end card
  const endK = kf(t, [83.0, 83.6], [0, 1]);
  const x = interpolate(enter, [0, 1], [-600, 10]) - endK * 40;
  return (
    <AbsoluteFill>
      <div
        style={{
          position: "absolute",
          left: 120,
          top: 1700,
          width: 420,
          height: 70,
          borderRadius: "50%",
          background: "radial-gradient(ellipse, rgba(0,0,0,0.35), rgba(0,0,0,0) 70%)",
          transform: `translateX(${x}px) scaleX(${1 + jump / 300})`,
        }}
      />
      <Img
        src={staticFile(`${cur.pose}.png`)}
        style={{
          position: "absolute",
          left: 0,
          bottom: 1920 - 1735,
          height: 960,
          transform: `translate(${x}px, ${jump}px) scale(${squash}, ${breathe * (2 - squash)})`,
          transformOrigin: "bottom center",
        }}
      />
      <Box x={420} y={1555} at={0.35} />
      <Box x={600} y={1585} at={0.55} scale={0.9} />
      <Box x={500} y={1430} at={0.75} scale={0.85} />
    </AbsoluteFill>
  );
};

/** Small waving flag of China, pops in at `at`. */
export const ChinaFlag: React.FC<{ size?: number; at: number }> = ({ size = 58, at }) => {
  const { t, frame, fps } = useT();
  const s = spring({ frame: frame - Math.round(at * fps), fps, config: { damping: 9, stiffness: 220, mass: 0.6 } });
  const w = size * 1.5;
  const star = (cx: number, cy: number, r: number, rot = 0) => {
    const pts = Array.from({ length: 10 }, (_, k) => {
      const a = (Math.PI / 5) * k - Math.PI / 2 + rot;
      const rr = k % 2 ? r * 0.38 : r;
      return `${cx + rr * Math.cos(a)},${cy + rr * Math.sin(a)}`;
    }).join(" ");
    return <polygon points={pts} fill="#FFDE00" />;
  };
  return (
    <span style={{ display: "inline-block", marginLeft: 12, verticalAlign: "-6px", transform: `scale(${s}) rotate(${Math.sin(t * 5) * 4}deg) skewY(${Math.sin(t * 7) * 3}deg)`, transformOrigin: "left center" }}>
      <svg width={w} height={size} viewBox="0 0 30 20" style={{ borderRadius: 6, boxShadow: "0 4px 12px rgba(0,0,0,0.25)" }}>
        <rect width={30} height={20} fill="#DE2910" rx={1.5} />
        {star(5, 5, 3)}
        {star(10, 2, 1)}
        {star(12, 4, 1)}
        {star(12, 7, 1)}
        {star(10, 9, 1)}
      </svg>
    </span>
  );
};

export const Headline: React.FC = () => {
  const { t, frame, fps } = useT();
  const h = HEADS.find((x) => t >= x.s && t < x.e);
  if (!h) return null;
  const words = h.text.split(" ");
  const exit = interpolate(t, [h.e - 0.18, h.e], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const box = spring({ frame: frame - Math.round(h.s * fps), fps, config: { damping: 15, stiffness: 180 } });
  return (
    <div
      style={{
        position: "absolute",
        top: 190,
        left: 70,
        right: 70,
        display: "flex",
        justifyContent: "center",
        opacity: 1 - exit,
        transform: `translateY(${-exit * 30}px)`,
      }}
    >
      <div
        style={{
          background: "rgba(255,255,255,0.95)",
          borderRadius: 34,
          padding: "26px 40px 30px",
          boxShadow: "0 24px 60px rgba(10,15,30,0.3)",
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "center",
          columnGap: 18,
          rowGap: 4,
          maxWidth: 940,
          transform: `scale(${interpolate(box, [0, 1], [0.85, 1])})`,
          opacity: interpolate(box, [0, 0.3], [0, 1], { extrapolateRight: "clamp" }),
        }}
      >
        {words.map((w, i) => {
          const s = spring({ frame: frame - Math.round(h.s * fps) - i * 2, fps, config: { damping: 12, stiffness: 200 } });
          const red = h.hl.includes(w);
          return (
            <span
              key={i}
              style={{
                fontFamily: FONT,
                fontWeight: 900,
                fontSize: 66,
                lineHeight: 1.12,
                letterSpacing: -1.5,
                color: red ? C.red : C.ink,
                display: "inline-block",
                transform: `translateY(${interpolate(s, [0, 1], [40, 0])}px)`,
                opacity: interpolate(s, [0, 0.4], [0, 1], { extrapolateRight: "clamp" }),
              }}
            >
              {w}
              {/^China/.test(w) && <ChinaFlag size={58} at={h.s + 0.25 + i * 0.07} />}
            </span>
          );
        })}
      </div>
    </div>
  );
};

export const Captions: React.FC<{ top?: number }> = ({ top = 1455 }) => {
  const { t, frame, fps } = useT();
  const c = CHUNKS.find((x) => t >= x.s && t < x.e);
  if (!c) return null;
  const enter = spring({ frame: frame - Math.round(c.s * fps), fps, config: { damping: 14, stiffness: 260 } });
  return (
    <div
      style={{
        position: "absolute",
        top,
        left: 40,
        right: 40,
        display: "flex",
        justifyContent: "center",
        gap: 20,
        transform: `translateY(${interpolate(enter, [0, 1], [24, 0])}px) scale(${interpolate(enter, [0, 1], [0.92, 1])})`,
      }}
    >
      {c.words.map((w, i) => {
        const active = t >= w.s && t < w.e + 0.04;
        const key = KEYWORDS.has(w.w.toLowerCase().replace(/[.,?!:]/g, ""));
        const k = spring({ frame: frame - Math.round(w.s * fps), fps, config: { damping: 10, stiffness: 300 } });
        return (
          <span
            key={i}
            style={{
              fontFamily: FONT,
              fontWeight: 900,
              fontSize: 74,
              letterSpacing: -1,
              color: active ? C.white : key ? "#FFD27A" : C.white,
              background: active ? C.red : "transparent",
              borderRadius: 18,
              padding: "0 14px",
              WebkitTextStroke: active ? "0px" : "3px #0F121E",
              paintOrder: "stroke fill",
              textShadow: "0 6px 18px rgba(0,0,0,0.45)",
              transform: `scale(${active ? interpolate(k, [0, 1], [1.18, 1.06]) : 1})`,
              display: "inline-block",
            }}
          >
            {w.w}
          </span>
        );
      })}
    </div>
  );
};

export const Logo: React.FC = () => (
  <div
    style={{
      position: "absolute",
      top: 80,
      left: 40,
      display: "flex",
      alignItems: "center",
      gap: 14,
      background: "rgba(255,255,255,0.95)",
      borderRadius: 999,
      padding: "12px 26px 12px 16px",
      boxShadow: "0 10px 30px rgba(10,15,30,0.25)",
    }}
  >
    <svg width={52} height={52} viewBox="-60 -60 120 120">
      <ellipse cx={0} cy={4} rx={50} ry={15} fill="none" stroke={C.navy} strokeWidth={6} transform="rotate(-22)" />
      <path d="M2,0 L2,-30 A30,30 0 0,1 32,0 Z" fill={C.red} />
      <path d="M-2,0 L-2,30 A30,30 0 0,1 -32,0 Z" fill={C.red} />
    </svg>
    <span style={{ fontFamily: FONT, fontWeight: 800, fontSize: 36, color: C.navy, letterSpacing: -0.5 }}>Luminos</span>
  </div>
);

/** White/red flashes on hard beats. */
export const Flashes: React.FC = () => {
  const { t } = useT();
  const f = (at: number, dur: number, color: string, peak: number) =>
    t >= at && t < at + dur ? (
      <AbsoluteFill style={{ background: color, opacity: peak * (1 - (t - at) / dur) }} />
    ) : null;
  return (
    <>
      {f(29.6, 0.35, C.red, 0.35)}
      {f(31.98, 0.45, "#fff", 0.9)}
      {f(83.15, 0.35, "#fff", 0.6)}
    </>
  );
};
