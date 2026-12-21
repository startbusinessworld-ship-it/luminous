/** YouTube #7 "10 mistakes in your first year with a Hong Kong company", chapters k00..k12 (local time = voice start). */
import React from "react";
import { AbsoluteFill } from "remotion";
import { Arrow, B, Card, Check, Cross, F, HKFlag, hl, KHead, LogoLockup, prog, Small, Tok, useT } from "../v14/brand";
import { Clip, MediaFrame, Pop, SceneH } from "./yt";
import { HeadBlock, I, IconBox, PillMark, RevealRow } from "./parts";
import { Chip, Myth, SampleDoc } from "./chapters2";

type Pill = [string, number, "yes" | "no", boolean?];
const Mistake: React.FC<{ n: number; title: Tok[]; to: number; rows?: [string, number, ("check" | "cross")?][]; right?: React.ReactNode; rightAt?: number; rightY?: number; pills?: Pill[]; rowsY?: number }> = ({ n, title, to, rows = [], right, rightAt = 1.5, rightY = 530, pills = [], rowsY = 380 }) => (
  <SceneH from={0.25} to={to}>
    <HeadBlock at={0.3} eyebrow={`MISTAKE ${n} / 10`} words={title} size={80} y={120} w={1650} />
    <div style={{ position: "absolute", left: 160, top: rowsY, display: "flex", flexDirection: "column", gap: 22 }}>
      {rows.map(([t, a, m]) => <RevealRow key={t} at={a} text={t} mark={m ?? "check"} dark size={40} />)}
    </div>
    {right && <Pop at={rightAt} x={1370} y={rightY} from="right">{right}</Pop>}
    <div style={{ position: "absolute", left: 160, top: 780, display: "flex", gap: 24 }}>
      {pills.map(([t, a, k, g]) => <Pop key={t} at={a} x={0} y={0} inline from="bottom"><PillMark at={a} text={t} kind={k} glow={g} size={34} /></Pop>)}
    </div>
  </SceneH>
);

const BigStat: React.FC<{ v: string; sub: string; w?: number }> = ({ v, sub, w = 560 }) => (
  <Card style={{ width: w, padding: "40px 44px", display: "flex", flexDirection: "column", gap: 12 }}>
    <div style={{ fontSize: 130, fontWeight: 600, letterSpacing: "-0.05em", lineHeight: 1, ...hl, alignSelf: "flex-start", paddingRight: 10 }}>{v}</div>
    <div style={{ fontSize: 30, fontWeight: 550, color: B.muted, lineHeight: 1.3 }}>{sub}</div>
  </Card>
);
const Msg: React.FC<{ icon: React.ReactNode; from: string; title: string; body: string; w?: number; children?: React.ReactNode }> = ({ icon, from, title, body, w = 620, children }) => (
  <Card style={{ width: w, padding: "30px 34px", display: "flex", flexDirection: "column", gap: 14 }}>
    <div style={{ display: "flex", alignItems: "center", gap: 16 }}><IconBox s={64}>{icon}</IconBox><div style={{ fontSize: 22, fontWeight: 650, letterSpacing: "0.1em", color: B.muted }}>{from}</div></div>
    <div style={{ fontSize: 34, fontWeight: 650, letterSpacing: "-0.02em", lineHeight: 1.15 }}>{title}</div>
    <div style={{ fontSize: 25, fontWeight: 500, color: B.muted, lineHeight: 1.35 }}>{body}</div>
    {children}
  </Card>
);
const Acct: React.FC<{ title: string; sub: string; at: number; bad?: boolean }> = ({ title, sub, at, bad }) => (
  <Pop at={at} x={0} y={0} inline>
    <Card dark={bad} style={{ width: 560, padding: "24px 30px", display: "flex", alignItems: "center", gap: 20 }}>
      <IconBox s={70} bg={bad ? "rgba(255,255,255,0.08)" : "#FFF1F4"}>{I.bank}</IconBox>
      <div style={{ flex: 1 }}><div style={{ fontSize: 32, fontWeight: 600 }}>{title}</div><div style={{ fontSize: 23, fontWeight: 500, color: bad ? "#AEB9CD" : B.muted }}>{sub}</div></div>
      {bad ? <Cross s={40} /> : <Check s={44} />}
    </Card>
  </Pop>
);

