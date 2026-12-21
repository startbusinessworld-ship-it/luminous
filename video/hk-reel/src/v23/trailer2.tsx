/**
 * v24: thriller trailer, second cut (user feedback Dec 21): clearer purpose (what Luminos does, service by service),
 * more varied footage (Ailoun, Lina, support, visa desk, Hong Kong, HSBC, Airwallex, kit documents), slow start
 * that accelerates into a propulsive end card. Audio: public/tr/trailer2_audio.wav (scripts/v24_score.py).
 */
import React from "react";
import { AbsoluteFill, Audio, Img, interpolate, staticFile } from "remotion";
import { B, clamp, EASE, EASE_IO, F, Flag, HKFlag, LogoLockup, prog, useSpr, useT } from "../v14/brand";
import { Alert, BAR, Countdown, DarkStage, Grain, IN_H, Shot, Tag, Title, useShake, VisaCards, Win } from "./trailer";

export const TR2_S = 92.0;

/** Photo in the 2.39 window with a Ken Burns move (scale + drift). */
const Pic: React.FC<{ src: string; a: number; b: number; z?: [number, number]; pos?: string; dx?: number; dim?: number; fi?: number; fo?: number }> = ({ src, a, b, z = [1.04, 1.12], pos = "50% 50%", dx = 0, dim = 0, fi = 0, fo = 0 }) => {
  const { t } = useT();
  if (t < a || t >= b) return null;
  const p = (t - a) / (b - a);
  const s = z[0] + (z[1] - z[0]) * p;
  const o = Math.min(fi ? prog(t, a, a + fi, EASE_IO) : 1, fo ? 1 - prog(t, b - fo, b, EASE_IO) : 1);
  return (
    <div style={{ position: "absolute", left: 0, top: BAR, width: 1920, height: IN_H, overflow: "hidden", opacity: o }}>
      <Img src={staticFile(`tr/${src}`)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: pos, transform: `scale(${s}) translateX(${dx * p}px)`, filter: `contrast(1.05) saturate(1.0) brightness(${0.97 - dim})` }} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(10,16,32,0.18), rgba(10,16,32,0) 40%, rgba(10,16,32,0.28))" }} />
    </div>
  );
};

/** Portrait photo: blurred copy as backdrop, full-height sharp copy on the right third. */
const Portrait: React.FC<{ src: string; a: number; b: number }> = ({ src, a, b }) => {
  const { t } = useT();
  if (t < a || t >= b) return null;
  const p = (t - a) / (b - a);
  return (
    <div style={{ position: "absolute", left: 0, top: BAR, width: 1920, height: IN_H, overflow: "hidden" }}>
      <Img src={staticFile(`tr/${src}`)} style={{ position: "absolute", width: "100%", height: "100%", objectFit: "cover", filter: "blur(30px) brightness(0.45) saturate(0.6)", transform: "scale(1.2)" }} />
      <Img src={staticFile(`tr/${src}`)} style={{ position: "absolute", right: 300, top: 70, height: 660, borderRadius: 18, transform: `scale(${1.02 + 0.06 * p})`, transformOrigin: "50% 30%", filter: "contrast(1.04) saturate(1.0) brightness(0.97)", boxShadow: "0 0 80px rgba(0,0,0,0.6)" }} />
    </div>
  );
};

/** Service chapter label, top-left of the window: "01 — HONG KONG COMPANY". */
const Chapter: React.FC<{ a: number; b: number; n: string; label: string }> = ({ a, b, n, label }) => {
  const { t } = useT();
  if (t < a || t >= b) return null;
  const p = prog(t, a, a + 0.45);
  return (
    <>
    <div style={{ position: "absolute", left: 0, top: BAR, width: 1920, height: 300, opacity: 1 - prog(t, b - 0.25, b), background: "linear-gradient(180deg, rgba(5,8,18,0.7), rgba(5,8,18,0))" }} />
    <div style={{ position: "absolute", left: 90, top: BAR + 56, display: "flex", alignItems: "baseline", gap: 22, opacity: p * (1 - prog(t, b - 0.25, b)), transform: `translateX(${(1 - p) * -40}px)`, fontFamily: F, color: "#fff" }}>
      <span style={{ fontSize: 96, fontWeight: 300, color: B.red, lineHeight: 1, textShadow: "0 0 30px rgba(211,9,50,0.6)" }}>{n}</span>
      <span style={{ fontSize: 34, fontWeight: 600, letterSpacing: "0.22em" }}>{label}</span>
    </div>
    </>
  );
};

