/** YouTube #3 "HK business account as a non-resident" chapters e00..e06 (local time = voice start). */
import React from "react";
import { AbsoluteFill } from "remotion";
import { Arrow, B, Card, Check, Cross, F, Flag, HKFlag, hl, KHead, LogoLockup, prog, Small, useT } from "../v14/brand";
import { Clip, MediaFrame, Photo, Pop, SceneH } from "./yt";
import { HeadBlock, I, IconBox, PillMark, RevealRow } from "./parts";
import { Chip, InfoCard, Myth, SampleDoc } from "./chapters2";

const Bubble: React.FC<{ text: string; me?: boolean }> = ({ text, me }) => (
  <div style={{ alignSelf: me ? "flex-end" : "flex-start", maxWidth: 820, padding: "20px 30px", borderRadius: 26, borderBottomLeftRadius: me ? 26 : 8, borderBottomRightRadius: me ? 8 : 26, background: me ? B.red : B.white, color: me ? B.white : B.ink, fontFamily: F, fontSize: 36, fontWeight: 550, letterSpacing: "-0.015em", boxShadow: "0 20px 50px rgba(0,0,0,0.35)" }}>{text}</div>
);

const CertCard: React.FC = () => (
  <Card style={{ width: 560, padding: "38px 42px", display: "flex", flexDirection: "column", gap: 16, position: "relative" }}>
    <div style={{ display: "flex", alignItems: "center", gap: 16 }}><HKFlag h={44} /><div style={{ fontSize: 22, fontWeight: 650, letterSpacing: "0.12em", color: B.muted }}>CERTIFICATE OF INCORPORATION</div></div>
    <div style={{ fontSize: 46, fontWeight: 600, letterSpacing: "-0.03em" }}>Your Company Limited</div>
    {[0.9, 0.75, 0.6].map((w, i) => <div key={i} style={{ height: 10, width: `${w * 100}%`, borderRadius: 5, background: "#E2E8F2" }} />)}
    <div style={{ display: "flex", alignItems: "center", gap: 10, fontSize: 26, fontWeight: 650, color: B.red }}><Check s={30} /> Company created</div>
    <div style={{ position: "absolute", right: 22, top: 22, fontSize: 16, fontWeight: 700, letterSpacing: "0.14em", color: B.red, border: `2px solid ${B.red}`, borderRadius: 6, padding: "2px 8px" }}>SAMPLE</div>
  </Card>
);

/* ======================= E00 INTRO ======================= */
export const E00: React.FC = () => (
  <>
    <SceneH from={0} to={8.0} first>
      <HeadBlock at={-1} eyebrow="HONG KONG BUSINESS ACCOUNT" words={["Without", "living", "in", { w: "Hong Kong?", hl: true }]} size={110} y={170} />
      <Pop at={1.0} x={480} y={640} from="left"><CertCard /></Pop>
      <Pop at={3.3} x={1060} y={640} from="scale"><div style={{ fontFamily: F, fontSize: 160, fontWeight: 600, color: B.red }}>?</div></Pop>
      <Pop at={4.2} x={1460} y={640} from="right"><InfoCard icon={I.bank} title="Business account" sub="Get paid, pay suppliers, in several currencies." w={500} /></Pop>
    </SceneH>
    <SceneH from={8.0} to={11.9}>
      <AbsoluteFill style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 60, paddingBottom: 140 }}>
        <Pop at={8.2} x={0} y={0} inline from="scale"><PillMark at={8.2} text="Yes, it's possible" glow size={60} /></Pop>
        <Pop at={9.5} x={0} y={0} inline from="right"><Chip dark size={40}>But the bank wants to <b style={{ color: B.pink, marginLeft: 10 }}>understand you</b></Chip></Pop>
      </AbsoluteFill>
    </SceneH>
    <SceneH from={11.9} to={20.2}>
      <HeadBlock at={11.95} eyebrow="IN THIS VIDEO" words={["Everything", "you", { w: "need", hl: true }]} size={96} y={150} />
      <div style={{ position: "absolute", left: 160, top: 400, display: "flex", flexDirection: "column", gap: 22 }}>
        <RevealRow at={12.9} text="Your options" mark="num" n={1} dark size={44} />
        <RevealRow at={13.8} text="What the bank will ask" mark="num" n={2} dark size={44} />
        <RevealRow at={15.2} text="The documents to prepare" mark="num" n={3} dark size={44} />
        <RevealRow at={16.8} text="The mistakes that get files rejected" mark="num" n={4} dark size={44} />
      </div>
    </SceneH>
  </>
);