/* ======================= K00 INTRO ======================= */
export const K00: React.FC = () => (
  <>
    <SceneH from={0} to={7.5} first>
      <HeadBlock at={-1} words={["Your", "Hong Kong", "company", "is", { w: "open.", hl: true }]} size={96} y={150} />
      <Pop at={-0.6} x={160} y={300} center={false} from="left"><div style={{ display: "flex", alignItems: "center", gap: 18 }}><HKFlag h={56} /><Small color="#AEB9CD" style={{ fontSize: 30 }}>Congratulations.</Small></div></Pop>
      <Pop at={0.8} x={1450} y={560} from="right"><SampleDoc title="Certificate of Incorporation" rot={4} /></Pop>
      <Pop at={4.2} x={160} y={480} center={false} from="bottom"><Chip size={40}>{I.calendar} Year one = where most mistakes happen</Chip></Pop>
      <Pop at={7.0} x={160} y={600} center={false} from="bottom"><Chip dark size={34}>Small ones… that become expensive later</Chip></Pop>
    </SceneH>
    <SceneH from={7.5} to={13.6}>
      <AbsoluteFill style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 40, paddingBottom: 150 }}>
        <KHead at={7.7} size={92} align="center" words={["The", { w: "10 mistakes", hl: true }, "we", "see", "the", "most"]} />
        <div style={{ display: "flex", gap: 16 }}>
          {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => (
            <Pop key={n} at={10.4 + n * 0.12} x={0} y={0} inline from="scale">
              <div style={{ width: 128, height: 128, borderRadius: 26, background: B.white, display: "grid", placeItems: "center", fontFamily: F, fontSize: 56, fontWeight: 600, letterSpacing: "-0.04em", boxShadow: "0 20px 50px rgba(0,0,0,0.4)" }}><span style={{ ...hl, paddingRight: 4 }}>{n}</span></div>
            </Pop>
          ))}
        </div>
        <Pop at={12.4} x={0} y={0} inline><Chip dark size={32}>…and how to avoid them</Chip></Pop>
      </AbsoluteFill>
    </SceneH>
  </>
);

export const K01: React.FC = () => (
  <Mistake n={1} to={17.4} title={["Mixing", "personal", "and", { w: "business", hl: true }, { w: "money", hl: true }]}
    rows={[["Company account = business only", 6.3]]}
    right={<div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      <Acct at={3.6} title="Company account" sub="client payments, suppliers" />
      <Acct at={8.5} title="Rent from the company" sub="personal expense" bad />
      <Acct at={10.2} title="Clients → personal account" sub="business income" bad />
    </div>} rightAt={3.6} rightY={590}
    pills={[["Messy accounts", 12.9, "no"], ["Offshore claim harder", 14.5, "no"]]} />
);

export const K02: React.FC = () => (
  <Mistake n={2} to={14.3} title={["Not", "keeping", "your", { w: "documents", hl: true }]}
    rows={[["Invoices", 3.2], ["Contracts", 4.0], ["Bank statements", 4.7], ["Shipping documents", 5.6]]}
    right={<BigStat v="7 years" sub="minimum time to keep business records in Hong Kong" />} rightAt={9.7}
    pills={[["Save everything, in one place, from day one", 11.4, "yes", true]]} />
);

export const K03: React.FC = () => (
  <Mistake n={3} to={16.8} title={["Forgetting", "the", { w: "annual return", hl: true }]}
    rows={[["Filed with the Companies Registry", 8.2], ["No extension possible", 11.5, "cross"]]}
    right={<BigStat v="42 days" sub="after your company's anniversary, every year" />} rightAt={4.2}
    pills={[["Late = higher fees + possible fines", 13.2, "no"]]} />
);

export const K04: React.FC = () => (
  <Mistake n={4} to={12.9} title={["Letting", "your", { w: "business registration", hl: true }, "expire"]}
    rows={[["Renew every 1 year", 7.4], ["…or every 3 years", 8.6]]}
    right={<Msg icon={I.doc} from="INLAND REVENUE DEPARTMENT" title="Business Registration Certificate" body="Valid until the expiry date shown on it. SAMPLE" />} rightAt={4.2}
    pills={[["No renewal = no valid registration", 10.2, "no"]]} />
);

