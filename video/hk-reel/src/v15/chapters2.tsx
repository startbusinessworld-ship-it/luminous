/** YouTube #2 "0% tax in Hong Kong: true or false?" chapters d00..d08 (local time = voice start). */
import React from "react";
import { AbsoluteFill } from "remotion";
import { Arrow, B, Card, Check, Cross, F, Flag, HKFlag, hl, KHead, LogoLockup, prog, Small, useSpr, useT } from "../v14/brand";
import { Clip, MediaFrame, Photo, Pop, SceneH } from "./yt";
import { EUFlagS, HeadBlock, I, IconBox, Link, Node, PillMark, RevealRow } from "./parts";

/* ---------- local parts ---------- */
export const Stamp: React.FC<{ at: number; kind: "true" | "false"; size?: number; light?: boolean }> = ({ at, kind, size = 90, light }) => {
  const { t } = useT();
  const s = useSpr(at, { damping: 11, stiffness: 220 });
  if (t < at - 0.05) return null;
  const c = kind === "true" ? "#22C55E" : B.red;
  return (
    <div style={{ alignSelf: "flex-start", display: "inline-flex", alignItems: "center", gap: size * 0.2, padding: `${size * 0.12}px ${size * 0.35}px`, border: `${size * 0.07}px solid ${c}`, borderRadius: size * 0.18, color: c, fontFamily: F, fontSize: size, fontWeight: 750, letterSpacing: "0.04em", transform: `rotate(-6deg) scale(${1.8 - 0.8 * s})`, opacity: Math.min(1, s * 2), background: light ? "transparent" : "rgba(12,20,37,0.55)", boxShadow: light ? "none" : `0 0 40px ${c}55` }}>
      {kind === "true" ? <Check s={size * 0.8} c={c} /> : <Cross s={size * 0.75} c={c} />}
      {kind === "true" ? "TRUE" : "FALSE"}
    </div>
  );
};

export const Myth: React.FC<{ at: number; strikeAt: number; text: string; n: string }> = ({ at, strikeAt, text, n }) => {
  const { t } = useT();
  const st = prog(t, strikeAt, strikeAt + 0.35);
  return (
    <Card dark style={{ padding: "30px 44px", display: "flex", alignItems: "center", gap: 28, position: "relative" }}>
      <div style={{ fontSize: 26, fontWeight: 650, letterSpacing: "0.14em", color: B.pink }}>MYTH {n}</div>
      <div style={{ fontSize: 54, fontWeight: 600, letterSpacing: "-0.03em", color: B.white, whiteSpace: "nowrap" }}>{text}</div>
      <div style={{ position: "absolute", left: 30, right: 30, top: "50%", height: 6, background: B.red, borderRadius: 3, transformOrigin: "left", transform: `scaleX(${st}) rotate(-1.5deg)`, boxShadow: "0 0 16px rgba(211,9,50,0.8)" }} />
    </Card>
  );
};

export const Chip: React.FC<{ children: React.ReactNode; dark?: boolean; size?: number }> = ({ children, dark, size = 32 }) => (
  <div style={{ display: "inline-flex", alignItems: "center", gap: 14, padding: `${size * 0.45}px ${size * 0.85}px`, borderRadius: 999, background: dark ? "rgba(255,255,255,0.08)" : B.white, border: dark ? "1.5px solid rgba(255,255,255,0.2)" : "none", color: dark ? B.white : B.ink, fontFamily: F, fontSize: size, fontWeight: 600, whiteSpace: "nowrap", boxShadow: dark ? "none" : "0 20px 50px rgba(0,0,0,0.35)" }}>{children}</div>
);

export const InfoCard: React.FC<{ icon: React.ReactNode; title: React.ReactNode; sub?: string; w?: number }> = ({ icon, title, sub, w = 440 }) => (
  <Card style={{ width: w, padding: "36px 38px", display: "flex", flexDirection: "column", gap: 18 }}>
    <IconBox>{icon}</IconBox>
    <div style={{ fontSize: 44, fontWeight: 600, letterSpacing: "-0.03em", lineHeight: 1.05 }}>{title}</div>
    {sub && <div style={{ fontSize: 26, fontWeight: 500, color: B.muted, lineHeight: 1.3 }}>{sub}</div>}
  </Card>
);

