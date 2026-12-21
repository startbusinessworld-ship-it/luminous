/** YouTube #4 "Hong Kong vs Dubai vs UK vs Singapore" chapters f00..f06. */
import React from "react";
import { AbsoluteFill } from "remotion";
import { Arrow, B, Card, F, Flag, HKFlag, hl, KHead, LogoLockup, prog, Small, useT } from "../v14/brand";
import { Pop, SceneH } from "./yt";
import { HeadBlock, PillMark } from "./parts";
import { AEFlag, Chip } from "./chapters2";

export const UKFlag: React.FC<{ h?: number }> = ({ h = 60 }) => (
  <svg height={h} viewBox="0 0 60 30" style={{ display: "block", borderRadius: h * 0.1 }}>
    <rect width={60} height={30} fill="#012169" />
    <path d="M0 0 L60 30 M60 0 L0 30" stroke="#fff" strokeWidth={6} />
    <path d="M0 0 L60 30 M60 0 L0 30" stroke="#C8102E" strokeWidth={2.4} />
    <path d="M30 0 V30 M0 15 H60" stroke="#fff" strokeWidth={10} />
    <path d="M30 0 V30 M0 15 H60" stroke="#C8102E" strokeWidth={6} />
  </svg>
);
export const SGFlag: React.FC<{ h?: number }> = ({ h = 60 }) => (
  <svg height={h} viewBox="0 0 30 20" style={{ display: "block", borderRadius: h * 0.1 }}>
    <rect width={30} height={10} fill="#EF3340" /><rect y={10} width={30} height={10} fill="#fff" />
    <circle cx={6.5} cy={5} r={3.4} fill="#fff" /><circle cx={7.8} cy={5} r={3.2} fill="#EF3340" />
    {[0, 72, 144, 216, 288].map((a) => { const r = (a - 90) * Math.PI / 180; return <circle key={a} cx={10.6 + 1.7 * Math.cos(r)} cy={5 + 1.7 * Math.sin(r)} r={0.45} fill="#fff" />; })}
  </svg>
);

type Stat = { label: string; value: string; sub?: string; at: number; good?: boolean };
const StatCard: React.FC<{ s: Stat }> = ({ s }) => (
  <Card style={{ width: 380, minHeight: 300, padding: "30px 32px", display: "flex", flexDirection: "column", gap: 12 }}>
    <div style={{ fontSize: 22, fontWeight: 650, letterSpacing: "0.12em", color: B.muted }}>{s.label.toUpperCase()}</div>
    <div style={{ fontSize: s.value.length > 7 ? 64 : 92, fontWeight: 600, letterSpacing: "-0.05em", lineHeight: 1, ...(s.good === false ? { color: B.ink } : hl) }}>{s.value}</div>
    {s.sub && <div style={{ fontSize: 25, fontWeight: 500, color: B.muted, lineHeight: 1.3 }}>{s.sub}</div>}
  </Card>
);

const Country: React.FC<{ from: number; to: number; flag: React.ReactNode; name: string; n: string; tag?: [string, number]; stats: Stat[]; verdict: [string, number, "yes" | "no", boolean?]; last?: boolean }> = ({ from, to, flag, name, n, tag, stats, verdict }) => (
  <SceneH from={from} to={to}>
    <div style={{ position: "absolute", left: 160, top: 130, display: "flex", alignItems: "center", gap: 30 }}>
      <Pop at={from} x={0} y={0} inline from="scale">{flag}</Pop>
      <KHead at={from + 0.05} size={100} words={[{ w: name, hl: true }]} />
      <Small color="#AEB9CD" style={{ fontSize: 26, marginLeft: 20 }}>{n} / 4</Small>
    </div>
    {tag && <Pop at={tag[1]} x={160} y={290} center={false} from="left"><Chip dark>{tag[0]}</Chip></Pop>}
    <div style={{ position: "absolute", left: 160, top: 390, display: "flex", gap: 26 }}>
      {stats.map((s) => <Pop key={s.label} at={s.at} x={0} y={0} inline><StatCard s={s} /></Pop>)}
    </div>
    <Pop at={verdict[1]} x={160} y={760} center={false} from="bottom"><PillMark at={verdict[1]} text={verdict[0]} kind={verdict[2]} glow={verdict[3]} size={38} /></Pop>
  </SceneH>
);