/** Card that sits on the right of a service shot. */
const SideCard: React.FC<{ at: number; until: number; children: React.ReactNode; x?: number; y?: number; w?: number }> = ({ at, until, children, x = 1180, y = BAR + 230, w = 640 }) => {
  const s = useSpr(at, { damping: 15, stiffness: 180 });
  const { t } = useT();
  if (t < at || t >= until) return null;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, transform: `translateX(${(1 - s) * 260}px)`, opacity: Math.min(1, s * 2), background: "#fff", borderRadius: 26, padding: "34px 38px", fontFamily: F, boxShadow: "0 40px 100px rgba(0,0,0,0.6), 0 0 60px rgba(211,9,50,0.2)" }}>
      {children}
    </div>
  );
};
const Stamp: React.FC<{ at: number; text: string }> = ({ at, text }) => {
  const st = useSpr(at, { damping: 9, stiffness: 260, mass: 0.6 });
  const { t } = useT();
  if (t < at) return null;
  return <div style={{ display: "inline-block", marginTop: 22, transform: `rotate(-8deg) scale(${2.2 - 1.2 * st})`, opacity: Math.min(1, st * 1.5), border: `5px solid ${B.red}`, borderRadius: 12, padding: "8px 20px", color: B.red, fontSize: 30, fontWeight: 800, letterSpacing: "0.12em" }}>{text}</div>;
};
const CardHead: React.FC<{ flag?: React.ReactNode; eyebrow: string; title: string }> = ({ flag, eyebrow, title }) => (
  <>
    <div style={{ display: "flex", alignItems: "center", gap: 18 }}>{flag}<span style={{ fontSize: 20, fontWeight: 650, letterSpacing: "0.16em", color: B.muted }}>{eyebrow}</span></div>
    <div style={{ fontSize: 52, fontWeight: 550, letterSpacing: "-0.03em", color: B.ink, marginTop: 16, lineHeight: 1.08 }}>{title}</div>
  </>
);

/** Location title over an establishing shot (slow, cinematic). */
const Big: React.FC<{ a: number; b: number; text: string; flag?: React.ReactNode }> = ({ a, b, text, flag }) => {
  const { t } = useT();
  if (t < a || t >= b) return null;
  const p = prog(t, a + 0.15, a + 0.9, EASE_IO);
  const o = Math.min(p, 1 - prog(t, b - 0.4, b, EASE_IO));
  const track = interpolate(t, [a, b], [0.3, 0.4], clamp);
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", flexDirection: "column", gap: 26, opacity: o }}>
      {flag}
      <div style={{ fontFamily: F, fontSize: 104, fontWeight: 300, letterSpacing: `${track}em`, paddingLeft: `${track}em`, color: "#fff", textShadow: "0 0 30px rgba(0,0,0,0.6), 0 0 60px rgba(211,9,50,0.35)" }}>{text}</div>
    </AbsoluteFill>
  );
};

/** Huge word slammed over a montage shot. */
const Slam: React.FC<{ a: number; b: number; text: string; flag?: React.ReactNode }> = ({ a, b, text, flag }) => {
  const { t } = useT();
  if (t < a || t >= b) return null;
  const s = interpolate(t, [a, a + 0.12, b], [1.35, 1.0, 0.96], { ...clamp, easing: EASE });
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", flexDirection: "column", gap: 20, background: "rgba(5,8,18,0.45)" }}>
      {flag}
      <div style={{ transform: `scale(${s})`, fontFamily: F, fontSize: 140, fontWeight: 700, letterSpacing: "0.06em", color: "#fff", textShadow: "0 0 40px rgba(211,9,50,0.8), 0 8px 30px rgba(0,0,0,0.6)" }}>{text}</div>
    </AbsoluteFill>
  );
};

