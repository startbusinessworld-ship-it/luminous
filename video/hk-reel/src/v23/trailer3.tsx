/**
 * v9 (47 s, no contact card at the end): opens in the plane on "The world does business in Hong Kong and China" (user, Dec 21),
 * then "Now, it's your turn", the serious firm behind every business, then the firm. Every shot is a true full-frame
 * 16:9 picture, the firm is presented without staff names. Clips: scripts/v26_prep.py, audio: scripts/v26_score.py.
 */
import React from "react";
import { AbsoluteFill, Audio, Img, interpolate, OffthreadVideo, Sequence, staticFile } from "remotion";
import { B, clamp, EASE, EASE_IO, F, Flag, HKFlag, LogoLockup, prog, useSpr, useT } from "../v14/brand";
import { DarkStage, Grain, useShake, Win } from "./trailer";

export const TR3_S = 47.0;

/** Full-frame photo with a slow push. */
const Pic: React.FC<{ src: string; a: number; b: number; z?: [number, number]; dx?: number; dim?: number; fi?: number }> = ({ src, a, b, z = [1.03, 1.11], dx = 0, dim = 0, fi = 0 }) => {
  const { t } = useT();
  if (t < a || t >= b) return null;
  const p = (t - a) / (b - a);
  return (
    <AbsoluteFill style={{ overflow: "hidden", opacity: fi ? prog(t, a, a + fi, EASE_IO) : 1 }}>
      <Img src={staticFile(`tr/${src}`)} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${z[0] + (z[1] - z[0]) * p}) translateX(${dx * (p - 0.5)}px)`, filter: `contrast(1.05) brightness(${0.98 - dim})` }} />
    </AbsoluteFill>
  );
};

/** Full-frame clip with a slow push. */
const Clip: React.FC<{ src: string; a: number; b: number; from?: number; z?: [number, number]; dim?: number }> = ({ src, a, b, from = 0, z = [1.0, 1.06], dim = 0 }) => {
  const { t, fps } = useT();
  if (t < a - 0.01 || t >= b) return null;
  return (
    <Sequence from={Math.round(a * fps)} durationInFrames={Math.max(1, Math.round((b - a) * fps))} layout="none">
      <AbsoluteFill style={{ overflow: "hidden" }}>
        <OffthreadVideo src={staticFile(`tr/${src}.mp4`)} startFrom={Math.round(from * fps)} muted style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${interpolate(t, [a, b], z, clamp)})`, filter: `brightness(${1 - dim})` }} />
      </AbsoluteFill>
    </Sequence>
  );
};

/** Location title (slow, cinematic). */
const Big: React.FC<{ a: number; b: number; text: string; sub?: React.ReactNode; flag?: React.ReactNode; size?: number }> = ({ a, b, text, sub, flag, size = 116 }) => {
  const { t } = useT();
  if (t < a || t >= b) return null;
  const o = Math.min(prog(t, a + 0.1, a + 0.7, EASE_IO), 1 - prog(t, b - 0.3, b, EASE_IO));
  const track = interpolate(t, [a, b], [0.24, 0.32], clamp);
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", flexDirection: "column", gap: 28, opacity: o, background: "radial-gradient(ellipse 60% 45% at 50% 50%, rgba(5,8,18,0.5), rgba(5,8,18,0))" }}>
      {flag}
      <div style={{ fontFamily: F, fontSize: size, fontWeight: 500, letterSpacing: `${track}em`, paddingLeft: `${track}em`, color: "#fff", textAlign: "center", lineHeight: 1.12, textShadow: "0 4px 40px rgba(0,0,0,0.75), 0 0 60px rgba(211,9,50,0.35)" }}>{text}</div>
      {sub ? <div style={{ display: "flex", alignItems: "center", gap: 30, fontFamily: F, fontSize: 54, fontWeight: 600, letterSpacing: "0.12em", color: "#fff", textShadow: "0 2px 20px rgba(0,0,0,0.9)" }}>{sub}</div> : null}
    </AbsoluteFill>
  );
};

/** Huge word slammed over a shot. */
const Slam: React.FC<{ a: number; b: number; text: string; flag?: React.ReactNode; size?: number; shade?: number }> = ({ a, b, text, flag, size = 150, shade = 0.42 }) => {
  const { t } = useT();
  if (t < a || t >= b) return null;
  const s = interpolate(t, [a, a + 0.14, b], [1.4, 1.0, 0.96], { ...clamp, easing: EASE });
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", flexDirection: "column", gap: 26, background: `rgba(5,8,18,${shade})` }}>
      {flag}
      <div style={{ transform: `scale(${s})`, fontFamily: F, fontSize: size, fontWeight: 750, letterSpacing: "0.02em", lineHeight: 1.02, textAlign: "center", whiteSpace: "pre-line", color: "#fff", textShadow: "0 0 50px rgba(211,9,50,0.75), 0 8px 34px rgba(0,0,0,0.7)" }}>{text}</div>
    </AbsoluteFill>
  );
};