/* ======================= E01 TWO KINDS OF ACCOUNTS ======================= */
const OptCol: React.FC<{ title: string; icon: React.ReactNode; pros: [string, number][]; cons: [string, number][]; media?: React.ReactNode }> = ({ title, icon, pros, cons, media }) => {
  const { t } = useT();
  return (
    <Card style={{ width: 760, minHeight: 440, padding: "36px 42px", display: "flex", flexDirection: "column", gap: 18 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 22 }}>{media ?? <IconBox>{icon}</IconBox>}<div style={{ fontSize: 46, fontWeight: 600, letterSpacing: "-0.03em" }}>{title}</div></div>
      {pros.map(([p, a]) => <div key={p} style={{ display: "flex", alignItems: "center", gap: 14, fontSize: 32, fontWeight: 550, opacity: prog(t, a, a + 0.3) }}><Check s={32} />{p}</div>)}
      {cons.map(([p, a]) => <div key={p} style={{ display: "flex", alignItems: "center", gap: 14, fontSize: 32, fontWeight: 550, color: B.muted, opacity: prog(t, a, a + 0.3) }}><Cross s={28} c={B.muted} />{p}</div>)}
    </Card>
  );
};
export const E01: React.FC = () => (
  <>
    <SceneH from={0.25} to={20.3}>
      <HeadBlock at={0} eyebrow="CHAPTER 1" words={["Two", "main", { w: "options.", hl: true }]} size={96} y={130} />
      <div style={{ position: "absolute", left: 160, top: 330, display: "flex", gap: 40 }}>
        <Pop at={1.8} x={0} y={0} inline from="left">
          <OptCol title="Traditional bank" icon={I.bank} media={<div style={{ width: 92, height: 92, borderRadius: 26, overflow: "hidden" }}><Photo src="yt/hsbc.jpg" at={1.8} dur={8} /></div>} pros={[["Strong names", 4.5], ["Full services", 5.4]]} cons={[["Stricter checks", 6.6], ["Sometimes in person", 8.3]]} />
        </Pop>
        <Pop at={10.6} x={0} y={0} inline from="right">
          <OptCol title="Digital account" icon={I.laptop} pros={[["Opened online", 15.3], ["Several currencies", 16.5], ["Often faster for non-residents", 18.1]]} cons={[]} />
        </Pop>
      </div>
    </SceneH>
    <SceneH from={20.3} to={24.9}>
      <AbsoluteFill style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 30, paddingBottom: 140 }}>
        <Pop at={20.4} x={0} y={0} inline from="left"><Chip size={40}>{I.laptop} Start with a digital account</Chip></Pop>
        <Pop at={22.8} x={0} y={0} inline><Arrow s={56} c={B.red} /></Pop>
        <Pop at={22.9} x={0} y={0} inline from="right"><Chip size={40}>{I.bank} Add a bank later</Chip></Pop>
      </AbsoluteFill>
    </SceneH>
  </>
);

/* ======================= E02 WHAT THE BANK WANTS ======================= */
export const E02: React.FC = () => (
  <>
    <SceneH from={0.25} to={14.7}>
      <HeadBlock at={0} eyebrow="CHAPTER 2" words={["The", "bank's", { w: "questions.", hl: true }]} size={90} y={130} />
      <div style={{ position: "absolute", left: 160, top: 320, width: 1600, display: "flex", flexDirection: "column", gap: 18 }}>
        {[["Who are you?", 3.6], ["What does your company really do?", 4.6], ["Who are your clients and suppliers?", 6.6], ["Where does the money come from, and go?", 9.5], ["How much will move each month?", 12.6]].map(([q, a]) => (
          <Pop key={q as string} at={a as number} x={0} y={0} inline from="left"><Bubble text={q as string} /></Pop>
        ))}
      </div>
      <Pop at={8.5} x={1560} y={560} from="scale"><div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}><Flag h={80} /><Small color="#AEB9CD">E.G. SUPPLIERS IN CHINA</Small></div></Pop>
    </SceneH>
    <SceneH from={14.7} to={19.6}>
      <AbsoluteFill style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 36, paddingBottom: 140 }}>
        <KHead at={14.8} size={100} align="center" words={["It's", "not", "personal."]} />
        <Pop at={16.0} x={0} y={0} inline from="bottom"><PillMark at={16.0} text="It's the law: every bank must know its clients" glow size={40} /></Pop>
      </AbsoluteFill>
    </SceneH>
  </>
);