export const AEFlag: React.FC<{ h?: number }> = ({ h = 60 }) => (
  <svg height={h} viewBox="0 0 30 20" style={{ display: "block", borderRadius: h * 0.1 }}>
    <rect width={30} height={20} fill="#fff" /><rect width={30} height={6.67} fill="#00732F" /><rect y={13.33} width={30} height={6.67} fill="#000" /><rect width={8} height={20} fill="#FF0000" />
  </svg>
);

const Avatar: React.FC<{ l: string }> = ({ l }) => (
  <div style={{ width: 110, height: 110, borderRadius: 55, background: `linear-gradient(135deg, ${B.red}, ${B.pink})`, display: "grid", placeItems: "center", fontFamily: F, fontSize: 56, fontWeight: 650, color: B.white }}>{l}</div>
);

const Persona: React.FC<{ name: string; l: string; line: string }> = ({ name, l, line }) => (
  <Card dark style={{ width: 520, padding: "38px 40px", display: "flex", flexDirection: "column", gap: 18 }}>
    <Avatar l={l} />
    <div style={{ fontSize: 56, fontWeight: 600, letterSpacing: "-0.03em" }}>{name}</div>
    <div style={{ fontSize: 30, fontWeight: 500, color: "#AEB9CD", lineHeight: 1.3 }}>{line}</div>
  </Card>
);

const Big0: React.FC<{ at: number; size?: number }> = ({ at, size = 300 }) => {
  const { t } = useT();
  const p = prog(t, at, at + 0.5);
  return <div style={{ fontFamily: F, fontSize: size, fontWeight: 600, letterSpacing: "-0.06em", lineHeight: 0.9, ...hl, paddingRight: size * 0.12, opacity: p, transform: `scale(${0.85 + 0.15 * p})` }}>0%</div>;
};

/* ======================= D00 INTRO ======================= */
export const D00: React.FC = () => (
  <>
    <SceneH from={0} to={6.9} first>
      <AbsoluteFill style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", paddingBottom: 140 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 50 }}>
          <Big0 at={-1} size={320} />
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <div style={{ fontFamily: F, fontSize: 92, fontWeight: 550, letterSpacing: "-0.045em", color: B.white, lineHeight: 1 }}>tax in</div>
            <div style={{ display: "flex", alignItems: "center", gap: 24 }}><div style={{ fontFamily: F, fontSize: 92, fontWeight: 550, letterSpacing: "-0.045em", color: B.white, lineHeight: 1 }}>Hong Kong</div><HKFlag h={70} /></div>
          </div>
          <div style={{ fontFamily: F, fontSize: 260, fontWeight: 600, color: B.red, lineHeight: 0.9 }}>?</div>
        </div>
        <div style={{ display: "flex", gap: 22, marginTop: 60 }}>
          {[["In reels", 4.3], ["In ads", 5.3], ["In group chats", 6.0]].map(([s, a]) => (
            <Pop key={s as string} at={a as number} x={0} y={0} inline><Chip dark>{s}</Chip></Pop>
          ))}
        </div>
      </AbsoluteFill>
    </SceneH>
    <SceneH from={6.9} to={13.6}>
      <HeadBlock at={6.95} words={["A", { w: "dream", hl: true }, "or", "a", { w: "scam?", hl: true }]} size={110} y={200} />
      <div style={{ position: "absolute", left: 160, top: 470, display: "flex", gap: 40 }}>
        <Pop at={7.9} x={0} y={0} inline><InfoCard icon={I.globe} title="“It's a dream.”" sub="Some say it's perfect." w={560} /></Pop>
        <Pop at={9.6} x={0} y={0} inline><InfoCard icon={I.shield} title="“It's a scam.”" sub="Others say it's too good to be true." w={560} /></Pop>
      </div>
      <div style={{ position: "absolute", left: 1400, top: 470, display: "flex", flexDirection: "column", gap: 50, alignItems: "center" }}>
        <Stamp at={12.2} kind="true" size={84} />
        <Stamp at={12.9} kind="false" size={84} />
      </div>
    </SceneH>
    <SceneH from={13.6} to={22.8}>
      <HeadBlock at={13.65} eyebrow="IN THIS VIDEO" words={["You'll", "know", { w: "exactly:", hl: true }]} size={96} y={150} />
      <div style={{ position: "absolute", left: 160, top: 420, display: "flex", flexDirection: "column", gap: 26 }}>
        <RevealRow at={15.8} text="When you can pay 0% on your profits" dark size={44} />
        <RevealRow at={17.9} text="When you can't" mark="cross" dark size={44} />
        <RevealRow at={19.2} text="What you need to keep it clean" dark size={44} />
      </div>
      <Pop at={21.0} x={1500} y={760} from="scale"><PillMark at={21.0} text="No jargon." glow size={44} /></Pop>
    </SceneH>
  </>
);