/** Title card: huge words rising letter by letter over the full-frame shot. */
const Hero: React.FC<{ at: number; a: number; b: number; name: string; role: string; side?: "left" | "right"; size?: number }> = ({ at, a, b, name, role, side = "left", size = 230 }) => {
  const { t } = useT();
  if (t < a || t >= b) return null;
  const right = side === "right";
  const w = interpolate(t, [at + 0.25, at + 0.8], [0, 1], { ...clamp, easing: EASE });
  return (
    <>
      <AbsoluteFill style={{ background: `linear-gradient(${right ? 270 : 90}deg, rgba(5,8,18,0.72) 0%, rgba(5,8,18,0.3) 34%, rgba(5,8,18,0) 58%), linear-gradient(0deg, rgba(5,8,18,0.8) 0%, rgba(5,8,18,0) 46%)` }} />
      <div style={{ position: "absolute", [side]: 90, bottom: 170, textAlign: side, fontFamily: F, color: "#fff" }}>
        <div style={{ display: "flex", justifyContent: right ? "flex-end" : "flex-start", overflow: "hidden", paddingTop: 10 }}>
          {name.split("").map((c, i) => {
            const p = interpolate(t, [at + i * 0.035, at + 0.42 + i * 0.035], [0, 1], { ...clamp, easing: EASE });
            return <span key={i} style={{ display: "inline-block", whiteSpace: "pre", fontSize: size, fontWeight: 800, letterSpacing: "-0.03em", lineHeight: 1, transform: `translateY(${(1 - p) * 110}%)`, textShadow: "0 6px 40px rgba(0,0,0,0.55)" }}>{c}</span>;
          })}
        </div>
        <div style={{ height: 8, width: `${w * 100}%`, marginLeft: right ? "auto" : 0, marginTop: 14, background: B.red, boxShadow: "0 0 30px rgba(211,9,50,0.9)" }} />
        <div style={{ marginTop: 20, fontSize: 36, fontWeight: 650, letterSpacing: "0.16em", opacity: prog(t, at + 0.5, at + 0.85), textShadow: "0 2px 18px rgba(0,0,0,0.8)" }}>{role}</div>
      </div>
    </>
  );
};

/** Opening line, word by word, in the plane. */
const Hook: React.FC<{ a: number; b: number }> = ({ a, b }) => {
  const { t } = useT();
  if (t < a || t >= b) return null;
  const word = (w: React.ReactNode, at: number, key: number) => {
    const p = interpolate(t, [at, at + 0.3], [0, 1], { ...clamp, easing: EASE });
    return <span key={key} style={{ display: "inline-flex", alignItems: "center", gap: 26, opacity: p, transform: `translateY(${(1 - p) * 46}px)` }}>{w}</span>;
  };
  const row: React.CSSProperties = { display: "flex", justifyContent: "center", alignItems: "center", gap: 34 };
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-end", paddingBottom: 110, flexDirection: "column", gap: 22, fontFamily: F, fontWeight: 800, fontSize: 140, letterSpacing: "-0.03em", lineHeight: 1.05, color: "#fff", textShadow: "0 8px 44px rgba(0,0,0,0.75)", background: "linear-gradient(0deg, rgba(5,8,18,0.88) 0%, rgba(5,8,18,0.35) 45%, rgba(5,8,18,0) 75%)", opacity: 1 - prog(t, b - 0.15, b) }}>
      <div style={row}>{["The", "world", "does", "business"].map((w, i) => word(w, 0.05 + i * 0.22, i))}</div>
      <div style={{ ...row, fontSize: 120 }}>{word(<>in <HKFlag h={96} /> Hong Kong</>, 1.15, 0)}{word(<>and <Flag h={96} /> China.</>, 2.05, 1)}</div>
    </AbsoluteFill>
  );
};