/* ======================= E03 DOCUMENTS ======================= */
export const E03: React.FC = () => (
  <>
    <SceneH from={0.25} to={14.8}>
      <HeadBlock at={0} eyebrow="CHAPTER 3" words={["Prepare", "a", { w: "clean", hl: true }, { w: "file.", hl: true }]} size={96} y={130} />
      <div style={{ position: "absolute", left: 160, top: 330, display: "flex", gap: 34 }}>
        <Pop at={2.2} x={0} y={0} inline><InfoCard icon={I.doc} title="Company documents" sub="Certificate of incorporation, business registration, articles" w={500} /></Pop>
        <Pop at={7.8} x={0} y={0} inline><InfoCard icon={I.passport} title="You" sub="Passport and a recent proof of address" w={500} /></Pop>
        <Pop at={10.6} x={0} y={0} inline><InfoCard icon={I.globe} title="Your business" sub="A short description, your website or online store" w={500} /></Pop>
      </div>
    </SceneH>
    <SceneH from={14.8} to={22.7}>
      <HeadBlock at={14.85} words={["Proof", "of", "real", { w: "activity.", hl: true }]} size={90} y={130} />
      <div style={{ position: "absolute", left: 160, top: 330, display: "flex", gap: 30 }}>
        {[["Contract", 17.0, -3], ["Invoice", 17.8, 2], ["Supplier order", 18.6, -2]].map(([s, a, r]) => (
          <Pop key={s as string} at={a as number} x={0} y={0} inline><SampleDoc title={s as string} rot={r as number} /></Pop>
        ))}
      </div>
      <Pop at={15.3} x={1500} y={560} from="right">
        <MediaFrame w={420} h={640} label="Every file checked"><Clip src="yt/staff_docs.mp4" start={0} at={15.3} dur={8} zoom={[1.0, 1.06]} /></MediaFrame>
      </Pop>
      <Pop at={20.0} x={160} y={760} center={false} from="bottom"><PillMark at={20.0} text="Clearer file, faster answer" glow size={38} /></Pop>
    </SceneH>
  </>
);

/* ======================= E04 MISTAKES ======================= */
export const E04: React.FC = () => (
  <>
    <SceneH from={0.25} to={17.9}>
      <HeadBlock at={0} eyebrow="CHAPTER 4" words={["The", { w: "mistakes.", hl: true }]} size={90} y={120} />
      <div style={{ position: "absolute", left: 160, top: 300, display: "flex", flexDirection: "column", gap: 22 }}>
        <Pop at={1.9} x={0} y={0} inline from="left"><Myth at={1.9} strikeAt={5.9} n="1" text="Vague activity: “trading”, “consulting”" /></Pop>
        <Pop at={6.9} x={0} y={0} inline from="left"><Myth at={6.9} strikeAt={9.3} n="2" text="A plan that doesn't match your transactions" /></Pop>
        <Pop at={10.0} x={0} y={0} inline from="left"><Myth at={10.0} strikeAt={12.9} n="3" text="No website, no contracts, nothing to show" /></Pop>
        <Pop at={13.5} x={0} y={0} inline from="left"><Myth at={13.5} strikeAt={17.3} n="4" text="Hiding a country, a partner, a source of funds" /></Pop>
      </div>
    </SceneH>
    <SceneH from={17.9} to={22.6}>
      <AbsoluteFill style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 30, paddingBottom: 140 }}>
        <KHead at={18.0} size={84} align="center" words={["Banks", "don't", "reject", "you", "for", "being", "foreign."]} />
        <KHead at={20.2} size={84} align="center" words={["They", "reject", { w: "files", hl: true }, "they", { w: "don't", hl: true }, { w: "understand.", hl: true }]} />
      </AbsoluteFill>
    </SceneH>
  </>
);