export const K05: React.FC = () => (
  <SceneH from={0.25} to={15.8}>
    <HeadBlock at={0.3} eyebrow="MISTAKE 5 / 10" words={["Thinking", "no", "tax", "means", { w: "no accounts", hl: true }]} size={80} y={120} />
    <Pop at={1.4} x={160} y={330} center={false} from="left"><Myth at={1.4} strikeAt={4.0} n="" text="0% tax = no accounts" /></Pop>
    <div style={{ position: "absolute", left: 160, top: 500, display: "flex", flexDirection: "column", gap: 22 }}>
      <RevealRow at={7.8} text="Proper accounts" dark size={40} />
      <RevealRow at={9.4} text="Audited every year" dark size={40} />
      <RevealRow at={11.0} text="By a Hong Kong auditor" dark size={40} />
    </div>
    <Pop at={13.0} x={1400} y={600} from="right"><PillMark at={13.0} text="The audit supports your tax return" glow size={34} /></Pop>
  </SceneH>
);

export const K06: React.FC = () => (
  <Mistake n={6} to={15.9} title={["Ignoring", "your", "first", { w: "profits tax return", hl: true }]}
    rows={[["Usually ~18 months after you start", 6.6], ["With a deadline", 8.6]]}
    right={<Msg icon={I.note} from="INLAND REVENUE DEPARTMENT" title="Profits Tax Return" body="Please complete and return by the date shown. SAMPLE" />} rightAt={4.5}
    pills={[["No answer = the tax office estimates your tax", 9.9, "no"]]} />
);

export const K07: React.FC = () => (
  <Mistake n={7} to={17.7} title={["Claiming", "offshore", { w: "without proof", hl: true }]}
    rows={[["Where your clients are", 10.2], ["Where contracts are negotiated and signed", 11.5], ["Where the work is done", 14.2]]}
    right={<BigStat v="0%" sub="possible only if your profits come from outside Hong Kong" w={520} />} rightAt={3.4}
    pills={[["Keep that proof all year long", 15.7, "yes", true]]} />
);

export const K08: React.FC = () => (
  <Mistake n={8} to={16.2} title={["Not", "answering", "your", { w: "bank", hl: true }]}
    rows={[["What do you sell?", 6.2], ["Who are your clients?", 7.1], ["Can you send some invoices?", 8.8]]}
    right={<Msg icon={I.bank} from="YOUR BANK" title="Periodic account review" body="Please answer our questions about your business activity. SAMPLE" />} rightAt={2.9}
    pills={[["Answer quickly and clearly", 10.4, "yes", true], ["Ignore = frozen account", 12.4, "no"]]} />
);

export const K09: React.FC = () => (
  <SceneH from={0.25} to={14.0}>
    <HeadBlock at={0.3} eyebrow="MISTAKE 9 / 10" words={["Changing", "things", { w: "without telling anyone", hl: true }]} size={80} y={120} />
    <div style={{ position: "absolute", left: 160, top: 360, display: "flex", gap: 22 }}>
      <Pop at={4.1} x={0} y={0} inline><Chip size={38}>{I.person} New director</Chip></Pop>
      <Pop at={5.2} x={0} y={0} inline><Chip size={38}>{I.pie} New shareholder</Chip></Pop>
      <Pop at={6.3} x={0} y={0} inline><Chip size={38}>{I.home} New address</Chip></Pop>
    </div>
    <Pop at={7.7} x={160} y={520} center={false} from="bottom">
      <Card style={{ width: 1100, padding: "32px 40px", display: "flex", alignItems: "center", gap: 30 }}>
        <IconBox>{I.clock}</IconBox>
        <div style={{ flex: 1 }}><div style={{ fontSize: 40, fontWeight: 600, letterSpacing: "-0.02em" }}>Report it to the Companies Registry</div><div style={{ fontSize: 28, fontWeight: 500, color: B.muted, marginTop: 6 }}>within a short deadline</div></div>
        <Pop at={12.5} x={0} y={0} inline from="scale"><div style={{ fontSize: 70, fontWeight: 600, letterSpacing: "-0.04em", ...hl, paddingRight: 6, whiteSpace: "nowrap" }}>often 15 days</div></Pop>
      </Card>
    </Pop>
  </SceneH>
);