/* ======================= D01 WHERE 0% COMES FROM ======================= */
export const D01: React.FC = () => (
  <>
    <SceneH from={0.25} to={8.3}>
      <HeadBlock at={0} eyebrow="CHAPTER 1" words={["A", { w: "territorial", hl: true }, "tax", "system."]} size={104} y={180} />
      <Pop at={4.3} x={960} y={620} from="bottom">
        <Card style={{ width: 1320, padding: "44px 56px", display: "flex", alignItems: "center", gap: 36 }}>
          <HKFlag h={90} />
          <div>
            <div style={{ fontSize: 24, fontWeight: 650, letterSpacing: "0.14em", color: B.muted }}>ONE SIMPLE RULE</div>
            <div style={{ fontSize: 50, fontWeight: 600, letterSpacing: "-0.03em", lineHeight: 1.1, marginTop: 8 }}>Hong Kong only taxes profits that <span style={hl}>come from Hong Kong.</span></div>
          </div>
        </Card>
      </Pop>
    </SceneH>
    <SceneH from={8.3} to={14.5}>
      <HeadBlock at={8.35} words={["Profits", "from", { w: "outside?", hl: true }]} size={96} y={150} />
      <Pop at={9.5} x={520} y={580} from="scale"><Node label="Outside Hong Kong" sub="Your clients, your deals" flag={<div style={{ transform: "scale(1.5)" }}>{I.globe}</div>} /></Pop>
      <Link at={10.6} x1={620} y1={510} x2={1220} y2={510} />
      <Pop at={11.2} x={920} y={440} from="top"><Chip>Offshore profits</Chip></Pop>
      <Pop at={12.6} x={1320} y={580} from="scale"><Node label="Hong Kong" sub="Your company" flag={<HKFlag h={70} />} /></Pop>
      <Pop at={13.4} x={1320} y={800} from="bottom"><PillMark at={13.4} text="Not taxed" glow size={38} /></Pop>
    </SceneH>
    <SceneH from={14.5} to={21.3}>
      <AbsoluteFill style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 90, paddingBottom: 120 }}>
        <Big0 at={14.9} size={340} />
        <div style={{ display: "flex", flexDirection: "column", gap: 30 }}>
          <Pop at={17.3} x={0} y={0} inline from="left"><PillMark at={17.3} text="A loophole" kind="no" strike size={44} /></Pop>
          <Pop at={18.5} x={0} y={0} inline from="left"><PillMark at={18.5} text="It's the law" glow size={44} /></Pop>
          <Pop at={19.9} x={0} y={0} inline from="left"><Small color="#AEB9CD" style={{ fontSize: 26 }}>FOR DECADES</Small></Pop>
        </div>
      </AbsoluteFill>
    </SceneH>
  </>
);