/* ======================= E05 HOW LUMINOS HELPS ======================= */
export const E05: React.FC = () => (
  <>
    <SceneH from={0.25} to={11.3}>
      <Pop at={0.3} x={420} y={520} from="left">
        <MediaFrame w={440} h={760} label="The Luminos team"><Clip src="yt/staff_box.mp4" start={2} at={0.3} dur={11} zoom={[1.0, 1.08]} /></MediaFrame>
      </Pop>
      <div style={{ position: "absolute", left: 780, top: 170 }}><KHead at={0.3} size={84} words={["That's", "where", "we", { w: "come", hl: true }, { w: "in.", hl: true }]} /></div>
      <div style={{ position: "absolute", left: 780, top: 340, display: "flex", flexDirection: "column", gap: 24 }}>
        <RevealRow at={3.4} text="Company documents in the right format" dark size={40} />
        <RevealRow at={6.3} text="Your activity, described clearly" dark size={40} />
        <RevealRow at={8.5} text="The account that fits your profile" dark size={40} />
      </div>
    </SceneH>
    <SceneH from={11.3} to={18.7}>
      <HeadBlock at={11.35} words={["Once", "it's", { w: "open:", hl: true }]} size={96} y={150} />
      <div style={{ position: "absolute", left: 160, top: 400, display: "flex", gap: 26 }}>
        {[["$", "USD", 13.7], ["€", "EUR", 14.2], ["HK$", "HKD", 15.0], ["¥", "CNY", 16.2]].map(([sym, c, a]) => (
          <Pop key={c as string} at={a as number} x={0} y={0} inline>
            <Card style={{ width: 300, padding: "30px 32px", display: "flex", flexDirection: "column", gap: 10 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}><div style={{ fontSize: 56, fontWeight: 600, ...hl }}>{sym}</div>{c === "CNY" && <Flag h={40} />}{c === "HKD" && <HKFlag h={40} />}</div>
              <div style={{ fontSize: 40, fontWeight: 650 }}>{c}</div>
            </Card>
          </Pop>
        ))}
      </div>
      <Pop at={16.8} x={160} y={700} center={false} from="bottom"><PillMark at={16.8} text="Get paid and pay your suppliers easily" glow size={38} /></Pop>
    </SceneH>
  </>
);

/* ======================= E06 RECAP + CTA ======================= */
export const E06_END = 19.0;
export const E06: React.FC = () => {
  const { t } = useT();
  return (
    <>
      <SceneH from={0.25} to={9.9}>
        <HeadBlock at={0} eyebrow="RECAP" words={["Yes,", "you", { w: "can.", hl: true }]} size={100} y={130} />
        <div style={{ position: "absolute", left: 160, top: 380, display: "flex", flexDirection: "column", gap: 24 }}>
          <RevealRow at={4.8} text="Pick the right type of account" dark size={46} />
          <RevealRow at={6.5} text="Explain your business clearly" dark size={46} />
          <RevealRow at={8.1} text="Prepare a clean file" dark size={46} />
        </div>
      </SceneH>
      <SceneH from={9.9} to={E06_END} last>
        <AbsoluteFill>
          <Pop at={10.0} x={960} y={230} from="scale"><LogoLockup h={140} /></Pop>
          <div style={{ position: "absolute", top: 350, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
            <KHead at={10.1} size={92} align="center" words={["Let's", "look", "at", "your", { w: "project.", hl: true }]} />
          </div>
          <div style={{ position: "absolute", top: 540, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 30 }}>
            <Pop at={11.7} x={0} y={0} inline from="bottom">
              <div style={{ display: "inline-flex", alignItems: "center", gap: 16, background: B.red, color: B.white, padding: "26px 40px", borderRadius: 12, fontFamily: F, fontSize: 40, fontWeight: 600, boxShadow: "0 20px 50px rgba(211,9,50,0.5)" }}>WhatsApp +852 6645 5426 <Arrow s={34} /></div>
            </Pop>
            <Pop at={13.3} x={0} y={0} inline from="bottom">
              <div style={{ display: "inline-flex", alignItems: "center", gap: 16, background: B.white, color: B.ink, padding: "26px 40px", borderRadius: 12, fontFamily: F, fontSize: 40, fontWeight: 600 }}>luminoscorp.com <Arrow s={34} c={B.ink} /></div>
            </Pop>
          </div>
          <div style={{ position: "absolute", top: 710, left: 0, right: 0, textAlign: "center", fontFamily: F, fontSize: 30, color: "#AEB9CD", fontWeight: 500, opacity: prog(t, 14.5, 15) }}>We set up your company and guide you to the right account.</div>
        </AbsoluteFill>
      </SceneH>
    </>
  );
};