const SUBS: [number, number, string][] = [
  [1.0, 5.2, "Every year, entrepreneurs from all over the world look to Asia."],
  [6.0, 8.4, "Hong Kong. The gateway to the world."],
  [9.4, 12.4, "Mainland China. The factory of the world."],
  [12.9, 16.9, "But setting up a company here, from abroad… is another story."],
  [17.0, 22.7, "A language you don't speak. Banks that ask for everything. Visas that get refused."],
  [22.9, 24.2, "Many give up."],
  [24.8, 27.4, "Unless you have a team on the ground."],
  [35.8, 38.7, "They set up your company in Hong Kong…"],
  [39.0, 41.9, "…or in mainland China."],
  [42.2, 45.1, "They prepare your file for the business account."],
  [45.4, 48.3, "They get you the visa to travel to China."],
  [48.6, 51.5, "And your company kit arrives at your door."],
  [52.0, 56.9, "One team. Two countries. From your first message… to your first invoice."],
  [72.4, 76.0, "Create your company with the people who do it best."],
  [78.0, 80.5, "Luminos. Your base in Asia."],
];
const Subs: React.FC = () => {
  const { t } = useT();
  const s = SUBS.find(([a, b]) => t >= a && t < b);
  if (!s) return null;
  const o = Math.min(prog(t, s[0], s[0] + 0.25), 1 - prog(t, s[1] - 0.25, s[1]));
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 1080 - BAR, height: BAR, display: "flex", alignItems: "center", justifyContent: "center", opacity: o }}>
      <span style={{ fontFamily: F, fontSize: 34, fontWeight: 400, fontStyle: "italic", letterSpacing: "0.02em", color: "#E8ECF3" }}>{s[2]}</span>
    </div>
  );
};

/* montage: [start, end, kind, src, extra] */
type Cut = [number, number, "v" | "p" | "q", string, number?];
const MONTAGE: Cut[] = [
  [51.6, 52.8, "v", "sn_shelf"], [52.8, 54.0, "p", "o_clients_wall.jpg", 30], [54.0, 55.0, "v", "m1_wall"], [55.0, 56.0, "p", "ai_port.jpg"],
  [56.0, 57.0, "v", "sn_seals"], [57.0, 57.75, "p", "ai_hk_towers.jpg"], [57.75, 58.5, "q", "o_clients_wall2.jpg"], [58.5, 59.25, "p", "ai2_gz.jpg"],
  [59.25, 59.75, "q", "o_ailoun_kit2.jpg"], [59.75, 60.25, "q", "o_seals_hands.jpg"], [60.25, 60.75, "v", "sn_nnc1"], [60.75, 61.25, "p", "ai2_plane.jpg"],
  [61.25, 61.75, "v", "m3_lift"], [61.75, 62.25, "q", "o_ailoun.jpg"], [62.25, 62.75, "q", "o_lina_cert.jpg"], [62.75, 63.25, "v", "m8_desk"],
  [63.25, 63.5, "p", "ai_hk_rain.jpg"], [63.5, 63.75, "v", "sn_cert"], [63.75, 64.0, "v", "m6_book"], [64.0, 64.25, "q", "o_lina_kit.jpg"],
  [64.25, 64.5, "v", "m5_papers"], [64.5, 64.75, "p", "o_desk.jpg", 40], [64.75, 65.0, "v", "c03_box", 1.5], [65.0, 65.25, "p", "ai2_peak.jpg"],
  [65.25, 65.5, "p", "o_sign.jpg"], [65.5, 65.75, "v", "c06_look", 2], [65.75, 66.0, "q", "p_ailoun_kit.jpg"],
];
const FLASHES = [22.7, 27.6, 29.6, 31.6, 33.6, 51.6, ...MONTAGE.slice(1).map((c) => c[0]), 66.8, 68.4, 70.0, 77.0, 88.4];
const Flash: React.FC = () => {
  const { t } = useT();
  let o = 0;
  for (const f of FLASHES) if (t >= f && t < f + 0.16) o = Math.max(o, 1 - (t - f) / 0.16);
  return o > 0 ? <AbsoluteFill style={{ background: "#fff", opacity: o * 0.7 }} /> : null;
};