/* ======================= D02 WHAT'S TRUE ======================= */
export const D02: React.FC = () => (
  <>
    <SceneH from={0.25} to={14.8}>
      <div style={{ position: "absolute", left: 160, top: 150, display: "flex", alignItems: "center", gap: 40 }}>
        <KHead at={0} size={100} words={["What's"]} />
        <Stamp at={0.7} kind="true" size={86} />
      </div>
      <div style={{ position: "absolute", left: 160, top: 360, display: "flex", flexDirection: "column", gap: 22 }}>
        <RevealRow at={2.3} text="No VAT, no sales tax" dark size={44} />
        <RevealRow at={5.0} text="No tax on capital gains" dark size={44} />
        <RevealRow at={6.8} text="No withholding tax on dividends" dark size={44} />
        <RevealRow at={9.0} text={<>Profits made outside Hong Kong: <span style={hl}>0%</span></>} sub="if the offshore conditions are met" dark size={44} />
      </div>
    </SceneH>
    <SceneH from={14.8} to={21.1}>
      <HeadBlock at={14.85} words={["On", "top", "of", { w: "that:", hl: true }]} size={96} y={150} />
      <div style={{ position: "absolute", left: 160, top: 400, display: "flex", gap: 36 }}>
        <Pop at={15.8} x={0} y={0} inline><InfoCard icon={I.shield} title="Stable currency" sub="The Hong Kong dollar is pegged to the US dollar." w={500} /></Pop>
        <Pop at={17.0} x={0} y={0} inline><InfoCard icon={I.bank} title="International banks" sub="Multi-currency accounts, worldwide transfers." w={500} /></Pop>
        <Pop at={18.6} x={0} y={0} inline><InfoCard icon={I.globe} title="Respected worldwide" sub="Clients and suppliers trust a HK company." w={500} /></Pop>
      </div>
    </SceneH>
  </>
);

/* ======================= D03 THE CONDITIONS ======================= */
export const D03: React.FC = () => (
  <>
    <SceneH from={0.25} to={6.4}>
      <HeadBlock at={0} eyebrow="CHAPTER 3" words={["The", { w: "conditions.", hl: true }]} size={120} y={260} />
      <Pop at={3.2} x={160} y={560} center={false} from="left"><Chip>Your business must really happen <b style={{ color: B.red, marginLeft: 10 }}>outside Hong Kong</b></Chip></Pop>
    </SceneH>
    <SceneH from={6.4} to={19.0}>
      <div style={{ position: "absolute", left: 160, top: 140 }}><Small color="#AEB9CD" style={{ fontSize: 26 }}>TO BE OFFSHORE</Small></div>
      <div style={{ position: "absolute", left: 160, top: 220, display: "flex", gap: 30 }}>
        {([[I.person, "Clients", "Outside Hong Kong", 6.5], [I.globe, "Suppliers", "Outside Hong Kong (e.g. China)", 8.5], [I.doc, "Contracts & work", "Signed and done from outside Hong Kong", 10.7], [I.home, "No HK office", "No office or staff running it in Hong Kong", 15.0]] as [React.ReactNode, string, string, number][]).map(([ic, ti, su, a]) => (
          <Pop key={ti} at={a} x={0} y={0} inline>
            <Card style={{ width: 375, height: 470, padding: "34px 32px", display: "flex", flexDirection: "column", gap: 18 }}>
              <IconBox>{ic}</IconBox>
              <div style={{ fontSize: 42, fontWeight: 600, letterSpacing: "-0.03em", lineHeight: 1.05 }}>{ti}</div>
              <div style={{ fontSize: 27, fontWeight: 500, color: B.muted, lineHeight: 1.3 }}>{su}</div>
              {ti === "Suppliers" && <div style={{ marginTop: "auto" }}><Flag h={54} /></div>}
              <div style={{ marginTop: ti === "Suppliers" ? 0 : "auto", display: "flex", alignItems: "center", gap: 10, fontSize: 24, fontWeight: 650, color: B.red }}><Check s={28} /> Condition</div>
            </Card>
          </Pop>
        ))}
      </div>
    </SceneH>
    <SceneH from={19.0} to={24.0}>
      <HeadBlock at={19.05} words={["In", { w: "short:", hl: true }]} size={96} y={150} />
      <Pop at={19.8} x={560} y={560} from="scale"><Node label="Hong Kong" sub="Your company's home" flag={<HKFlag h={70} />} /></Pop>
      <Link at={21.0} x1={660} y1={490} x2={1260} y2={490} />
      <Pop at={22.0} x={1360} y={560} from="scale"><Node label="Elsewhere" sub="Where the business happens" flag={<div style={{ transform: "scale(1.5)" }}>{I.globe}</div>} /></Pop>
    </SceneH>
  </>
);