export const K10: React.FC = () => (
  <SceneH from={0.25} to={11.1}>
    <HeadBlock at={0.3} eyebrow="MISTAKE 10 / 10" words={["Doing", "it", { w: "all alone", hl: true }]} size={92} y={120} />
    <div style={{ position: "absolute", left: 160, top: 340, display: "flex", gap: 18, flexWrap: "wrap", width: 1600 }}>
      {([["Deadlines", 2.6], ["Forms", 3.4], ["Audit", 4.1], ["Tax", 4.6], ["Bank questions", 5.0]] as [string, number][]).map(([s, a]) => <Pop key={s} at={a} x={0} y={0} inline><Chip dark size={36}>{s}</Chip></Pop>)}
    </div>
    <div style={{ position: "absolute", left: 160, top: 520 }}>
      <KHead at={6.2} size={72} words={["One", "missed", "date", "can", "cost", { w: "more", hl: true }, "than", "getting", "help."]} />
    </div>
  </SceneH>
);

export const K11: React.FC = () => (
  <SceneH from={0.25} to={14.5}>
    <HeadBlock at={0.3} eyebrow="WITH LUMINOS" words={["You're", { w: "not alone.", hl: true }]} size={92} y={120} />
    <div style={{ position: "absolute", left: 160, top: 340, display: "flex", flexDirection: "column", gap: 24 }}>
      <RevealRow at={2.3} text="We renew your company every year" dark size={42} />
      <RevealRow at={4.3} text="Company secretary + registered address in place" dark size={42} />
      <RevealRow at={7.8} text="A reminder before every deadline" dark size={42} />
    </div>
    <Pop at={10.5} x={160} y={740} center={false}><PillMark at={10.5} text="No surprises, no fines" glow size={38} /></Pop>
    <Pop at={1.0} x={1530} y={520} from="right">
      <MediaFrame w={460} h={600} label="Luminos team">
        <Clip src="yt/staff_docs.mp4" start={0} at={1.0} zoom={[1.02, 1.08]} dur={13} />
      </MediaFrame>
    </Pop>
  </SceneH>
);

export const K12_END = 9.5;
export const K12: React.FC = () => {
  const { t } = useT();
  return (
    <SceneH from={0.25} to={K12_END} last>
      <AbsoluteFill>
        <Pop at={0.3} x={960} y={230} from="scale"><LogoLockup h={140} /></Pop>
        <div style={{ position: "absolute", top: 350, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
          <KHead at={0.3} size={88} align="center" words={["A", "first", "year", { w: "without mistakes?", hl: true }]} />
        </div>
        <div style={{ position: "absolute", top: 560, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 30 }}>
          <Pop at={2.3} x={0} y={0} inline from="bottom">
            <div style={{ display: "inline-flex", alignItems: "center", gap: 16, background: B.red, color: B.white, padding: "26px 40px", borderRadius: 12, fontFamily: F, fontSize: 40, fontWeight: 600, boxShadow: "0 20px 50px rgba(211,9,50,0.5)" }}>WhatsApp +852 6645 5426 <Arrow s={34} /></div>
          </Pop>
          <Pop at={4.2} x={0} y={0} inline from="bottom">
            <div style={{ display: "inline-flex", alignItems: "center", gap: 16, background: B.white, color: B.ink, padding: "26px 40px", borderRadius: 12, fontFamily: F, fontSize: 40, fontWeight: 600 }}>luminoscorp.com <Arrow s={34} c={B.ink} /></div>
          </Pop>
        </div>
        <div style={{ position: "absolute", top: 730, left: 0, right: 0, textAlign: "center", fontFamily: F, fontSize: 30, color: "#AEB9CD", fontWeight: 500, opacity: prog(t, 6.6, 7.1) }}>We'll walk you through your next deadlines.</div>
      </AbsoluteFill>
    </SceneH>
  );
};