/* ======================= F00 INTRO ======================= */
export const F00: React.FC = () => (
  <>
    <SceneH from={0} to={7.6} first>
      <HeadBlock at={-1} words={["Which", "one", "is", "right", "for", { w: "you?", hl: true }]} size={104} y={160} />
      <div style={{ position: "absolute", left: 160, top: 400, display: "flex", gap: 30 }}>
        {([[<HKFlag h={90} />, "Hong Kong", -1], [<AEFlag h={90} />, "Dubai", 0.9], [<UKFlag h={90} />, "UK", 1.9], [<SGFlag h={90} />, "Singapore", 2.8]] as [React.ReactNode, string, number][]).map(([f, n, a]) => (
          <Pop key={n} at={a} x={0} y={0} inline from="bottom">
            <Card dark style={{ width: 375, padding: "40px 36px", display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 24 }}>{f}<div style={{ fontSize: 48, fontWeight: 600, letterSpacing: "-0.03em" }}>{n}</div></Card>
          </Pop>
        ))}
      </div>
    </SceneH>
    <SceneH from={7.6} to={18.3}>
      <AbsoluteFill style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 44, paddingBottom: 140 }}>
        <Pop at={7.8} x={0} y={0} inline><PillMark at={9.5} text="Marketing promises" kind="no" strike size={48} /></Pop>
        <KHead at={11.0} size={96} align="center" words={["Let's", "compare", { w: "simply:", hl: true }]} />
        <div style={{ display: "flex", gap: 22 }}>
          {[["Tax", 12.8], ["Rules", 13.5], ["What it means for you", 14.3]].map(([s, a]) => <Pop key={s as string} at={a as number} x={0} y={0} inline><Chip size={38}>{s}</Chip></Pop>)}
        </div>
      </AbsoluteFill>
    </SceneH>
  </>
);

export const F01: React.FC = () => (
  <Country from={0.25} to={22.0} flag={<AEFlag h={90} />} name="Dubai" n="1" stats={[
    { label: "Corporate tax", value: "9%", sub: "above AED 375,000 of profit (0% below)", at: 3.4 },
    { label: "Free zone", value: "0%", sub: "on qualifying income, if conditions are met", at: 9.8 },
    { label: "VAT", value: "5%", at: 15.5, good: false },
  ]} verdict={["Great if you actually move there", 17.5, "yes", true]} />
);

export const F02: React.FC = () => (
  <Country from={0.25} to={21.9} flag={<UKFlag h={90} />} name="United Kingdom" n="2" tag={["Easy to create online, known in Europe", 1.2]} stats={[
    { label: "Worldwide profits", value: "19-25%", sub: "19% small profits, 25% above £250,000", at: 6.2 },
    { label: "VAT", value: "20%", sub: "once you pass the threshold", at: 14.6, good: false },
  ]} verdict={["Good if your business is really in the UK", 17.8, "yes"]} />
);

export const F03: React.FC = () => (
  <Country from={0.25} to={15.6} flag={<SGFlag h={90} />} name="Singapore" n="3" tag={["A strong, respected hub in Asia", 1.0]} stats={[
    { label: "Corporate tax", value: "17%", sub: "with exemptions for small profits", at: 3.6 },
    { label: "GST", value: "9%", at: 7.8, good: false },
    { label: "Local director", value: "Needed", sub: "generally a director living in Singapore", at: 9.8, good: false },
  ]} verdict={["Extra cost if you're not there", 12.8, "no"]} />
);

export const F04: React.FC = () => (
  <Country from={0.25} to={23.3} flag={<HKFlag h={90} />} name="Hong Kong" n="4" tag={["Territorial tax", 1.6]} stats={[
    { label: "Offshore profits", value: "0%", sub: "if the offshore conditions are met", at: 3.0 },
    { label: "Otherwise", value: "8.25%", sub: "first HKD 2 million, then 16.5%", at: 9.0 },
    { label: "VAT / sales tax", value: "None", at: 15.8 },
    { label: "Local director", value: "No", sub: "you don't need one", at: 18.2 },
  ]} verdict={["The natural bridge to China and Asia", 20.1, "yes", true]} />
);