/* ======================= D04 WHAT'S FALSE ======================= */
export const D04: React.FC = () => (
  <>
    <SceneH from={0.25} to={11.6}>
      <div style={{ position: "absolute", left: 160, top: 140, display: "flex", alignItems: "center", gap: 40 }}>
        <KHead at={0} size={100} words={["What's"]} />
        <Stamp at={0.8} kind="false" size={86} />
      </div>
      <Pop at={2.2} x={160} y={330} center={false} from="left"><Myth at={2.2} strikeAt={4.7} n="1" text="“0% is automatic.”" /></Pop>
      <div style={{ position: "absolute", left: 160, top: 530, display: "flex", flexDirection: "column", gap: 20 }}>
        <RevealRow at={5.6} text="You declare your profits every year" dark size={40} />
        <RevealRow at={7.8} text="You claim offshore status" dark size={40} />
        <RevealRow at={9.3} text="The tax office can ask you questions" dark size={40} />
      </div>
    </SceneH>
    <SceneH from={11.6} to={20.0}>
      <Pop at={11.9} x={160} y={170} center={false} from="left"><Myth at={11.9} strikeAt={14.2} n="2" text="“No accounting needed.”" /></Pop>
      <div style={{ position: "absolute", left: 160, top: 420, display: "flex", flexDirection: "column", gap: 22 }}>
        <RevealRow at={16.4} text="Books kept all year" dark size={44} />
        <RevealRow at={17.9} text="Accounts audited every year" dark size={44} />
      </div>
      <Pop at={15.0} x={1440} y={540} from="right">
        <MediaFrame w={440} h={640} label="Every file checked"><Clip src="yt/docs_read.mp4" start={0} at={15.0} dur={5} zoom={[1.0, 1.06]} /></MediaFrame>
      </Pop>
    </SceneH>
    <SceneH from={20.0} to={36.2}>
      <Pop at={20.1} x={160} y={140} center={false} from="left"><Myth at={20.1} strikeAt={24.2} n="3" text="“Business in Hong Kong? Still 0%.”" /></Pop>
      <Pop at={25.2} x={160} y={330} center={false} from="left"><Chip>Then it's <b style={{ color: B.red, marginLeft: 10 }}>onshore</b>: you pay profits tax</Chip></Pop>
      <div style={{ position: "absolute", left: 160, top: 470, display: "flex", gap: 36 }}>
        <Pop at={27.3} x={0} y={0} inline>
          <Card style={{ width: 640, padding: "36px 44px" }}>
            <div style={{ fontSize: 110, fontWeight: 600, letterSpacing: "-0.05em", lineHeight: 1, ...hl }}>8.25%</div>
            <div style={{ fontSize: 30, fontWeight: 500, color: B.muted, marginTop: 12 }}>on the first HKD 2 million of profit</div>
          </Card>
        </Pop>
        <Pop at={31.8} x={0} y={0} inline>
          <Card style={{ width: 640, padding: "36px 44px" }}>
            <div style={{ fontSize: 110, fontWeight: 600, letterSpacing: "-0.05em", lineHeight: 1, ...hl }}>16.5%</div>
            <div style={{ fontSize: 30, fontWeight: 500, color: B.muted, marginTop: 12 }}>on profit above that</div>
          </Card>
        </Pop>
      </div>
      <Pop at={33.9} x={160} y={790} center={false} from="bottom"><Small color="#AEB9CD" style={{ fontSize: 28 }}>STILL ONE OF THE LOWEST RATES IN THE WORLD</Small></Pop>
    </SceneH>
  </>
);

