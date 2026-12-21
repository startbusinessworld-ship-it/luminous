/**
 * v6: trailer re-cut (user feedback Dec 21): every shot is a true full-frame 16:9 picture (no letterbox, no small portraits),
 * new script after the hook, the firm presented over full-screen team shots (no staff names, user Dec 21). Clips: scripts/v26_prep.py, audio: scripts/v26_score.py.
 */
import React from "react";
import { AbsoluteFill, Audio, Img, interpolate, OffthreadVideo, Sequence, staticFile } from "remotion";
import { B, clamp, EASE, EASE_IO, F, Flag, HKFlag, LogoLockup, prog, useSpr, useT } from "../v14/brand";
import { DarkStage, Grain, useShake, Win } from "./trailer";

export const TR3_S = 72.0;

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
  [0.8, 5.0, "Every year, entrepreneurs from all over the world look to Asia."],
  [5.7, 8.4, "Hong Kong. The gateway to the world."],
  [9.1, 12.2, "Mainland China. The factory of the world."],
  [12.6, 14.15, "One sells to the world."],
  [14.2, 16.1, "The other builds it."],
  [16.4, 20.3, "And between the two, there is a place for your company."],
  [20.6, 22.55, "You don't need to speak Chinese."],
  [22.6, 24.7, "You need the right people."],
  [25.0, 28.6, "Luminos. Your firm in Hong Kong and China."],
  [28.95, 32.35, "Registration. Documents. Yearly filings. All handled."],
  [32.7, 36.0, "And behind it all, a real team."],
  [55.2, 58.4, "The world does business in Hong Kong and China."],
  [61.0, 64.6, "Luminos. Your company in Hong Kong and China."],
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
  [46.4, 47.6, "p", "ai_hk_towers.jpg"], [47.6, 48.8, "p", "ai_gz_tower.jpg"], [48.8, 50.0, "p", "p_airwallex.jpg"], [50.0, 51.2, "p", "ai2_visa.jpg"],
  [51.2, 51.7, "v", "w_shelf", 0.2], [51.7, 52.2, "p", "w_team.jpg"], [52.2, 52.6, "v", "w_seals", 1.8], [52.6, 53.0, "p", "ai_port.jpg"],
  [53.0, 53.3, "v", "w_lina_ok", 0.7], [53.3, 53.6, "p", "ai_hk_rain.jpg"], [53.6, 53.9, "v", "w_book", 1.6], [53.9, 54.1, "p", "w_ailoun_kit.jpg"],
  [54.1, 54.3, "p", "ai3_factory.jpg"], [54.3, 54.5, "v", "w_sup_kit", 1.0], [54.5, 54.7, "p", "ai2_gz.jpg"], [54.7, 55.0, "v", "w_lina_hand", 0.8],
];
const FLASHES = [24.8, 28.8, 32.4, 36.2, 46.4, 47.6, 48.8, 50.0, 51.2, 58.4, 60.6];
const Flash: React.FC = () => {
  const { t } = useT();
  let o = 0;
  for (const f of FLASHES) if (t >= f && t < f + 0.14) o = Math.max(o, 1 - (t - f) / 0.14);
  return o > 0 ? <AbsoluteFill style={{ background: "#fff", opacity: o * 0.45 }} /> : null;
};