export const Trailer2: React.FC = () => {
  const { t } = useT();
  const shake = useShake([17.1, 18.8, 20.8, 22.7, 57.0, 58.5, 59.75, 60.75, 66.8, 68.4, 70.0, 77.0, 83.0, 88.4]);
  const win = (children: React.ReactNode) => <div style={{ position: "absolute", left: 0, top: BAR, width: 1920, height: IN_H, overflow: "hidden" }}>{children}</div>;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Audio src={staticFile("tr/trailer2_audio.wav")} />
      <AbsoluteFill style={{ transform: shake }}>
        {/* ACT 1 — slow: the world, the problem */}
        <Pic src="ai2_plane.jpg" a={0.4} b={5.6} z={[1.0, 1.08]} fi={1.2} />
        <Win a={0.9} b={5.4} fi={0.8} fo={0.5}>
          <div style={{ position: "absolute", left: 0, right: 0, top: BAR + 60, display: "flex", justifyContent: "center", alignItems: "center", gap: 18, fontFamily: F, fontSize: 22, fontWeight: 500, letterSpacing: "0.5em", color: "#DDE3EE" }}>
            <LogoLockup h={44} /> <span>PRESENTS</span>
          </div>
        </Win>
        <Title a={1.6} b={5.5} size={84}>YOUR COMPANY<br />IN ASIA</Title>
        <Pic src="ai2_peak.jpg" a={5.6} b={9.0} z={[1.02, 1.1]} dx={-40} />
        <Big a={5.6} b={9.0} text="HONG KONG" flag={<HKFlag h={56} />} />
        <Pic src="ai2_gz.jpg" a={9.0} b={12.6} z={[1.02, 1.1]} dx={40} />
        <Big a={9.0} b={12.6} text="MAINLAND CHINA" flag={<Flag h={56} />} />
        <Win a={12.6} b={22.7}>
          {win(
            <>
              <Img src={staticFile("tr/ai_desk.jpg")} style={{ position: "absolute", width: "100%", height: "100%", objectFit: "cover", transform: `scale(${interpolate(t, [12.6, 22.7], [1.0, 1.12], clamp)})`, filter: `brightness(${0.9 - 0.3 * prog(t, 16.8, 17.6)}) saturate(0.9)` }} />
              <AbsoluteFill style={{ background: `radial-gradient(ellipse 60% 70% at 10% 10%, rgba(211,9,50,${0.1 + 0.3 * prog(t, 17, 22.5)}) 0%, rgba(211,9,50,0) 60%)` }} />
              <Alert at={17.1} x={760} y={230} rot={-3} who="DOCUMENTS" msg="Only available in Chinese" pill="UNREADABLE" icon={<Flag h={40} />} />
              <Alert at={18.8} x={1160} y={410} rot={2.5} who="BANK" msg="More documents required" pill="ON HOLD" icon={<HKFlag h={40} />} />
              <Alert at={20.8} x={820} y={590} rot={-1.5} who="CHINA VISA" msg="Application refused" pill="REFUSED" icon={<Flag h={40} />} />
              <Countdown a={12.6} />
            </>,
          )}
        </Win>
        <Win a={22.7} b={24.4} fo={0.2}>
          <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
            <div style={{ height: 3, width: interpolate(t, [22.9, 24.4], [0, 1700], { ...clamp, easing: EASE }), background: `linear-gradient(90deg, transparent, ${B.beam} 30%, ${B.blush} 50%, ${B.beam} 70%, transparent)`, boxShadow: "0 0 24px #ef386c, 0 0 60px #d30932" }} />
          </AbsoluteFill>
        </Win>

        {/* ACT 2 — the team (character intros) */}
        <Pic src="o_sign.jpg" a={24.4} b={26.0} z={[1.12, 1.02]} fi={0.5} />
        <Portrait src="o_lina_wall.jpg" a={26.0} b={27.6} />
        <Tag a={24.7} b={27.6} lines={["GUANGZHOU, CHINA", "THE LUMINOS TEAM"]} />
        <Portrait src="o_ailoun.jpg" a={27.6} b={29.6} />
        <Tag a={27.75} b={29.6} lines={["AILOUN", "COMPANY FORMATION"]} red />
        <Shot src="c02_face" a={29.6} b={31.6} z={[1.04, 1.1]} />
        <Tag a={29.75} b={31.6} lines={["LINA", "DOCUMENTS & FILINGS"]} red />
        <Portrait src="o_duo.jpg" a={31.6} b={33.6} />
        <Tag a={31.75} b={33.6} lines={["CLIENT SUPPORT", "ON WHATSAPP"]} red />
        <Pic src="o_clients_wall.jpg" a={33.6} b={35.6} z={[1.02, 1.08]} pos="50% 30%" />
        <Tag a={33.75} b={35.6} lines={["OUR CLIENTS", "AT THE GUANGZHOU OFFICE"]} red />

        {/* ACT 2b — what they do, service by service */}
        <Pic src="p_cr_sign.jpg" a={35.6} b={38.8} z={[1.02, 1.1]} pos="50% 50%" dim={0.15} />
        <Chapter a={35.7} b={38.8} n="01" label="HONG KONG COMPANY" />
        <SideCard at={36.1} until={38.8}><CardHead flag={<HKFlag h={40} />} eyebrow="HONG KONG" title="Your company, registered" /><Stamp at={37.2} text="INCORPORATED" /></SideCard>
        <Pic src="ai2_gz.jpg" a={38.8} b={42.0} z={[1.06, 1.14]} dim={0.15} />
        <Chapter a={38.9} b={42.0} n="02" label="CHINA COMPANY" />
        <SideCard at={39.2} until={42.0}><CardHead flag={<Flag h={40} />} eyebrow="MAINLAND CHINA" title="Licence, tax, audit" /><Stamp at={40.0} text="REGISTERED" /></SideCard>
        <Pic src="ai_hk_towers.jpg" a={42.0} b={43.6} z={[1.04, 1.12]} dim={0.12} />
        <Pic src="p_airwallex.jpg" a={43.6} b={45.2} z={[1.04, 1.1]} dim={0.12} />
        <Chapter a={42.1} b={45.2} n="03" label="BUSINESS ACCOUNT" />
        <SideCard at={42.4} until={45.2}>
          <CardHead eyebrow="YOUR FILE, PREPARED" title="Business account" />
          <div style={{ display: "flex", gap: 12, marginTop: 20 }}>
            {["$ USD", "€ EUR", "HK$ HKD", "¥ CNY"].map((c) => <span key={c} style={{ padding: "8px 16px", borderRadius: 999, background: "#FFF1F4", color: B.red, fontSize: 22, fontWeight: 650 }}>{c}</span>)}
          </div>
        </SideCard>
        <Pic src="ai2_visa.jpg" a={45.2} b={48.4} z={[1.02, 1.08]} dim={0.3} />
        <Chapter a={45.3} b={48.4} n="04" label="CHINA VISAS" />
        <Win a={45.6} b={48.4}><div style={{ position: "absolute", left: 260, top: BAR + 140, width: 1400, height: 560 }}><VisaCards at={45.7} /></div></Win>
        <Portrait src="o_lina_kit.jpg" a={48.4} b={50.0} />
        <Shot src="sn_book" a={50.0} b={51.6} z={[1.0, 1.06]} />
        <Chapter a={48.5} b={51.6} n="05" label="YOUR KIT, DELIVERED" />

        {/* ACT 3 — acceleration */}
        {MONTAGE.map(([a, b, k, src, ex], i) =>
          k === "v" ? <Shot key={i} src={src} a={a} b={b} from={ex ?? 0} z={[1.08, 1.0]} /> : k === "q" ? <Portrait key={i} src={src} a={a} b={b} /> : <Pic key={i} src={src} a={a} b={b} z={[1.12, 1.02]} pos={`50% ${ex ?? 50}%`} />,
        )}
        <Slam a={57.0} b={57.75} text="HONG KONG" flag={<HKFlag h={60} />} />
        <Slam a={58.5} b={59.25} text="MAINLAND CHINA" flag={<Flag h={60} />} />
        <Slam a={59.75} b={60.25} text="BANKING" />
        <Slam a={60.75} b={61.25} text="VISAS" />
        <Title a={66.8} b={68.35} size={110} hard>ONE TEAM.</Title>
        <Title a={68.4} b={69.95} size={110} hard>TWO COUNTRIES.</Title>
        <Title a={70.0} b={71.9} size={128} glow hard>NO BORDERS.</Title>

        {/* ACT 4 — propel: the team, the logo, the call */}
        <Win a={72.0} b={77.0} fo={0.15}>
          {win(
            <>
              <DarkStage danger={0.4} />
              <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-end" }}>
                <Img src={staticFile("tr/p_trio.png")} style={{ height: 640, transform: `translateY(${(1 - prog(t, 72.0, 72.8)) * 120 + 40}px) scale(${interpolate(t, [72, 77], [1.0, 1.06], clamp)})`, opacity: prog(t, 72.0, 72.5), filter: "drop-shadow(0 30px 60px rgba(0,0,0,0.6)) drop-shadow(0 0 40px rgba(211,9,50,0.35))" }} />
              </AbsoluteFill>
              <div style={{ position: "absolute", left: 90, top: 70, fontFamily: F, color: "#fff", opacity: prog(t, 72.6, 73.2) }}>
                <div style={{ fontSize: 24, fontWeight: 650, letterSpacing: "0.22em", color: B.pink }}>THE LUMINOS TEAM</div>
                <div style={{ fontSize: 58, fontWeight: 550, letterSpacing: "-0.02em", marginTop: 10, maxWidth: 560, lineHeight: 1.1 }}>We build your company with you.</div>
              </div>
            </>,
          )}
        </Win>
        <Win a={77.0} b={83.0} fo={0.2}>
          <DarkStage />
          <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", flexDirection: "column" }}>
            <div style={{ transform: `scale(${interpolate(t, [77.0, 77.4, 83], [1.3, 1.0, 1.05], { ...clamp, easing: EASE })})`, filter: `drop-shadow(0 0 ${interpolate(t, [77, 78.5], [60, 18], clamp)}px rgba(211,9,50,0.9))` }}>
              <LogoLockup h={190} />
            </div>
            <div style={{ marginTop: 40, opacity: prog(t, 78.0, 78.6), fontFamily: F, fontSize: 38, fontWeight: 300, letterSpacing: "0.5em", paddingLeft: "0.5em", color: "#fff" }}>YOUR BASE IN ASIA</div>
            <div style={{ marginTop: 22, opacity: prog(t, 79.0, 79.6), display: "flex", alignItems: "center", gap: 22, fontFamily: F, fontSize: 22, fontWeight: 600, letterSpacing: "0.24em", color: "#AEB9CD" }}>
              <HKFlag h={28} /> HONG KONG COMPANY · CHINA COMPANY · CHINA VISAS <Flag h={28} />
            </div>
          </AbsoluteFill>
        </Win>
        <Win a={83.0} b={88.4}>
          <DarkStage danger={0.5} />
          <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", flexDirection: "column", fontFamily: F, color: "#fff", textAlign: "center" }}>
            {(() => {
              const s = interpolate(t, [83.0, 83.15], [1.4, 1], { ...clamp, easing: EASE });
              const pulse = 1 + 0.03 * Math.max(0, Math.cos(((t - 83) / 0.92) * 2 * Math.PI)) ** 8;
              return <div style={{ transform: `scale(${s * pulse})`, fontSize: 104, fontWeight: 600, letterSpacing: "0.04em", textShadow: "0 0 40px rgba(211,9,50,0.6)" }}>CREATE YOUR COMPANY</div>;
            })()}
            <div style={{ marginTop: 18, fontSize: 34, fontWeight: 400, letterSpacing: "0.16em", color: "#C9D2E3", opacity: prog(t, 83.4, 83.9) }}>IN HONG KONG OR MAINLAND CHINA · WITH US</div>
            <div style={{ display: "flex", gap: 24, marginTop: 46, opacity: prog(t, 84.0, 84.5), transform: `translateY(${(1 - prog(t, 84.0, 84.5)) * 30}px)` }}>
              <div style={{ padding: "18px 34px", borderRadius: 10, background: B.red, fontSize: 34, fontWeight: 650, boxShadow: "0 0 40px rgba(211,9,50,0.6)" }}>WhatsApp +852 6645 5426 ↗</div>
              <div style={{ padding: "18px 34px", borderRadius: 10, background: "#fff", color: B.ink, fontSize: 34, fontWeight: 650 }}>luminoscorp.com ↗</div>
            </div>
          </AbsoluteFill>
        </Win>
        <Shot src="s2_thumb" a={88.4} b={90.4} z={[1.0, 1.05]} />
        <Win a={88.6} b={90.4} fi={0.2}>
          <div style={{ position: "absolute", right: 90, top: BAR + IN_H - 120, fontFamily: F, fontSize: 40, fontWeight: 600, color: "#fff", textShadow: "0 4px 20px rgba(0,0,0,0.7)" }}>luminoscorp.com</div>
        </Win>
        <Win a={90.5} b={TR2_S} fi={0.15}>
          <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}><LogoLockup h={70} /></AbsoluteFill>
        </Win>
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 80% 75% at 50% 50%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.55) 100%)" }} />
      <Grain />
      <Flash />
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: BAR, background: "#000" }} />
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: BAR, background: "#000" }} />
      <Subs />
    </AbsoluteFill>
  );
};