/* ======================= D05 PERSONAL TAX ======================= */
export const D05: React.FC = () => (
  <>
    <SceneH from={0.25} to={9.8}>
      <HeadBlock at={0} eyebrow="CHAPTER 5" words={["Your", "company", "≠", { w: "you.", hl: true }]} size={104} y={150} />
      <div style={{ position: "absolute", left: 160, top: 420, display: "flex", gap: 40 }}>
        <Pop at={4.6} x={0} y={0} inline><InfoCard icon={<HKFlag h={50} />} title="Your HK company" sub="Can be offshore: 0% on profits made outside Hong Kong." w={680} /></Pop>
        <Pop at={7.0} x={0} y={0} inline><InfoCard icon={I.home} title={<>Your <span style={hl}>personal</span> tax</>} sub="Depends on the country where you live." w={680} /></Pop>
      </div>
    </SceneH>
    <SceneH from={9.8} to={17.6}>
      <HeadBlock at={9.85} words={["When", "you", "pay", { w: "yourself:", hl: true }]} size={96} y={150} />
      <div style={{ position: "absolute", left: 160, top: 420, display: "flex", alignItems: "center", gap: 30 }}>
        <Pop at={10.2} x={0} y={0} inline><Chip><HKFlag h={40} /> HK company</Chip></Pop>
        <Pop at={10.9} x={0} y={0} inline><Arrow s={50} c={B.red} /></Pop>
        <Pop at={10.9} x={0} y={0} inline><Chip>Salary or dividends</Chip></Pop>
        <Pop at={12.3} x={0} y={0} inline><Arrow s={50} c={B.red} /></Pop>
        <Pop at={12.3} x={0} y={0} inline><Chip>{I.home} Your home country may tax them</Chip></Pop>
      </div>
      <Pop at={14.5} x={160} y={640} center={false} from="bottom"><PillMark at={14.5} text="Always check your own situation" glow size={44} /></Pop>
    </SceneH>
  </>
);

/* ======================= D06 THREE EXAMPLES ======================= */
export const D06: React.FC = () => (
  <>
    <SceneH from={0.25} to={11.2}>
      <div style={{ position: "absolute", left: 160, top: 140 }}><Small color="#AEB9CD" style={{ fontSize: 26 }}>EXAMPLE 1 / 3</Small></div>
      <Pop at={1.4} x={160} y={210} center={false} from="left"><Persona name="Sara" l="S" line="Sells online from Europe" /></Pop>
      <Pop at={5.0} x={900} y={420} from="scale"><Node label="China" sub="Her suppliers" flag={<Flag h={64} />} /></Pop>
      <Link at={5.8} x1={990} y1={360} x2={1440} y2={360} />
      <Pop at={6.8} x={1530} y={420} from="scale"><Node label="Europe" sub="Her clients" flag={<EUFlagS h={64} />} /></Pop>
      <Pop at={7.5} x={1215} y={700} from="bottom"><Chip dark><HKFlag h={36} /> Nothing happens in Hong Kong</Chip></Pop>
      <Pop at={9.5} x={1215} y={830} from="scale"><PillMark at={9.5} text="May qualify for offshore" size={38} /></Pop>
    </SceneH>
    <SceneH from={11.2} to={17.7}>
      <div style={{ position: "absolute", left: 160, top: 140 }}><Small color="#AEB9CD" style={{ fontSize: 26 }}>EXAMPLE 2 / 3</Small></div>
      <Pop at={11.3} x={160} y={210} center={false} from="left"><Persona name="Karim" l="K" line="Consultant working from Dubai" /></Pop>
      <Pop at={13.2} x={900} y={420} from="scale"><Node label="Dubai" sub="Where he works" flag={<AEFlag h={64} />} /></Pop>
      <Link at={13.8} x1={990} y1={360} x2={1440} y2={360} />
      <Pop at={14.4} x={1530} y={420} from="scale"><Node label="Worldwide" sub="His clients" flag={<div style={{ transform: "scale(1.5)" }}>{I.globe}</div>} /></Pop>
      <Pop at={16.5} x={1215} y={760} from="scale"><PillMark at={16.5} text="May qualify too" size={38} /></Pop>
    </SceneH>
    <SceneH from={17.7} to={26.4}>
      <div style={{ position: "absolute", left: 160, top: 140 }}><Small color="#AEB9CD" style={{ fontSize: 26 }}>EXAMPLE 3 / 3</Small></div>
      <Pop at={17.8} x={160} y={210} center={false} from="left"><Persona name="Leo" l="L" line="Office and local team in Hong Kong" /></Pop>
      <Pop at={18.6} x={1215} y={420} from="scale"><Node label="Hong Kong" sub="Office, team, sales" flag={<HKFlag h={64} />} /></Pop>
      <Pop at={21.9} x={1215} y={660} from="bottom"><Chip dark>{I.home} The business happens in Hong Kong</Chip></Pop>
      <Pop at={24.1} x={1215} y={800} from="scale"><PillMark at={24.1} text="Onshore: pays profits tax" kind="no" size={38} /></Pop>
    </SceneH>
    <SceneH from={26.4} to={31.9}>
      <AbsoluteFill style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 40, paddingBottom: 140 }}>
        <KHead at={26.45} size={100} align="center" words={["Same", "structure.", { w: "Different", hl: true }, { w: "answer.", hl: true }]} />
        <Pop at={29.0} x={0} y={0} inline><Chip>It all depends on where the business <b style={{ color: B.red, marginLeft: 10 }}>really happens</b></Chip></Pop>
      </AbsoluteFill>
    </SceneH>
  </>
);