export const Trailer3: React.FC = () => {
  const { t } = useT();
  const shake = useShake([24.8, 28.8, 32.4, 38.0, 39.8, 41.8, 46.4, 47.6, 48.8, 50.0, 58.4, 60.6], 10);
  const typed = "YOUR COMPANY LIMITED".slice(0, Math.floor(interpolate(t, [38.3, 39.35], [0, 20], clamp)));
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Audio src={staticFile("tr/trailer3_audio.wav")} />
      <AbsoluteFill style={{ transform: shake }}>
        {/* ACT 1: the two places */}
        <Pic src="ai2_plane.jpg" a={0} b={5.2} z={[1.0, 1.08]} fi={0.5} />
        <Big a={1.2} b={5.2} text="YOUR COMPANY" sub={<><HKFlag h={54} /> IN HONG KONG &amp; CHINA <Flag h={54} /></>} size={128} />
        <Pic src="ai2_peak.jpg" a={5.2} b={8.6} dx={-50} />
        <Big a={5.2} b={8.6} text="HONG KONG" flag={<HKFlag h={72} />} size={140} />
        <Pic src="ai2_gz.jpg" a={8.6} b={12.4} dx={50} />
        <Big a={8.6} b={12.4} text="MAINLAND CHINA" flag={<Flag h={72} />} size={124} />

        {/* the turn: what links them, and your place in it */}
        <Pic src="ai_port.jpg" a={12.4} b={14.2} z={[1.04, 1.12]} />
        <Win a={12.4} b={14.2}><Corner flag={<HKFlag h={52} />} text="SELL" at={12.5} side="left" /></Win>
        <Pic src="ai3_factory.jpg" a={14.2} b={16.2} z={[1.04, 1.12]} />
        <Win a={14.2} b={16.2}><Corner flag={<Flag h={52} />} text="BUILD" at={14.3} side="right" /></Win>
        <Pic src="ai3_bridge.jpg" a={16.2} b={20.4} z={[1.02, 1.12]} />
        <Win a={18.7} b={20.4} fo={0.2}><Slam a={18.7} b={20.4} text="YOUR COMPANY" size={170} shade={0.15} /></Win>
        <Clip src="w_office" a={20.4} b={22.6} z={[1.0, 1.08]} />
        <Pic src="w_team.jpg" a={22.6} b={24.8} z={[1.02, 1.12]} />

        {/* ACT 2: the firm, over full-screen team shots */}
        <Pic src="w_ailoun.jpg" a={24.8} b={27.0} z={[1.02, 1.09]} />
        <Hero at={24.9} a={24.8} b={27.0} name="LUMINOS" role="YOUR FIRM IN HONG KONG & CHINA" side="right" size={190} />
        <Pic src="w_ailoun_kit.jpg" a={27.0} b={28.8} z={[1.02, 1.09]} />
        <Hero at={24.9} a={27.0} b={28.8} name="LUMINOS" role="YOUR FIRM IN HONG KONG & CHINA" side="left" size={190} />
        <Clip src="w_lina_cert" a={28.8} b={31.2} />
        <Clip src="w_lina_ok" a={31.2} b={32.4} from={0.05} z={[1.02, 1.05]} />
        <Hero at={28.9} a={28.8} b={32.4} name="ALL HANDLED" role="FROM START TO FINISH" size={132} />
        <Clip src="w_sup_kit" a={32.4} b={34.4} />
        <Clip src="w_sup_talk" a={34.4} b={36.2} z={[1.04, 1.1]} />
        <Hero at={32.5} a={32.4} b={36.2} name="A REAL TEAM" role="THAT ANSWERS YOU ON WHATSAPP" size={120} />
        <Bubble at={33.3} until={36.2} x={1130} y={150} w={700}><div style={{ fontSize: 34, fontWeight: 500, display: "flex", alignItems: "center", gap: 14, whiteSpace: "nowrap" }}>Hi! Can I open a company in China? <Flag h={30} /></div></Bubble>
        <Bubble at={34.6} until={36.2} x={1290} y={330} w={540} green><div style={{ fontSize: 34, fontWeight: 500 }}>Yes. We take care of everything with you.</div></Bubble>
        <Pic src="w_duo.jpg" a={36.2} b={38.0} z={[1.1, 1.02]} />
        <Hero at={36.3} a={36.2} b={38.0} name="ONE FIRM" role="HONG KONG AND CHINA" size={190} />

        {/* ACT 3: a name, a certificate, a seal, a client */}
        <Clip src="w_nnc1" a={38.0} b={39.8} z={[1.0, 1.05]} dim={0.15} />
        <Step a={38.0} b={39.8} text="FIRST, A NAME." />
        <Bubble at={38.15} until={39.8} x={1050} y={400} w={760} rot={-2}><Head eyebrow="COMPANY NAME" title={`${typed}${Math.floor(t * 4) % 2 ? "|" : ""} `} /></Bubble>
        <Clip src="w_cert" a={39.8} b={41.8} z={[1.0, 1.05]} />
        <Step a={39.8} b={41.8} text="THEN, A CERTIFICATE." />
        <Bubble at={40.1} until={41.8} x={1190} y={380} w={600} rot={2}><Head flag={<HKFlag h={40} />} eyebrow="HONG KONG" title="Your company" /><Stamp at={40.7} text="REGISTERED" /></Bubble>
        <Clip src="w_seals" a={41.8} b={43.6} z={[1.0, 1.05]} from={0.6} />
        <Step a={41.8} b={43.6} text="THEN, A SEAL." />
        <Pic src="ai3_client.jpg" a={43.6} b={46.4} z={[1.02, 1.12]} />
        <Step a={43.6} b={46.4} text="THEN… YOUR FIRST CLIENT." />

        {MONTAGE.map(([a, b, k, src, ex], i) => k === "v" ? <Clip key={i} src={src} a={a} b={b} from={ex ?? 0} z={[1.08, 1.0]} /> : <Pic key={i} src={src} a={a} b={b} z={[1.12, 1.03]} />)}
        <Slam a={46.4} b={47.6} text={"HONG KONG\nCOMPANY"} flag={<HKFlag h={80} />} />
        <Slam a={47.6} b={48.8} text={"CHINA\nCOMPANY"} flag={<Flag h={80} />} />
        <Slam a={48.8} b={50.0} text={"BUSINESS\nACCOUNT"} shade={0.55} />
        <Slam a={50.0} b={51.2} text={"CHINA\nVISA"} flag={<Flag h={80} />} />

        {/* ACT 4: the invitation */}
        <Pic src="ai_hk_aerial.jpg" a={55.15} b={58.4} z={[1.0, 1.1]} fi={0.3} />
        <Win a={58.4} b={60.6} fo={0.1}><DarkStage danger={0.6} /><Slam a={58.4} b={60.6} text="IT'S YOUR TURN." size={190} shade={0} /></Win>
        <Win a={60.6} b={65.0}>
          <DarkStage />
          <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", flexDirection: "column", paddingBottom: 40 }}>
            <div style={{ transform: `scale(${interpolate(t, [60.6, 61.0, 65], [1.3, 1.0, 1.05], { ...clamp, easing: EASE })})`, filter: `drop-shadow(0 0 ${interpolate(t, [60.6, 62.1], [60, 18], clamp)}px rgba(211,9,50,0.9))` }}><LogoLockup h={220} /></div>
            <div style={{ marginTop: 44, opacity: prog(t, 61.8, 62.4), fontFamily: F, display: "flex", alignItems: "center", gap: 26, fontSize: 48, fontWeight: 550, letterSpacing: "0.1em", color: "#fff" }}><HKFlag h={50} /> YOUR COMPANY IN HONG KONG &amp; CHINA <Flag h={50} /></div>
          </AbsoluteFill>
        </Win>
        <Clip src="w_lina_thumb" a={65.0} b={66.6} from={0.9} z={[1.0, 1.05]} />
        <Win a={66.6} b={TR3_S}>
          <DarkStage danger={0.5} />
          <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", flexDirection: "column", fontFamily: F, color: "#fff", textAlign: "center" }}>
            <div style={{ transform: `scale(${interpolate(t, [66.6, 66.75], [1.4, 1], { ...clamp, easing: EASE })})`, fontSize: 124, fontWeight: 750, letterSpacing: "0.005em", textShadow: "0 0 40px rgba(211,9,50,0.6)" }}>CREATE YOUR COMPANY</div>
            <div style={{ marginTop: 24, display: "flex", alignItems: "center", gap: 22, fontSize: 38, fontWeight: 500, letterSpacing: "0.08em", color: "#DDE3EE", opacity: prog(t, 66.9, 67.3) }}><HKFlag h={38} /> HONG KONG &nbsp;·&nbsp; MAINLAND CHINA <Flag h={38} /></div>
            <div style={{ display: "flex", gap: 24, marginTop: 54, opacity: prog(t, 67.3, 67.7), transform: `translateY(${(1 - prog(t, 67.3, 67.7)) * 30}px)` }}>
              <div style={{ padding: "22px 40px", borderRadius: 12, background: B.red, fontSize: 42, fontWeight: 650, boxShadow: "0 0 40px rgba(211,9,50,0.6)" }}>WhatsApp +852 6645 5426</div>
              <div style={{ padding: "22px 40px", borderRadius: 12, background: "#fff", color: B.ink, fontSize: 42, fontWeight: 650 }}>luminoscorp.com</div>
            </div>
          </AbsoluteFill>
        </Win>
      </AbsoluteFill>
      <Grain />
      <Flash />
      <Subs />
    </AbsoluteFill>
  );
};

/** SELL / BUILD: one huge word in a corner of the picture, next to its flag. */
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