/** Floating card (documents / chat bubbles). */
const Bubble: React.FC<{ at: number; until: number; x: number; y: number; w: number; rot?: number; green?: boolean; children: React.ReactNode }> = ({ at, until, x, y, w, rot = 0, green, children }) => {
  const s = useSpr(at, { damping: 14, stiffness: 200 });
  const { t } = useT();
  if (t < at || t >= until) return null;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, transform: `translateY(${(1 - s) * 90}px) scale(${0.8 + 0.2 * s}) rotate(${rot}deg)`, opacity: Math.min(1, s * 2), background: green ? "#D9FDD3" : "#fff", color: B.ink, borderRadius: 28, padding: "26px 32px", fontFamily: F, boxShadow: "0 30px 90px rgba(0,0,0,0.5)" }}>{children}</div>
  );
};
const Stamp: React.FC<{ at: number; text: string }> = ({ at, text }) => {
  const st = useSpr(at, { damping: 9, stiffness: 260, mass: 0.6 });
  const { t } = useT();
  if (t < at) return null;
  return <div style={{ display: "inline-block", marginTop: 18, transform: `rotate(-7deg) scale(${2.2 - 1.2 * st})`, opacity: Math.min(1, st * 1.5), border: `6px solid ${B.red}`, borderRadius: 12, padding: "8px 22px", color: B.red, fontSize: 38, fontWeight: 800, letterSpacing: "0.1em" }}>{text}</div>;
};
const Head: React.FC<{ flag?: React.ReactNode; eyebrow: string; title: string }> = ({ flag, eyebrow, title }) => (
  <>
    <div style={{ display: "flex", alignItems: "center", gap: 16 }}>{flag}<span style={{ fontSize: 23, fontWeight: 650, letterSpacing: "0.12em", color: B.muted }}>{eyebrow}</span></div>
    <div style={{ fontSize: 54, fontWeight: 650, letterSpacing: "-0.03em", marginTop: 12, lineHeight: 1.08 }}>{title}</div>
  </>
);

const SUBS: [number, number, string][] = [
  [4.0, 5.8, "And now, it's your turn."],
  [6.0, 8.35, "Behind every great business, there is a serious firm,"],
  [8.4, 11.55, "taking care of the paperwork."],
  [11.7, 13.65, "Your company in Hong Kong,"],
  [13.7, 15.15, "or in China."],
  [15.3, 17.95, "All in one place. At Luminos."],
  [18.15, 21.55, "Registration. Documents. Yearly filings. All handled."],
  [21.9, 25.2, "And behind it all, a real team."],
  [42.2, 45.6, "Luminos. Your company in Hong Kong and China."],
];
const Subs: React.FC = () => {
  const { t } = useT();
  const s = SUBS.find(([a, b]) => t >= a && t < b);
  if (!s) return null;
  const o = Math.min(prog(t, s[0], s[0] + 0.2), 1 - prog(t, s[1] - 0.2, s[1]));
  return (
    <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", opacity: o, background: "linear-gradient(0deg, rgba(5,8,18,0.75) 0%, rgba(5,8,18,0) 24%)" }}>
      <span style={{ fontFamily: F, fontSize: 44, fontWeight: 600, letterSpacing: "0.005em", color: "#fff", marginBottom: 62, textShadow: "0 2px 14px rgba(0,0,0,0.95)" }}>{s[2]}</span>
    </AbsoluteFill>
  );
};

/* acceleration: [start, end, kind, src, extra (clip start, s)] */
type Cut = [number, number, "v" | "p", string, number?];
const MONTAGE: Cut[] = [
  [33.0, 34.2, "p", "ai_hk_towers.jpg"], [34.2, 35.4, "p", "ai_gz_tower.jpg"], [35.4, 36.6, "p", "p_airwallex.jpg"], [36.6, 37.8, "p", "ai2_visa.jpg"],
  [37.8, 38.3, "v", "w_shelf", 0.2], [38.3, 38.8, "p", "w_team.jpg"], [38.8, 39.2, "v", "w_seals", 1.8], [39.2, 39.6, "p", "ai_port.jpg"],
  [39.6, 39.9, "v", "w_lina_ok", 0.7], [39.9, 40.2, "p", "ai_hk_rain.jpg"], [40.2, 40.5, "v", "w_book", 1.6], [40.5, 40.7, "p", "w_ailoun_kit.jpg"],
  [40.7, 40.9, "p", "ai3_factory.jpg"], [40.9, 41.1, "v", "w_sup_kit", 1.0], [41.1, 41.3, "p", "ai2_gz.jpg"], [41.3, 41.6, "v", "w_lina_hand", 0.8],
];
const FLASHES = [3.9, 5.9, 11.6, 13.7, 15.2, 18.0, 21.6, 25.4, 33.0, 34.2, 35.4, 36.6, 37.8, 41.8];
const Flash: React.FC = () => {
  const { t } = useT();
  let o = 0;
  for (const f of FLASHES) if (t >= f && t < f + 0.14) o = Math.max(o, 1 - (t - f) / 0.14);
  return o > 0 ? <AbsoluteFill style={{ background: "#fff", opacity: o * 0.45 }} /> : null;
};