/* ======================= D07 KEEP IT CLEAN ======================= */
export const SampleDoc: React.FC<{ title: string; rot: number }> = ({ title, rot }) => (
  <div style={{ width: 280, height: 360, borderRadius: 18, background: B.white, transform: `rotate(${rot}deg)`, boxShadow: "0 30px 70px rgba(0,0,0,0.45)", padding: "28px 26px", display: "flex", flexDirection: "column", gap: 14, fontFamily: F, position: "relative" }}>
    <IconBox s={64}>{I.doc}</IconBox>
    <div style={{ fontSize: 34, fontWeight: 600, color: B.ink, letterSpacing: "-0.02em" }}>{title}</div>
    {[0.9, 0.7, 0.8, 0.55].map((w, i) => <div key={i} style={{ height: 10, width: `${w * 100}%`, borderRadius: 5, background: "#E2E8F2" }} />)}
    <div style={{ position: "absolute", right: 18, bottom: 18, fontSize: 16, fontWeight: 700, letterSpacing: "0.14em", color: B.red, border: `2px solid ${B.red}`, borderRadius: 6, padding: "2px 8px" }}>SAMPLE</div>
  </div>
);
export const D07: React.FC = () => (
  <>
    <SceneH from={0.25} to={9.8}>
      <HeadBlock at={0} eyebrow="CHAPTER 7" words={["Keep", { w: "proof.", hl: true }]} size={110} y={140} />
      <div style={{ position: "absolute", left: 160, top: 380, display: "flex", gap: 30 }}>
        {[["Contracts", 4.1, -4], ["Invoices", 4.9, 2], ["Emails", 5.7, -2], ["Shipping docs", 6.3, 3]].map(([s, a, r]) => (
          <Pop key={s as string} at={a as number} x={0} y={0} inline><SampleDoc title={s as string} rot={r as number} /></Pop>
        ))}
      </div>
      <Pop at={7.5} x={1500} y={300} from="scale"><PillMark at={7.5} text="Clean books all year" glow size={38} /></Pop>
    </SceneH>
    <SceneH from={9.8} to={12.2}>
      <AbsoluteFill style={{ display: "flex", alignItems: "center", justifyContent: "center", paddingBottom: 140 }}>
        <Pop at={9.9} x={0} y={0} inline from="scale"><InfoCard icon={I.calendar} title={<>File <span style={hl}>on time</span>, every year</>} w={760} /></Pop>
      </AbsoluteFill>
    </SceneH>
    <SceneH from={12.2} to={22.1}>
      <Pop at={12.3} x={420} y={500} from="left">
        <MediaFrame w={440} h={760} label="The Luminos team"><Clip src="yt/staff_box.mp4" start={0} at={12.3} dur={10} zoom={[1.0, 1.08]} /></MediaFrame>
      </Pop>
      <div style={{ position: "absolute", left: 780, top: 170 }}><KHead at={12.4} size={84} words={["What", "we", "do", "at", { w: "Luminos", hl: true }]} /></div>
      <div style={{ position: "absolute", left: 780, top: 340, display: "flex", flexDirection: "column", gap: 24 }}>
        <RevealRow at={14.5} text="Your HK company, set up remotely" dark size={42} />
        <RevealRow at={16.6} text="The path to your business account" dark size={42} />
        <RevealRow at={18.6} text="Your yearly filings, handled" dark size={42} />
      </div>
      <Pop at={20.2} x={780} y={720} center={false} from="bottom"><PillMark at={20.2} text="You always know where you stand" glow size={38} /></Pop>
    </SceneH>
  </>
);