/* ======================= F05 WHO SHOULD CHOOSE WHAT ======================= */
const Match: React.FC<{ at: number; who: string; flag: React.ReactNode; name: string; hi?: boolean }> = ({ at, who, flag, name, hi }) => (
  <Pop at={at} x={0} y={0} inline from="left">
    <div style={{ display: "flex", alignItems: "center", gap: 26, width: 1600, padding: "22px 34px", borderRadius: 22, background: hi ? B.white : "rgba(255,255,255,0.07)", border: hi ? "none" : "1.5px solid rgba(255,255,255,0.16)", boxShadow: hi ? "0 20px 60px rgba(211,9,50,0.35)" : "none", fontFamily: F }}>
      <div style={{ flex: 1, fontSize: 36, fontWeight: 550, color: hi ? B.ink : B.white, letterSpacing: "-0.015em" }}>{who}</div>
      <Arrow s={40} c={B.red} />
      {flag}
      <div style={{ width: 280, fontSize: 40, fontWeight: 650, color: hi ? B.red : B.white, letterSpacing: "-0.02em" }}>{name}</div>
    </div>
  </Pop>
);
export const F05: React.FC = () => (
  <SceneH from={0.25} to={20.3}>
    <HeadBlock at={0} eyebrow="SO" words={["Who", "should", "choose", { w: "what?", hl: true }]} size={90} y={110} />
    <div style={{ position: "absolute", left: 160, top: 320, display: "flex", flexDirection: "column", gap: 20 }}>
      <Match at={1.8} who="You move to the Middle East" flag={<AEFlag h={50} />} name="Dubai" />
      <Match at={4.5} who="Your clients and team are in the UK" flag={<UKFlag h={50} />} name="UK" />
      <Match at={8.0} who="A big operation inside Asia, with local staff" flag={<SGFlag h={50} />} name="Singapore" />
      <Match at={12.9} who="You sell internationally, work with China, live anywhere" flag={<HKFlag h={50} />} name="Hong Kong" hi />
    </div>
    <Pop at={15.0} x={1620} y={260} from="scale"><Flag h={60} /></Pop>
  </SceneH>
);

/* ======================= F06 CTA ======================= */
export const F06_END = 13.5;
export const F06: React.FC = () => {
  const { t } = useT();
  return (
    <SceneH from={0.25} to={F06_END} last>
      <AbsoluteFill>
        <Pop at={0.3} x={960} y={230} from="scale"><LogoLockup h={140} /></Pop>
        <div style={{ position: "absolute", top: 350, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
          <KHead at={0.4} size={92} align="center" words={["Not", "sure", "which", "one", { w: "fits", hl: true }, { w: "you?", hl: true }]} />
        </div>
        <div style={{ position: "absolute", top: 540, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 30 }}>
          <Pop at={2.8} x={0} y={0} inline from="bottom">
            <div style={{ display: "inline-flex", alignItems: "center", gap: 16, background: B.red, color: B.white, padding: "26px 40px", borderRadius: 12, fontFamily: F, fontSize: 40, fontWeight: 600, boxShadow: "0 20px 50px rgba(211,9,50,0.5)" }}>WhatsApp +852 6645 5426 <Arrow s={34} /></div>
          </Pop>
          <Pop at={4.0} x={0} y={0} inline from="bottom">
            <div style={{ display: "inline-flex", alignItems: "center", gap: 16, background: B.white, color: B.ink, padding: "26px 40px", borderRadius: 12, fontFamily: F, fontSize: 40, fontWeight: 600 }}>luminoscorp.com <Arrow s={34} c={B.ink} /></div>
          </Pop>
        </div>
        <div style={{ position: "absolute", top: 710, left: 0, right: 0, textAlign: "center", fontFamily: F, fontSize: 30, color: "#AEB9CD", fontWeight: 500, opacity: prog(t, 5.8, 6.3) }}>We'll tell you honestly if Hong Kong is right for you.</div>
      </AbsoluteFill>
    </SceneH>
  );
};