export const Trailer3: React.FC = () => {
  const { t } = useT();
  const shake = useShake([0.05, 3.9, 5.9, 11.6, 13.7, 15.2, 18.0, 21.6, 25.4, 27.2, 29.2, 33.0, 34.2, 35.4, 36.6, 41.8], 10);
  const typed = "YOUR COMPANY LIMITED".slice(0, Math.floor(interpolate(t, [25.7, 26.75], [0, 20], clamp)));
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Audio src={staticFile("tr/trailer3_audio.wav")} />
      <AbsoluteFill style={{ transform: shake }}>
        {/* HOOK (user's line): readable at once, the site plays without sound */}
        <Pic src="ai2_plane.jpg" a={0} b={3.9} z={[1.0, 1.09]} />
        <Hook a={0} b={3.9} />
        <Pic src="ai4_watch.jpg" a={3.9} b={5.9} z={[1.02, 1.1]} />
        <Hero at={3.95} a={3.9} b={5.9} name="YOUR TURN" role="START YOUR COMPANY" size={170} />

        {/* ACT 1: the serious firm behind every business, then Hong Kong or China, in one place */}
        <Clip src="w_office" a={5.9} b={8.7} z={[1.0, 1.08]} />
        <Pic src="w_team.jpg" a={8.7} b={11.6} z={[1.02, 1.12]} />
        <Hero at={6.0} a={5.9} b={11.6} name="A SERIOUS FIRM" role="BEHIND EVERY GREAT BUSINESS" size={132} />
        <Pic src="ai_port.jpg" a={11.6} b={13.7} z={[1.04, 1.12]} />
        <Win a={11.6} b={13.7}><Corner flag={<HKFlag h={120} />} text="HONG KONG" at={11.65} side="left" /></Win>
        <Pic src="ai3_factory.jpg" a={13.7} b={15.2} z={[1.04, 1.12]} />
        <Win a={13.7} b={15.2}><Corner flag={<Flag h={120} />} text="CHINA" at={13.75} side="right" /></Win>

        {/* ACT 2: the firm, over full-screen team shots */}
        <Pic src="w_ailoun.jpg" a={15.2} b={16.8} z={[1.02, 1.09]} />
        <Hero at={15.25} a={15.2} b={16.8} name="LUMINOS" role="HONG KONG & CHINA, IN ONE PLACE" side="right" size={190} />
        <Pic src="w_ailoun_kit.jpg" a={16.8} b={18.0} z={[1.02, 1.09]} />
        <Hero at={15.25} a={16.8} b={18.0} name="LUMINOS" role="HONG KONG & CHINA, IN ONE PLACE" side="left" size={190} />
        <Clip src="w_lina_cert" a={18.0} b={20.4} />
        <Clip src="w_lina_ok" a={20.4} b={21.6} from={0.05} z={[1.02, 1.05]} />
        <Hero at={18.1} a={18.0} b={21.6} name="ALL HANDLED" role="FROM START TO FINISH" size={132} />
        <Clip src="w_sup_kit" a={21.6} b={23.6} />
        <Clip src="w_sup_talk" a={23.6} b={25.4} z={[1.04, 1.1]} />
        <Hero at={21.7} a={21.6} b={25.4} name="A REAL TEAM" role="THAT ANSWERS YOU ON WHATSAPP" size={120} />
        <Bubble at={22.5} until={25.4} x={1130} y={150} w={700}><div style={{ fontSize: 34, fontWeight: 500, display: "flex", alignItems: "center", gap: 14, whiteSpace: "nowrap" }}>Hi! Can I open a company in China? <Flag h={30} /></div></Bubble>
        <Bubble at={23.8} until={25.4} x={1290} y={330} w={540} green><div style={{ fontSize: 34, fontWeight: 500 }}>Yes. We take care of everything with you.</div></Bubble>

        {/* ACT 3: a name, a certificate, a seal, a client */}
        <Clip src="w_nnc1" a={25.4} b={27.2} z={[1.0, 1.05]} dim={0.15} />
        <Step a={25.4} b={27.2} text="FIRST, A NAME." />
        <Bubble at={25.55} until={27.2} x={1050} y={400} w={760} rot={-2}><Head eyebrow="COMPANY NAME" title={`${typed}${Math.floor(t * 4) % 2 ? "|" : ""} `} /></Bubble>
        <Clip src="w_cert" a={27.2} b={29.2} z={[1.0, 1.05]} />
        <Step a={27.2} b={29.2} text="THEN, A CERTIFICATE." />
        <Bubble at={27.5} until={29.2} x={1190} y={380} w={600} rot={2}><Head flag={<HKFlag h={40} />} eyebrow="HONG KONG" title="Your company" /><Stamp at={28.1} text="REGISTERED" /></Bubble>
        <Clip src="w_seals" a={29.2} b={31.0} z={[1.0, 1.05]} from={0.6} />
        <Step a={29.2} b={31.0} text="THEN, A SEAL." />
        <Pic src="ai3_client.jpg" a={31.0} b={33.0} z={[1.02, 1.12]} />
        <Step a={31.0} b={33.0} text="THEN… YOUR FIRST CLIENT." />

        {MONTAGE.map(([a, b, k, src, ex], i) => k === "v" ? <Clip key={i} src={src} a={a} b={b} from={ex ?? 0} z={[1.08, 1.0]} /> : <Pic key={i} src={src} a={a} b={b} z={[1.12, 1.03]} />)}
        <Slam a={33.0} b={34.2} text={"HONG KONG\nCOMPANY"} flag={<HKFlag h={80} />} />
        <Slam a={34.2} b={35.4} text={"CHINA\nCOMPANY"} flag={<Flag h={80} />} />
        <Slam a={35.4} b={36.6} text={"BUSINESS\nACCOUNT"} shade={0.55} />
        <Slam a={36.6} b={37.8} text={"CHINA\nVISA"} flag={<Flag h={80} />} />

        {/* ACT 4: the invitation */}
        <Win a={41.8} b={TR3_S}>
          <DarkStage />
          <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", flexDirection: "column", paddingBottom: 40 }}>
            <div style={{ transform: `scale(${interpolate(t, [41.8, 42.2, 47], [1.3, 1.0, 1.05], { ...clamp, easing: EASE })})`, filter: `drop-shadow(0 0 ${interpolate(t, [41.8, 43.3], [60, 18], clamp)}px rgba(211,9,50,0.9))` }}><LogoLockup h={220} /></div>
            <div style={{ marginTop: 44, opacity: prog(t, 43.0, 43.6), fontFamily: F, display: "flex", alignItems: "center", gap: 26, fontSize: 48, fontWeight: 550, letterSpacing: "0.1em", color: "#fff" }}><HKFlag h={50} /> YOUR COMPANY IN HONG KONG &amp; CHINA <Flag h={50} /></div>
          </AbsoluteFill>
        </Win>
      </AbsoluteFill>
      <Grain />
      <Flash />
      <Subs />
    </AbsoluteFill>
  );
};