/* ======================= D08 RECAP + CTA ======================= */
export const D08_END = 25.0;
export const D08: React.FC = () => {
  const { t } = useT();
  return (
    <>
      <SceneH from={0.25} to={13.2}>
        <HeadBlock at={0} eyebrow="RECAP" words={[{ w: "0%", hl: true }, "tax", "in", "Hong", "Kong?"]} size={100} y={130} />
        <div style={{ position: "absolute", left: 160, top: 360, display: "flex", gap: 40 }}>
          <Pop at={4.5} x={0} y={0} inline>
            <Card style={{ width: 780, padding: "40px 46px", display: "flex", flexDirection: "column", gap: 22 }}>
              <Stamp at={4.6} kind="true" size={64} light />
              <div style={{ fontSize: 40, fontWeight: 600, letterSpacing: "-0.025em", lineHeight: 1.15 }}>If your profits are made <span style={hl}>outside Hong Kong</span>, and you can prove it.</div>
            </Card>
          </Pop>
          <Pop at={9.0} x={0} y={0} inline>
            <Card style={{ width: 780, padding: "40px 46px", display: "flex", flexDirection: "column", gap: 22 }}>
              <Stamp at={9.1} kind="false" size={64} light />
              <div style={{ fontSize: 40, fontWeight: 600, letterSpacing: "-0.025em", lineHeight: 1.15 }}>If you think it's automatic, or that nothing needs to be filed.</div>
            </Card>
          </Pop>
        </div>
      </SceneH>
      <SceneH from={13.2} to={D08_END} last>
        <AbsoluteFill>
          <Pop at={13.3} x={960} y={230} from="scale"><LogoLockup h={140} /></Pop>
          <div style={{ position: "absolute", top: 350, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
            <KHead at={13.4} size={92} align="center" words={["Can", "your", "business", "be", { w: "offshore?", hl: true }]} />
          </div>
          <div style={{ position: "absolute", top: 540, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 30 }}>
            <Pop at={15.6} x={0} y={0} inline from="bottom">
              <div style={{ display: "inline-flex", alignItems: "center", gap: 16, background: B.red, color: B.white, padding: "26px 40px", borderRadius: 12, fontFamily: F, fontSize: 40, fontWeight: 600, boxShadow: "0 20px 50px rgba(211,9,50,0.5)" }}>WhatsApp +852 6645 5426 <Arrow s={34} /></div>
            </Pop>
            <Pop at={17.2} x={0} y={0} inline from="bottom">
              <div style={{ display: "inline-flex", alignItems: "center", gap: 16, background: B.white, color: B.ink, padding: "26px 40px", borderRadius: 12, fontFamily: F, fontSize: 40, fontWeight: 600 }}>luminoscorp.com <Arrow s={34} c={B.ink} /></div>
            </Pop>
          </div>
          <div style={{ position: "absolute", top: 710, left: 0, right: 0, textAlign: "center", fontFamily: F, fontSize: 30, color: "#AEB9CD", fontWeight: 500, opacity: prog(t, 19.0, 19.5) }}>We look at your situation and set everything up for you.</div>
        </AbsoluteFill>
      </SceneH>
    </>
  );
};
