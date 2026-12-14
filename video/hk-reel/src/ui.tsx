import React from "react";
import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";

export const C = {
  red: "#C8102E",
  redDark: "#9B0B22",
  navy: "#111521",
  ink: "#161E2B",
  grey: "#667081",
  soft: "#F5F7FA",
  white: "#FFFFFF",
  green: "#16965A",
  gold: "#D6A846",
};
export const FONT = "'DM Sans', sans-serif";

/** Seconds -> frame helpers bound to the current frame. */
export const useT = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return { frame, fps, t: frame / fps };
};

/** Spring that starts at time `at` (seconds). */
export const useSpringAt = (at: number, config: { damping?: number; stiffness?: number; mass?: number } = { damping: 12, stiffness: 160, mass: 0.7 }) => {
  const { frame, fps } = useT();
  return spring({ frame: frame - Math.round(at * fps), fps, config });
};

/** 0..1 progress for leaving at time `out` (seconds), over `dur` seconds. */
export const useExit = (out: number, dur = 0.3) => {
  const { t } = useT();
  return interpolate(t, [out, out + dur], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.in(Easing.cubic),
  });
};

/**
 * Generic animated element: pops in at `at`, leaves at `out`.
 * from: direction it enters from.
 */
export const Pop: React.FC<{
  at: number;
  out: number;
  x: number;
  y: number;
  from?: "scale" | "left" | "right" | "top" | "bottom";
  rotate?: number;
  children: React.ReactNode;
  w?: number;
  origin?: string;
}> = ({ at, out, x, y, from = "scale", rotate = 0, children, w, origin = "center" }) => {
  const { t } = useT();
  const s = useSpringAt(at);
  const ex = useExit(out);
  if (t < at - 0.05 || t > out + 0.35) return null;
  let tx = 0, ty = 0, sc = 1;
  if (from === "scale") sc = interpolate(s, [0, 1], [0.3, 1]);
  if (from === "left") tx = interpolate(s, [0, 1], [-700, 0]);
  if (from === "right") tx = interpolate(s, [0, 1], [700, 0]);
  if (from === "top") ty = interpolate(s, [0, 1], [-500, 0]);
  if (from === "bottom") ty = interpolate(s, [0, 1], [600, 0]);
  const op = Math.min(interpolate(s, [0, 0.25], [0, 1], { extrapolateRight: "clamp" }), 1 - ex);
  ty += -ex * 60;
  sc *= 1 - ex * 0.12;
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: w,
        transform: `translate(-50%, 0) translate(${tx}px, ${ty}px) scale(${sc}) rotate(${rotate * (1 - s) + 0}deg)`,
        transformOrigin: origin,
        opacity: op,
      }}
    >
      {children}
    </div>
  );
};

export const Card: React.FC<{ children: React.ReactNode; pad?: number; radius?: number; bg?: string; style?: React.CSSProperties }> = ({
  children,
  pad = 34,
  radius = 30,
  bg = C.white,
  style,
}) => (
  <div
    style={{
      background: bg,
      borderRadius: radius,
      padding: pad,
      boxShadow: "0 24px 60px rgba(10,15,30,0.28), 0 4px 12px rgba(10,15,30,0.12)",
      fontFamily: FONT,
      color: C.ink,
      ...style,
    }}
  >
    {children}
  </div>
);

export const Check: React.FC<{ size?: number; color?: string; draw?: number }> = ({ size = 44, color = C.green, draw = 1 }) => (
  <svg width={size} height={size} viewBox="0 0 44 44" style={{ flexShrink: 0 }}>
    <circle cx={22} cy={22} r={22} fill={color} />
    <path
      d="M12 23 L19 30 L32 15"
      stroke="#fff"
      strokeWidth={5}
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeDasharray={40}
      strokeDashoffset={40 * (1 - draw)}
    />
  </svg>
);

export const Cross: React.FC<{ size?: number }> = ({ size = 44 }) => (
  <svg width={size} height={size} viewBox="0 0 44 44" style={{ flexShrink: 0 }}>
    <circle cx={22} cy={22} r={22} fill={C.red} />
    <path d="M15 15 L29 29 M29 15 L15 29" stroke="#fff" strokeWidth={5} strokeLinecap="round" />
  </svg>
);

export const Pill: React.FC<{ bg?: string; color?: string; size?: number; icon?: React.ReactNode; children: React.ReactNode }> = ({
  bg = C.navy,
  color = C.white,
  size = 34,
  icon,
  children,
}) => (
  <div
    style={{
      display: "inline-flex",
      alignItems: "center",
      gap: 14,
      background: bg,
      color,
      borderRadius: 999,
      padding: `${size * 0.42}px ${size * 0.9}px`,
      fontFamily: FONT,
      fontWeight: 800,
      fontSize: size,
      whiteSpace: "nowrap",
      boxShadow: "0 16px 40px rgba(10,15,30,0.28)",
    }}
  >
    {icon}
    {children}
  </div>
);

/** A row that ticks in at `at`. */
export const TickRow: React.FC<{ at: number; text: string; size?: number; ok?: boolean }> = ({ at, text, size = 34, ok = true }) => {
  const { t } = useT();
  const s = useSpringAt(at);
  const draw = interpolate(t, [at + 0.1, at + 0.4], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 18,
        fontSize: size,
        fontWeight: 700,
        opacity: interpolate(s, [0, 0.3], [0, 1], { extrapolateRight: "clamp" }),
        transform: `translateX(${interpolate(s, [0, 1], [40, 0])}px)`,
        whiteSpace: "nowrap",
      }}
    >
      {ok ? <Check size={size * 1.25} draw={draw} /> : <Cross size={size * 1.25} />}
      {text}
    </div>
  );
};