/** HONG KONG / CHINA: one huge name in a corner of the picture, next to its flag. */
const Corner: React.FC<{ at: number; text: string; flag: React.ReactNode; side: "left" | "right" }> = ({ at, text, flag, side }) => {
  const { t } = useT();
  const p = interpolate(t, [at, at + 0.4], [0, 1], { ...clamp, easing: EASE });
  return (
    <div style={{ position: "absolute", [side]: 90, top: 90, display: "flex", flexDirection: side === "right" ? "row-reverse" : "row", alignItems: "center", gap: 34, opacity: p, transform: `translateX(${(1 - p) * (side === "left" ? -140 : 140)}px)`, fontFamily: F, fontSize: 210, fontWeight: 800, letterSpacing: "-0.03em", lineHeight: 1, color: "#fff", textShadow: "0 8px 50px rgba(0,0,0,0.6)" }}>{text}{flag}</div>
  );
};

/** One beat of "a name, a certificate, a seal, a client". */
const Step: React.FC<{ a: number; b: number; text: string }> = ({ a, b, text }) => {
  const { t } = useT();
  if (t < a || t >= b) return null;
  const p = interpolate(t, [a + 0.05, a + 0.4], [0, 1], { ...clamp, easing: EASE });
  return (
    <AbsoluteFill style={{ background: "linear-gradient(0deg, rgba(5,8,18,0.85) 0%, rgba(5,8,18,0.1) 45%, rgba(5,8,18,0.05) 100%)" }}>
      <div style={{ position: "absolute", left: 90, bottom: 90, overflow: "hidden" }}>
        <div style={{ fontFamily: F, fontSize: 124, fontWeight: 800, letterSpacing: "-0.03em", lineHeight: 1.1, color: "#fff", transform: `translateY(${(1 - p) * 110}%)`, textShadow: "0 6px 40px rgba(0,0,0,0.6)" }}>{text}</div>
      </div>
    </AbsoluteFill>
  );
};
