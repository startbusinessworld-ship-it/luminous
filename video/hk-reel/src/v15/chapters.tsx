/** YouTube #1 chapters c01..c10 (local time = seconds from the chapter's voice start). */
import React from "react";
import { AbsoluteFill } from "remotion";
import { Arrow, B, Card, Check, EASE_IO, Eyebrow, F, Flag, HKFlag, hl, KHead, LogoLockup, prog, Small, useSpr, useT } from "../v14/brand";
import { Clip, MediaFrame, Photo, Pop, SceneH } from "./yt";
import { LANG, T } from "./i18n5";

/** Text with [bracketed] parts in the highlight gradient, translated first. */
const R: React.FC<{ s: string }> = ({ s }) => <>{T(s).split(/(\[[^\]]+\])/).map((p, i) => (p.startsWith("[") ? <span key={i} style={hl}>{p.slice(1, -1)}</span> : <React.Fragment key={i}>{p}</React.Fragment>))}</>;
import { Bar, DocCard, EUFlagS, FRFlag, HeadBlock, I, IconBox, Link, ListCard, Node, Phone, PillMark, RevealRow } from "./parts";

const CountUp: React.FC<{ at: number; to: number; dec?: number; suffix?: string; dur?: number }> = ({ at, to, dec = 0, suffix = "", dur = 0.9 }) => {
  const { t } = useT();
  const v = to * prog(t, at, at + dur, EASE_IO);
  const txt = v.toFixed(dec) + suffix;
  return <>{LANG.cur === "fr" || LANG.cur === "es" ? txt.replace(".", ",").replace("%", " %") : txt}</>;
};

const Num: React.FC<{ n: string }> = ({ n }) => (
  <div style={{ fontFamily: F, fontSize: 26, fontWeight: 650, letterSpacing: "0.14em", color: B.pink }}>{n}</div>
);

/* ======================= C01 WHY HONG KONG ======================= */
export const C01: React.FC = () => (
  <>
    <SceneH from={0.25} to={2.2}>
      <HeadBlock at={0} eyebrow="CHAPTER 1" words={["So,", "why", { w: "Hong Kong?", hl: true }]} size={120} y={300} />
      <div style={{ position: "absolute", left: 160, top: 620, display: "flex", gap: 20 }}>
        {["Open to everyone", "The bridge to Asia", "Money moves easily", "Simple tax"].map((s, i) => (
          <Pop key={i} at={0.4 + i * 0.25} x={0} y={0} inline><div style={{ position: "relative", padding: "16px 26px", borderRadius: 999, background: "rgba(255,255,255,0.08)", border: "1.5px solid rgba(255,255,255,0.18)", color: B.white, fontFamily: F, fontSize: 28, fontWeight: 550, whiteSpace: "nowrap" }}>{i + 1}. {T(s)}</div></Pop>
        ))}
      </div>
    </SceneH>
    <SceneH from={2.2} to={12.6}>
      <div style={{ position: "absolute", left: 160, top: 150 }}><Num n="1 / 4" /></div>
      <HeadBlock at={2.25} words={["It's", "open", "to", { w: "everyone.", hl: true }]} y={190} />
      <div style={{ position: "absolute", left: 160, top: 430, display: "flex", flexDirection: "column", gap: 26 }}>
        <Pop at={4.5} x={0} y={0} inline from="left"><PillMark at={4.5} text="Live in Hong Kong" kind="no" strike /></Pop>
        <Pop at={6.2} x={0} y={0} inline from="left"><PillMark at={6.2} text="Find a local partner" kind="no" strike /></Pop>
        <Pop at={7.9} x={0} y={0} inline from="left"><PillMark at={7.9} text="Travel there" kind="no" strike /></Pop>
      </div>
      <Pop at={9.8} x={1350} y={560} from="scale">
        <Card style={{ width: 620, padding: "46px 50px", display: "flex", flexDirection: "column", gap: 22, alignItems: "flex-start" }}>
          <IconBox>{I.laptop}</IconBox>
          <div style={{ fontSize: 64, fontWeight: 600, letterSpacing: "-0.035em", lineHeight: 1.02 }}><R s="100% [remote]" /></div>
          <div style={{ fontSize: 30, color: B.muted, fontWeight: 500 }}>{T("Your whole company is created online, from wherever you live.")}</div>
        </Card>
      </Pop>
    </SceneH>
    <SceneH from={12.6} to={23.6}>
      <div style={{ position: "absolute", left: 160, top: 150 }}><Num n="2 / 4" /></div>
      <HeadBlock at={12.65} words={["The", "bridge", "to", { w: "Asia.", hl: true }]} y={190} />
      <Pop at={15.0} x={560} y={600} from="scale"><Node label="Hong Kong" sub="Your company" flag={<HKFlag h={70} />} /></Pop>
      <Link at={16.3} x1={650} y1={530} x2={1180} y2={530} />
      <Pop at={16.6} x={1270} y={600} from="scale"><Node label="Mainland China" sub="Your suppliers" flag={<Flag h={70} />} /></Pop>
      <Pop at={19.5} x={910} y={820} from="bottom">
        <div style={{ display: "flex", alignItems: "center", gap: 18, padding: "18px 30px", borderRadius: 18, background: B.white, fontFamily: F, fontSize: 32, fontWeight: 600, color: B.ink, boxShadow: "0 20px 50px rgba(0,0,0,0.4)" }}>
          <Check s={34} /> {T("Work with them and pay them, easily")}
        </div>
      </Pop>
    </SceneH>
    <SceneH from={23.6} to={34.0}>
      <div style={{ position: "absolute", left: 160, top: 150 }}><Num n="3 / 4" /></div>
      <HeadBlock at={23.65} words={["Money", "moves", { w: "easily.", hl: true }]} y={190} />
      <div style={{ position: "absolute", left: 160, top: 450, display: "flex", gap: 26 }}>
        {[["$", "USD", "US dollar", 27.0], ["€", "EUR", "Euro", 28.0], ["HK$", "HKD", "Hong Kong dollar", 28.6], ["¥", "CNY", "Chinese yuan", 29.8]].map(([sym, c, n, a]) => (
          <Pop key={c as string} at={a as number} x={0} y={0} inline>
            <Card style={{ width: 300, padding: "30px 32px", display: "flex", flexDirection: "column", gap: 10 }}>
              <div style={{ fontSize: 56, fontWeight: 600, ...hl }}>{sym}</div>
              <div style={{ fontSize: 40, fontWeight: 650, letterSpacing: "-0.02em" }}>{c}</div>
              <div style={{ fontSize: 24, color: B.muted, fontWeight: 500 }}>{T(n as string)}</div>
            </Card>
          </Pop>
        ))}
      </div>
      <div style={{ position: "absolute", left: 160, top: 770, display: "flex", gap: 20, alignItems: "center" }}>
        <Pop at={30.6} x={0} y={0} inline><Small color="#AEB9CD">CONNECTS TO</Small></Pop>
        {[["Stripe", 31.5], ["Airwallex", 32.1], ["Wise", 33.1]].map(([n, a]) => (
          <Pop key={n as string} at={a as number} x={0} y={0} inline><div style={{ padding: "14px 30px", borderRadius: 999, background: B.night, border: "1.5px solid rgba(255,255,255,0.25)", color: B.white, fontFamily: F, fontSize: 32, fontWeight: 600 }}>{n}</div></Pop>
        ))}
      </div>
    </SceneH>
    <SceneH from={34.0} to={47.6}>
      <div style={{ position: "absolute", left: 160, top: 150 }}><Num n="4 / 4" /></div>
      <HeadBlock at={34.05} words={["A", "simple", { w: "tax", hl: true }, { w: "system.", hl: true }]} y={190} />
      <div style={{ position: "absolute", left: 160, top: 380, display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 20 }}>
        <Pop at={36.8} x={0} y={0} inline from="left"><PillMark at={36.8} text="No VAT" /></Pop>
        <Pop at={37.8} x={0} y={0} inline from="left"><PillMark at={37.8} text="No sales tax" /></Pop>
        <Pop at={39.0} x={0} y={0} inline from="left"><PillMark at={39.0} text="No tax on dividends" /></Pop>
        <Pop at={40.3} x={0} y={0} inline from="left"><PillMark at={40.3} text="No tax on capital gains" /></Pop>
      </div>
      <Pop at={44.5} x={1440} y={560} from="scale">
        <Card style={{ width: 560, padding: "44px 46px", border: `3px solid ${B.red}`, boxShadow: "0 30px 80px rgba(7,23,35,0.45), 0 0 60px rgba(211,9,50,0.45)" }}>
          <Small color={B.red}>THE BIG ONE</Small>
          <div style={{ fontSize: 64, fontWeight: 600, letterSpacing: "-0.035em", lineHeight: 1.02, marginTop: 10 }}><R s="The [offshore] exemption" /></div>
          <div style={{ fontSize: 26, color: B.muted, fontWeight: 500, marginTop: 14 }}>{T("Explained in the next chapter.")}</div>
        </Card>
      </Pop>
    </SceneH>
  </>
);

/* ======================= C02 OFFSHORE ======================= */
export const C02: React.FC = () => {
  const { t } = useT();
  return (
    <>
      <SceneH from={0.25} to={8.2}>
        <HeadBlock at={0} eyebrow="OFFSHORE, SIMPLY" words={["Hong", "Kong", "only", "taxes", "profits", "made", { w: "in", hl: true }, { w: "Hong Kong.", hl: true }]} size={86} y={170} w={1500} />
        <Pop at={2.5} x={160} y={520} from="left" center={false}>
          <Card style={{ width: 1100, padding: "36px 44px", display: "flex", alignItems: "center", gap: 30 }}>
            <IconBox>{I.globe}</IconBox>
            <div>
              <div style={{ fontSize: 40, fontWeight: 600, letterSpacing: "-0.02em" }}>{T("Profits from Hong Kong: taxed.")}</div>
              <div style={{ fontSize: 40, fontWeight: 600, letterSpacing: "-0.02em", color: B.muted }}>{T("Profits from outside: can be exempt.")}</div>
            </div>
          </Card>
        </Pop>
        <Pop at={6.2} x={160} y={760} from="bottom" center={false}><PillMark at={6.2} text="The territorial principle" glow /></Pop>
      </SceneH>
      <SceneH from={8.2} to={14.3}>
        <AbsoluteFill style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", paddingBottom: 90 }}>
          <div style={{ fontFamily: F, fontSize: 34, fontWeight: 550, color: "#C9D2E3" }}>{T("Business really done outside Hong Kong?")}</div>
          <div style={{ fontFamily: F, fontSize: 320, fontWeight: 550, letterSpacing: "-0.06em", lineHeight: 1, ...hl, opacity: prog(t, 12.8, 13.1), transform: `scale(${0.75 + 0.25 * prog(t, 12.8, 13.4)})` }}>0%</div>
          <div style={{ fontFamily: F, fontSize: 30, fontWeight: 500, color: "#AEB9CD", opacity: prog(t, 13.4, 13.8) }}>{T("Hong Kong profits tax, if the offshore conditions are met")}</div>
        </AbsoluteFill>
      </SceneH>
      <SceneH from={14.3} to={26.4}>
        <HeadBlock at={14.35} words={["What", "does", { w: "“done outside", hl: true }, { w: "Hong Kong”", hl: true }, "mean?"]} size={80} y={150} />
        <Pop at={16.6} x={160} y={340} from="left" center={false}>
          <ListCard w={1250}>
            <RevealRow at={16.9} text="Your clients are abroad" />
            <RevealRow at={18.3} text="Your suppliers are abroad" />
            <RevealRow at={19.9} text="You negotiate and sign your deals from abroad" />
            <RevealRow at={22.6} text="No office or staff in Hong Kong doing the business" />
          </ListCard>
        </Pop>
      </SceneH>
      <SceneH from={26.4} to={37.8}>
        <HeadBlock at={26.45} eyebrow="EXAMPLE" words={["A", "typical", { w: "offshore", hl: true }, { w: "profile", hl: true }]} size={80} y={140} />
        <Pop at={27.8} x={330} y={560} from="scale"><Node label="You live in France" flag={<FRFlag h={66} />} /></Pop>
        <Pop at={29.0} x={960} y={420} from="scale"><Node label="Factory in China" flag={<Flag h={66} />} /></Pop>
        <Pop at={30.9} x={1590} y={560} from="scale"><Node label="Clients in Europe" flag={<EUFlagS h={66} />} /></Pop>
        <Link at={29.4} x1={420} y1={480} x2={870} y2={360} />
        <Link at={31.2} x1={1050} y1={360} x2={1500} y2={480} />
        <Pop at={33.2} x={960} y={760} from="bottom"><Node label="Hong Kong" sub="Nothing happens here" flag={<HKFlag h={60} />} dim /></Pop>
        <Pop at={35.4} x={1590} y={830} from="right"><PillMark at={35.4} text="Typical offshore profile" glow size={32} /></Pop>
      </SceneH>
      <SceneH from={37.8} to={47.0}>
        <HeadBlock at={37.85} words={["But", "it's", { w: "not", hl: true }, { w: "automatic.", hl: true }]} size={96} y={160} />
        <div style={{ position: "absolute", left: 160, top: 420, display: "flex", gap: 34 }}>
          <Pop at={39.4} x={0} y={0} inline>
            <Card style={{ width: 760, padding: "40px 44px", display: "flex", gap: 28, alignItems: "center" }}>
              <IconBox>{I.doc}</IconBox>
              <div><Small color={B.red}>STEP 1</Small><div style={{ fontSize: 40, fontWeight: 600, letterSpacing: "-0.02em", marginTop: 6 }}>{T("Claim offshore with your tax return")}</div></div>
            </Card>
          </Pop>
          <Pop at={42.1} x={0} y={0} inline>
            <Card style={{ width: 760, padding: "40px 44px", display: "flex", gap: 28, alignItems: "center" }}>
              <IconBox>{I.shield}</IconBox>
              <div><Small color={B.red}>STEP 2</Small><div style={{ fontSize: 40, fontWeight: 600, letterSpacing: "-0.02em", marginTop: 6 }}>{T("Keep invoices, contracts and emails as proof")}</div></div>
            </Card>
          </Pop>
        </div>
      </SceneH>
      <SceneH from={47.0} to={56.5}>
        <HeadBlock at={47.05} words={["Profits", "earned", { w: "in Hong Kong?", hl: true }]} size={86} y={160} />
        <div style={{ position: "absolute", left: 160, top: 400, display: "flex", gap: 34 }}>
          <Pop at={50.0} x={0} y={0} inline>
            <Card style={{ width: 700, padding: "44px 50px" }}>
              <div style={{ fontSize: 120, fontWeight: 600, letterSpacing: "-0.05em", ...hl }}><CountUp at={50.0} to={8.25} dec={2} suffix="%" dur={1.2} /></div>
              <div style={{ fontSize: 32, fontWeight: 550, color: B.muted }}>{T("on the first HKD 2 million of profit")}</div>
            </Card>
          </Pop>
          <Pop at={54.2} x={0} y={0} inline>
            <Card style={{ width: 700, padding: "44px 50px" }}>
              <div style={{ fontSize: 120, fontWeight: 600, letterSpacing: "-0.05em", ...hl }}><CountUp at={54.2} to={16.5} dec={1} suffix="%" dur={1.2} /></div>
              <div style={{ fontSize: 32, fontWeight: 550, color: B.muted }}>{T("on the rest")}</div>
            </Card>
          </Pop>
        </div>
      </SceneH>
      <SceneH from={56.5} to={66.2}>
        <Pop at={56.6} x={470} y={520} from="left">
          <MediaFrame w={600} h={780} label="Your project, checked by our team"><Photo src="yt/staff2.png" at={56.5} dur={9} /></MediaFrame>
        </Pop>
        <div style={{ position: "absolute", left: 900, top: 230, width: 880, display: "flex", flexDirection: "column", gap: 30 }}>
          <Pop at={57.4} x={0} y={0} inline from="right">
            <Card style={{ padding: "36px 42px", display: "flex", gap: 26, alignItems: "center" }}>
              <IconBox>{I.person}</IconBox>
              <div style={{ fontSize: 38, fontWeight: 600, letterSpacing: "-0.02em" }}>{T("Your personal tax depends on the country where you live.")}</div>
            </Card>
          </Pop>
          <Pop at={60.4} x={0} y={0} inline from="right">
            <Card style={{ padding: "36px 42px", display: "flex", gap: 26, alignItems: "center", border: `3px solid ${B.red}` }}>
              <IconBox>{I.shield}</IconBox>
              <div style={{ fontSize: 38, fontWeight: 600, letterSpacing: "-0.02em" }}><R s="We look at your project first, and tell you [honestly] if offshore fits." /></div>
            </Card>
          </Pop>
        </div>
      </SceneH>
    </>
  );
};

/* ======================= C03 HOW IT WORKS ======================= */
const StepTag: React.FC<{ n: number; label: string; at: number }> = ({ n, label, at }) => (
  <div style={{ position: "absolute", left: 160, top: 150 }}>
    <Eyebrow at={at}>{T(`STEP ${n} OF 4`)}</Eyebrow>
    <div style={{ height: 18 }} />
    <KHead at={at + 0.05} size={78} words={T(label).split(" ").map((w, i, a) => (i >= a.length - 2 ? { w, hl: true } : w))} />
  </div>
);

const Bubble: React.FC<{ text: string; me?: boolean }> = ({ text, me }) => (
  <div style={{ alignSelf: me ? "flex-end" : "flex-start", maxWidth: 330, background: me ? "#DCF8C6" : B.white, color: B.ink, padding: "14px 18px", borderRadius: 18, fontSize: 22, fontWeight: 500, lineHeight: 1.3, boxShadow: "0 2px 6px rgba(0,0,0,0.08)" }}>{T(text)}</div>
);

export const C03: React.FC = () => {
  const { t } = useT();
  return (
    <>
      <SceneH from={0.25} to={4.4}>
        <HeadBlock at={0} eyebrow="WITH LUMINOS" words={["How", "does", "it", { w: "work?", hl: true }]} size={120} y={260} />
        <Pop at={2.4} x={160} y={600} center={false} from="bottom"><PillMark at={2.4} text="4 simple steps" glow /></Pop>
      </SceneH>
      <SceneH from={4.4} to={17.0}>
        <StepTag n={1} label="We talk about your project" at={4.45} />
        <div style={{ position: "absolute", left: 160, top: 440, width: 760, display: "flex", flexDirection: "column", gap: 22 }}>
          <RevealRow at={9.2} text="What you sell" dark />
          <RevealRow at={10.1} text="Who your clients are" dark />
          <RevealRow at={11.4} text="Where your suppliers are" dark />
        </div>
        <Pop at={6.9} x={1400} y={540} from="right">
          <Phone w={440} h={800}>
            <div style={{ height: 96, background: "#075E54", color: "#fff", display: "flex", alignItems: "center", gap: 14, padding: "26px 22px 0" }}>
              <div style={{ width: 46, height: 46, borderRadius: 23, background: B.night, display: "grid", placeItems: "center" }}><LogoLockup h={22} /></div>
              <div><div style={{ fontSize: 22, fontWeight: 600 }}>Luminos</div><div style={{ fontSize: 16, opacity: 0.8 }}>{T("WhatsApp · online")}</div></div>
            </div>
            <div style={{ padding: 18, display: "flex", flexDirection: "column", gap: 12, background: "#ECE5DD", height: "100%" }}>
              {t > 8.6 && <Bubble me text="Hi! I sell clothes online. My suppliers are in China, my clients in Europe." />}
              {t > 12.9 && <Bubble text="Great, Hong Kong fits your project ✓" />}
              {t > 14.7 && <Bubble text="Here is exactly what we need from you 👇" />}
            </div>
          </Phone>
        </Pop>
      </SceneH>
      <SceneH from={17.0} to={23.2}>
        <StepTag n={2} label="You send your documents" at={17.05} />
        <Pop at={18.0} x={1400} y={540} from="right">
          <Phone w={440} h={800}>
            <div style={{ padding: "60px 28px 0" }}>
              <Small>CLIENT PORTAL</Small>
              <div style={{ fontSize: 32, fontWeight: 600, marginTop: 8, letterSpacing: "-0.02em" }}>{T("Your documents")}</div>
              <div style={{ display: "flex", flexDirection: "column", gap: 18, marginTop: 30 }}>
                {[["Passport", 19.4], ["Proof of address", 20.1], ["Business description", 20.8]].map(([n, a]) => {
                  const p = prog(t, a as number, (a as number) + 0.9);
                  return (
                    <div key={n as string} style={{ background: B.white, borderRadius: 18, padding: 18, display: "flex", gap: 14, alignItems: "center", boxShadow: "0 4px 14px rgba(0,0,0,0.06)" }}>
                      <IconBox s={54}>{I.doc}</IconBox>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontSize: 22, fontWeight: 600 }}>{T(n as string)}</div>
                        <div style={{ marginTop: 8 }}><Bar p={p} w={220} /></div>
                      </div>
                      {p >= 1 && <Check s={30} />}
                    </div>
                  );
                })}
              </div>
            </div>
          </Phone>
        </Pop>
        <Pop at={19.4} x={160} y={470} center={false} from="left"><PillMark at={19.4} text="Just a few files, from your phone" /></Pop>
      </SceneH>
      <SceneH from={23.2} to={38.4}>
        <StepTag n={3} label="We create your company" at={23.25} />
        <Pop at={23.6} x={1560} y={540} from="right">
          <MediaFrame w={440} h={780} label="Our team at work"><Clip src="yt/staff_docs.mp4" start={0} at={23.2} dur={15} zoom={[1.02, 1.12]} /></MediaFrame>
        </Pop>
        <div style={{ position: "absolute", left: 160, top: 400, width: 1100, display: "flex", flexDirection: "column", gap: 20 }}>
          <RevealRow at={26.0} text="We check your company name is available" dark size={36} />
          <RevealRow at={28.1} text="We prepare all the forms" dark size={36} />
          <RevealRow at={29.6} text="We provide your company secretary" dark size={36} />
          <RevealRow at={31.5} text="Your registered address in Hong Kong" dark size={36} />
          <RevealRow at={33.7} text="We file with the Companies Registry" dark size={36} />
        </div>
        <Pop at={36.4} x={160} y={860} center={false} from="bottom"><PillMark at={36.4} text="You just review and sign" glow size={34} /></Pop>
      </SceneH>
      <SceneH from={38.4} to={45.8}>
        <StepTag n={4} label="Your company is ready" at={38.45} />
        <Pop at={38.8} x={1500} y={540} from="right">
          <MediaFrame w={480} h={800} label="A real Luminos company kit"><Clip src="yt/staff_box.mp4" start={0} at={38.4} dur={8} zoom={[1.0, 1.08]} /></MediaFrame>
        </Pop>
        <div style={{ position: "absolute", left: 160, top: 420, width: 900, display: "flex", flexDirection: "column", gap: 24 }}>
          <RevealRow at={41.1} text="Your certificates" dark />
          <RevealRow at={42.6} text="Your company kit" dark />
          <RevealRow at={43.7} text="Help to open your business account" dark />
        </div>
      </SceneH>
      <SceneH from={45.8} to={50.4}>
        <AbsoluteFill style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 30, paddingBottom: 80 }}>
          <KHead at={45.85} size={96} align="center" words={["You", "focus", "on", "your", "business."]} />
          <KHead at={48.3} size={96} align="center" words={["We", "handle", "the", { w: "paperwork.", hl: true }]} />
        </AbsoluteFill>
      </SceneH>
    </>
  );
};

/* ======================= C04 DOCUMENTS ======================= */
export const C04: React.FC = () => (
  <>
    <SceneH from={0.25} to={5.6}>
      <HeadBlock at={0} eyebrow="WHAT YOU SEND US" words={["What", "documents", "do", "you", { w: "need?", hl: true }]} size={110} y={260} />
      <Pop at={2.6} x={160} y={620} center={false} from="bottom"><PillMark at={2.6} text="3 things per director and shareholder" glow /></Pop>
    </SceneH>
    <SceneH from={5.6} to={22.5}>
      <div style={{ position: "absolute", left: 160, top: 150 }}><Eyebrow at={5.65}>3 DOCUMENTS · THAT'S ALL</Eyebrow></div>
      <Pop at={5.7} x={420} y={560}><DocCard at={5.7} icon={<IconBox>{I.passport}</IconBox>} title="1. Passport" lines={["Clear colour scan", "All four corners visible"]} /></Pop>
      <Pop at={10.5} x={960} y={560}><DocCard at={10.5} icon={<IconBox>{I.home}</IconBox>} title="2. Proof of address" lines={["Less than 3 months old", "Bank statement or utility bill"]} /></Pop>
      <Pop at={16.6} x={1500} y={560}><DocCard at={16.6} icon={<IconBox>{I.note}</IconBox>} title="3. Your business" lines={["What you sell", "Who you sell to", "Where your suppliers are"]} /></Pop>
    </SceneH>
    <SceneH from={22.5} to={37.1}>
      <HeadBlock at={22.55} words={["Then,", { w: "3 choices.", hl: true }]} size={90} y={150} />
      <div style={{ position: "absolute", left: 160, top: 370, display: "flex", gap: 30 }}>
        {[[I.name, "Company name", "+ 1 or 2 backups", 24.2], [I.pie, "Who owns the shares", "100% you, or with partners", 26.7], [I.person, "Who is director", "Any nationality, 18+", 28.2]].map(([icon, ti, sub, a]) => (
          <Pop key={ti as string} at={a as number} x={0} y={0} inline>
            <Card style={{ width: 500, padding: "34px 38px", display: "flex", flexDirection: "column", gap: 16 }}>
              <IconBox>{icon as React.ReactNode}</IconBox>
              <div style={{ fontSize: 40, fontWeight: 600, letterSpacing: "-0.03em" }}>{T(ti as string)}</div>
              <div style={{ fontSize: 26, color: B.muted, fontWeight: 500 }}>{T(sub as string)}</div>
            </Card>
          </Pop>
        ))}
      </div>
      <div style={{ position: "absolute", left: 160, top: 760, display: "flex", gap: 24 }}>
        <Pop at={29.8} x={0} y={0} inline from="bottom"><PillMark at={29.8} text="You can be alone" glow size={34} /></Pop>
        <Pop at={34.6} x={0} y={0} inline from="bottom"><PillMark at={34.6} text="No minimum capital to deposit" size={34} /></Pop>
      </div>
    </SceneH>
    <SceneH from={37.1} to={41.7}>
      <Pop at={37.2} x={520} y={520} from="left">
        <MediaFrame w={460} h={800} label="We check every file"><Clip src="yt/docs_read.mp4" start={0} at={37.1} dur={4.6} zoom={[1.0, 1.06]} /></MediaFrame>
      </Pop>
      <HeadBlock at={37.9} words={["Something", "missing?", "We", "tell", "you", { w: "right", hl: true }, { w: "away.", hl: true }]} size={84} x={880} y={330} w={900} />
    </SceneH>
  </>
);

/* ======================= C05 TIMELINE ======================= */
export const C05: React.FC = () => {
  const { t } = useT();
  return (
    <>
      <SceneH from={0.25} to={8.9}>
        <HeadBlock at={0} eyebrow="TIMELINE" words={["How", "long", "does", "it", { w: "take?", hl: true }]} size={110} y={190} />
        <Pop at={3.6} x={160} y={500} center={false} from="left">
          <Card style={{ width: 1100, padding: "38px 46px", display: "flex", gap: 30, alignItems: "center" }}>
            <IconBox s={110}>{I.clock}</IconBox>
            <div style={{ flex: 1 }}>
              <Small>HONG KONG COMPANIES REGISTRY</Small>
              <div style={{ fontSize: 40, fontWeight: 600, letterSpacing: "-0.02em", marginTop: 6 }}>{T("A simple electronic application")}</div>
            </div>
            <div style={{ fontSize: 66, fontWeight: 600, letterSpacing: "-0.04em", ...hl, opacity: prog(t, 7.8, 8.2) }}>{T("≈ 1 hour")}</div>
          </Card>
        </Pop>
      </SceneH>
      <SceneH from={8.9} to={17.7}>
        <HeadBlock at={8.95} words={["In", "practice,", "it", "depends", "on", { w: "your file.", hl: true }]} size={80} y={160} />
        <div style={{ position: "absolute", left: 160, right: 160, top: 470 }}>
          <div style={{ height: 6, borderRadius: 3, background: "rgba(255,255,255,0.12)" }} />
          <div style={{ position: "absolute", top: 0, left: 0, height: 6, borderRadius: 3, width: `${prog(t, 11.8, 16.4) * 100}%`, background: `linear-gradient(90deg, ${B.red}, ${B.pink})`, boxShadow: "0 0 16px rgba(211,9,50,0.8)" }} />
          {[["Prepare documents", 11.8, 0.05], ["Check", 13.0, 0.38], ["Sign", 13.9, 0.66], ["Company created", 15.3, 0.98]].map(([l, a, x]) => {
            const p = prog(t, a as number, (a as number) + 0.4);
            return (
              <div key={l as string} style={{ position: "absolute", left: `${(x as number) * 100}%`, top: -27, transform: `translateX(-50%) scale(${0.6 + 0.4 * p})`, opacity: p, display: "flex", flexDirection: "column", alignItems: "center", gap: 18, fontFamily: F }}>
                <div style={{ width: 60, height: 60, borderRadius: 30, background: B.red, display: "grid", placeItems: "center", boxShadow: "0 0 30px rgba(211,9,50,0.7)" }}><Check s={34} c="#fff" /></div>
                <div style={{ fontSize: 30, fontWeight: 600, color: B.white, whiteSpace: "nowrap" }}>{T(l as string)}</div>
              </div>
            );
          })}
        </div>
        <Pop at={15.8} x={960} y={760} from="bottom"><PillMark at={15.8} text="Often just a few days" glow size={44} /></Pop>
      </SceneH>
      <SceneH from={17.7} to={21.4}>
        <Pop at={17.75} x={960} y={480} from="scale">
          <Card style={{ width: 1080, padding: "56px 64px", display: "flex", flexDirection: "column", gap: 22 }}>
            <div style={{ fontSize: 44, color: "#F5B301", letterSpacing: 6 }}>★★★★★</div>
            <div style={{ fontSize: 66, fontWeight: 600, letterSpacing: "-0.035em", lineHeight: 1.1 }}><R s="“Company opened in [5 days]. Excellent follow-up.”" /></div>
            <div style={{ fontSize: 28, color: B.muted, fontWeight: 500 }}>{T("A Luminos client · review translated from French")}</div>
          </Card>
        </Pop>
      </SceneH>
      <SceneH from={21.4} to={28.6}>
        <HeadBlock at={21.45} words={["We", "confirm", "your", { w: "exact", hl: true }, { w: "timeline.", hl: true }]} size={80} y={160} w={900} />
        <Pop at={25.4} x={160} y={560} center={false} from="left"><PillMark at={25.4} text="Follow every stage live" size={36} /></Pop>
        <Pop at={22.2} x={1400} y={540} from="right">
          <Phone w={440} h={800}>
            <div style={{ padding: "60px 28px 0" }}>
              <Small>CLIENT PORTAL</Small>
              <div style={{ fontSize: 32, fontWeight: 600, marginTop: 8, letterSpacing: "-0.02em" }}>{T("Your company")}</div>
              <div style={{ display: "flex", flexDirection: "column", gap: 16, marginTop: 30 }}>
                {[["Documents received", 23.0], ["Documents checked", 24.4], ["Forms signed", 25.8], ["Filed with the Registry", 26.9], ["Company incorporated", 27.9]].map(([n, a]) => {
                  const on = t >= (a as number);
                  return (
                    <div key={n as string} style={{ display: "flex", gap: 14, alignItems: "center", background: B.white, padding: "16px 18px", borderRadius: 16, opacity: on ? 1 : 0.45 }}>
                      <div style={{ width: 34, height: 34, borderRadius: 17, background: on ? B.red : "#E2E8F2", display: "grid", placeItems: "center" }}>{on && <Check s={22} c="#fff" />}</div>
                      <div style={{ fontSize: 22, fontWeight: 600 }}>{T(n as string)}</div>
                    </div>
                  );
                })}
              </div>
            </div>
          </Phone>
        </Pop>
      </SceneH>
      <SceneH from={28.6} to={34.8}>
        <Pop at={28.7} x={960} y={460} from="scale">
          <Card style={{ width: 1180, padding: "48px 56px", display: "flex", gap: 34, alignItems: "center" }}>
            <IconBox s={120}>{I.bank}</IconBox>
            <div>
              <Small color={B.red}>GOOD TO KNOW</Small>
              <div style={{ fontSize: 50, fontWeight: 600, letterSpacing: "-0.03em", lineHeight: 1.1, marginTop: 8 }}><R s="Your business account is a [separate step], decided by the bank." /></div>
            </div>
          </Card>
        </Pop>
      </SceneH>
    </>
  );
};

/* ======================= C06 WHAT YOU RECEIVE ======================= */
export const C06: React.FC = () => {
  const { t } = useT();
  const stamp = useSpr(15.5, { damping: 10, stiffness: 220 });
  return (
    <>
      <SceneH from={0.25} to={14.1}>
        <Pop at={0} x={480} y={520} from="left">
          <MediaFrame w={470} h={820} label="A real Luminos company kit"><Clip src="yt/staff_book.mp4" start={0} at={-0.4} dur={4.2} zoom={[1.0, 1.06]} /></MediaFrame>
        </Pop>
        <div style={{ position: "absolute", left: 830, top: 150 }}>
          <Eyebrow at={0}>WHAT YOU RECEIVE</Eyebrow>
        </div>
        <div style={{ position: "absolute", left: 830, top: 250, width: 960 }}>
          <ListCard w={960}>
            <RevealRow at={1.6} text="Certificate of Incorporation" sub="Issued by the Companies Registry" size={38} />
            <RevealRow at={5.5} text="Business Registration Certificate" size={38} />
            <RevealRow at={7.8} text="Articles of Association" sub="The rules of your company" size={38} />
            <RevealRow at={11.1} text="Share certificates and company registers" size={38} />
          </ListCard>
        </div>
      </SceneH>
      <SceneH from={14.1} to={19.1}>
        <Pop at={14.15} x={760} y={500} from="scale">
          <MediaFrame w={1140} h={641} label="Your company seal (chop)"><Clip src="yt/kit_book.mp4" start={0} at={14.1} dur={5} zoom={[1.0, 1.08]} /></MediaFrame>
        </Pop>
        <div style={{ position: "absolute", left: 1420, top: 330, transform: `scale(${t >= 15.5 ? 2.2 - 1.2 * stamp : 0}) rotate(-12deg)`, opacity: t >= 15.5 ? 1 : 0 }}>
          <div style={{ width: 300, height: 300, borderRadius: 150, border: `10px solid ${B.red}`, display: "grid", placeItems: "center", color: B.red, fontFamily: F, fontSize: 40, fontWeight: 700, textAlign: "center", lineHeight: 1.1, background: "rgba(255,255,255,0.92)", boxShadow: "0 20px 50px rgba(0,0,0,0.4)" }}>
            <div>COMPANY<br />SEAL<br /><span style={{ fontFamily: "'Luminos Han', sans-serif", fontSize: 44 }}>公司印章</span></div>
          </div>
        </div>
        <Pop at={16.5} x={1570} y={760} from="bottom"><div style={{ fontFamily: F, fontSize: 30, color: "#C9D2E3", fontWeight: 500, width: 420, textAlign: "center" }}>{T("Still used in Asia to sign some documents")}</div></Pop>
      </SceneH>
      <SceneH from={19.1} to={28.1}>
        <Pop at={19.15} x={480} y={520} from="left">
          <MediaFrame w={470} h={820} label="Prepared by our team"><Clip src="yt/staff_box.mp4" start={4} at={19.1} dur={6} zoom={[1.0, 1.06]} /></MediaFrame>
        </Pop>
        <HeadBlock at={19.2} words={["A", "real", "company", "kit,", "prepared", "by", { w: "our", hl: true }, { w: "team.", hl: true }]} size={78} x={830} y={200} w={980} />
        <Pop at={22.4} x={830} y={560} center={false} from="right">
          <Card style={{ width: 880, padding: "34px 40px", display: "flex", gap: 26, alignItems: "center" }}>
            <IconBox>{I.laptop}</IconBox>
            <div>
              <div style={{ fontSize: 36, fontWeight: 600, letterSpacing: "-0.02em" }}>{T("Digital copies in your client portal")}</div>
              <div style={{ fontSize: 26, color: B.muted, fontWeight: 500, marginTop: 4 }}>{T("Start working right away")}</div>
            </div>
          </Card>
        </Pop>
      </SceneH>
    </>
  );
};

/* ======================= C07 BUSINESS ACCOUNT ======================= */
export const C07: React.FC = () => {
  const { t } = useT();
  return (
    <>
      <SceneH from={0.25} to={10.7}>
        <HeadBlock at={0} eyebrow="STEP AFTER INCORPORATION" words={["Your", { w: "business", hl: true }, { w: "account.", hl: true }]} size={100} y={160} w={1000} />
        <div style={{ position: "absolute", left: 160, top: 470, display: "flex", flexDirection: "column", gap: 22 }}>
          <Pop at={5.2} x={0} y={0} inline from="left"><div style={{ display: "flex", alignItems: "center", gap: 16 }}><PillMark at={5.2} text="Airwallex" size={38} /><span style={{ fontFamily: F, fontSize: 26, color: B.pink, fontWeight: 600 }}>{T("our partner")}</span></div></Pop>
          <Pop at={7.1} x={0} y={0} inline from="left"><PillMark at={7.1} text="Wise" size={38} /></Pop>
          <Pop at={8.6} x={0} y={0} inline from="left"><PillMark at={8.6} text="Traditional Hong Kong banks" size={38} /></Pop>
        </div>
        <Pop at={8.8} x={1430} y={520} from="right">
          <MediaFrame w={640} h={720} label="Hong Kong banks"><Photo src="yt/hsbc.jpg" at={8.8} dur={3} kb={[1.05, 1.12]} /></MediaFrame>
        </Pop>
      </SceneH>
      <SceneH from={10.7} to={23.4}>
        <HeadBlock at={10.75} words={["The", "bank", "decides.", "It", "will", { w: "ask:", hl: true }]} size={84} y={150} />
        <div style={{ position: "absolute", left: 160, top: 360, display: "flex", gap: 24 }}>
          {[["Your activity?", 13.0], ["Your clients?", 13.8], ["Your suppliers?", 14.6]].map(([q, a]) => (
            <Pop key={q as string} at={a as number} x={0} y={0} inline><Card style={{ padding: "26px 36px", fontSize: 40, fontWeight: 600, letterSpacing: "-0.02em", display: "flex", gap: 16, alignItems: "center" }}><span style={{ width: 50, height: 50, borderRadius: 14, background: B.red, color: "#fff", display: "grid", placeItems: "center", fontSize: 30 }}>?</span>{T(q as string)}</Card></Pop>
          ))}
        </div>
        <Pop at={15.7} x={160} y={560} center={false} from="left"><PillMark at={15.7} text="A clear, real business gets approved more easily" size={36} /></Pop>
        <Pop at={19.1} x={160} y={720} center={false} from="bottom"><PillMark at={19.1} text="We prepare the application with you" glow size={38} /></Pop>
      </SceneH>
      <SceneH from={23.4} to={33.2}>
        <HeadBlock at={23.45} words={["Once", "it's", { w: "open:", hl: true }]} size={90} y={150} w={800} />
        <div style={{ position: "absolute", left: 160, top: 360, width: 780, display: "flex", flexDirection: "column", gap: 26 }}>
          <RevealRow at={24.9} text="Receive payments in several currencies" dark size={36} />
          <RevealRow at={27.0} text={<>{T("Pay your suppliers in China")} <span style={{ display: "inline-block", verticalAlign: "middle", marginLeft: 8 }}><Flag h={30} /></span></>} sub="In dollars or yuan" dark size={36} />
          <RevealRow at={30.4} text="Connect your payment tools, like Stripe" dark size={36} />
        </div>
        <Pop at={24.0} x={1400} y={540} from="right">
          <Phone w={440} h={800}>
            <div style={{ padding: "60px 26px 0" }}>
              <Small>BUSINESS ACCOUNT</Small>
              <div style={{ fontSize: 30, fontWeight: 600, marginTop: 8, letterSpacing: "-0.02em" }}>{T("Your wallets")}</div>
              <div style={{ display: "flex", flexDirection: "column", gap: 14, marginTop: 26 }}>
                {[["USD", "$", 25.2], ["EUR", "€", 25.6], ["HKD", "HK$", 25.9], ["CNY", "¥", 26.2]].map(([c, s, a]) => (
                  <div key={c as string} style={{ display: "flex", alignItems: "center", gap: 14, background: B.white, padding: "16px 18px", borderRadius: 16, opacity: prog(t, a as number, (a as number) + 0.3) }}>
                    <div style={{ width: 46, height: 46, borderRadius: 23, background: B.night, color: B.pink, display: "grid", placeItems: "center", fontWeight: 700, fontSize: 18 }}>{s as string}</div>
                    <div style={{ fontSize: 24, fontWeight: 650 }}>{c as string}</div>
                    <div style={{ marginLeft: "auto", color: B.green, fontWeight: 650, fontSize: 18 }}>{T("Active")}</div>
                  </div>
                ))}
                {t > 30.4 && <div style={{ display: "flex", alignItems: "center", gap: 12, marginTop: 8, padding: "14px 18px", borderRadius: 16, background: "#EEF0FF", fontSize: 22, fontWeight: 600 }}><Check s={26} /> {T("Stripe connected")}</div>}
              </div>
            </div>
          </Phone>
        </Pop>
      </SceneH>
    </>
  );
};

/* ======================= C08 EVERY YEAR ======================= */
export const C08: React.FC = () => (
  <>
    <SceneH from={0.25} to={12.9}>
      <HeadBlock at={0} eyebrow="AFTER THE FIRST YEAR" words={["A", "few", { w: "yearly", hl: true }, { w: "obligations.", hl: true }]} size={90} y={150} />
      <div style={{ position: "absolute", left: 160, top: 380, display: "grid", gridTemplateColumns: "780px 780px", gap: 26 }}>
        {[[I.doc, "Annual return", 5.0], [I.calendar, "Business Registration renewal", 6.2], [I.note, "Accounts + audit", 8.1], [I.shield, "Profits tax return", 9.5]].map(([icon, l, a]) => (
          <Pop key={l as string} at={a as number} x={0} y={0} inline>
            <Card style={{ padding: "30px 36px", display: "flex", gap: 24, alignItems: "center" }}><IconBox s={76}>{icon as React.ReactNode}</IconBox><div style={{ fontSize: 38, fontWeight: 600, letterSpacing: "-0.02em" }}>{T(l as string)}</div></Card>
          </Pop>
        ))}
      </div>
      <Pop at={11.1} x={1360} y={760} from="bottom"><div style={{ fontFamily: F, fontSize: 28, fontWeight: 600, color: B.pink }}>{T("↑ where the offshore claim is made")}</div></Pop>
    </SceneH>
    <SceneH from={12.9} to={25.2}>
      <Pop at={12.95} x={480} y={520} from="left">
        <MediaFrame w={470} h={820} label="The Luminos team"><Clip src="yt/wall1.mp4" start={0} at={12.9} dur={6} zoom={[1.0, 1.06]} /></MediaFrame>
      </Pop>
      <HeadBlock at={13.0} words={["You're", { w: "not", hl: true }, { w: "alone.", hl: true }]} size={90} x={830} y={170} w={960} />
      <div style={{ position: "absolute", left: 830, top: 370, width: 960, display: "flex", flexDirection: "column", gap: 24 }}>
        <RevealRow at={15.4} text="We renew your company every year" dark size={38} />
        <RevealRow at={18.0} text="Secretary and address kept in place" dark size={38} />
        <RevealRow at={20.2} text="A reminder for every deadline" dark size={38} />
      </div>
      <Pop at={22.4} x={830} y={790} center={false} from="bottom"><PillMark at={22.4} text="No surprises. No fines." glow size={38} /></Pop>
    </SceneH>
  </>
);

/* ======================= C09 FAQ ======================= */
const FAQ: [string, string, number, number][] = [
  ["Do I need to travel to Hong Kong?", "No, 100% remote", 3.2, 5.3],
  ["Can I open it alone?", "Yes, 1 person is enough", 7.6, 9.2],
  ["Is there a minimum capital?", "No minimum to deposit", 13.4, 15.1],
  ["Is offshore automatic?", "No, it depends on your business", 16.9, 18.7],
  ["Can a foreigner open one?", "Yes, any nationality, 18+", 25.9, 28.3],
];
export const C09: React.FC = () => (
  <SceneH from={0.25} to={32.2}>
    <HeadBlock at={0} eyebrow="FAQ" words={["Quick", { w: "answers.", hl: true }]} size={84} y={110} />
    <div style={{ position: "absolute", left: 160, right: 160, top: 270, display: "flex", flexDirection: "column", gap: 14 }}>
      {FAQ.map(([q, a, qa, aa]) => (
        <Pop key={q} at={qa} x={0} y={0} inline from="left">
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", width: 1600, padding: "22px 30px", borderRadius: 22, background: "rgba(255,255,255,0.06)", border: "1.5px solid rgba(255,255,255,0.14)", fontFamily: F }}>
            <div style={{ fontSize: 38, fontWeight: 600, color: B.white, letterSpacing: "-0.02em" }}>{T(q)}</div>
            <Pop at={aa} x={0} y={0} inline from="scale"><PillMark at={aa} text={a} kind={a.startsWith("No,") && q.includes("offshore") ? "no" : "yes"} size={30} glow={!q.includes("offshore")} /></Pop>
          </div>
        </Pop>
      ))}
    </div>
  </SceneH>
);

/* ======================= C10 RECAP + CTA ======================= */
export const C10_END = 31.5;
export const C10: React.FC = () => {
  const { t } = useT();
  const steps: [string, number][] = [["You tell us about your project", 1.6], ["You send 3 documents", 3.4], ["We create your company", 5.2], ["Kit + business account help", 7.5], ["We keep it in good standing", 11.1]];
  return (
    <>
      <SceneH from={0.25} to={14.5}>
        <HeadBlock at={0} eyebrow="RECAP" words={["The", "whole", { w: "journey.", hl: true }]} size={90} y={140} />
        <div style={{ position: "absolute", left: 160, top: 360, display: "flex", flexDirection: "column", gap: 20 }}>
          {steps.map(([s, a], i) => <RevealRow key={s} at={a} text={s} mark="num" n={i + 1} dark size={42} />)}
        </div>
      </SceneH>
      <SceneH from={14.5} to={17.0}>
        <AbsoluteFill style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 40, paddingBottom: 80 }}>
          {[["Simple.", 14.6], ["Remote.", 15.2], ["Done with you.", 15.8]].map(([w, a], i) => (
            <div key={w as string} style={{ fontFamily: F, fontSize: 104, fontWeight: 550, letterSpacing: "-0.045em", color: B.white, opacity: prog(t, a as number, (a as number) + 0.3), transform: `translateY(${(1 - prog(t, a as number, (a as number) + 0.4)) * 40}px)`, ...(i === 2 ? hl : {}) }}>{T(w as string)}</div>
          ))}
        </AbsoluteFill>
      </SceneH>
      <SceneH from={17.0} to={C10_END} last>
        <AbsoluteFill style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 34, paddingBottom: 100 }}>
          <Pop at={17.0} x={960} y={250} from="scale"><LogoLockup h={150} /></Pop>
          <div style={{ position: "absolute", top: 380, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
            <KHead at={17.1} size={96} align="center" words={["Ready", "to", { w: "start?", hl: true }]} />
          </div>
          <div style={{ position: "absolute", top: 560, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 30 }}>
            <Pop at={18.1} x={0} y={0} inline from="bottom">
              <div style={{ display: "inline-flex", alignItems: "center", gap: 16, background: B.red, color: B.white, padding: "26px 40px", borderRadius: 12, fontFamily: F, fontSize: 40, fontWeight: 600, boxShadow: "0 20px 50px rgba(211,9,50,0.5)" }}>WhatsApp +852 6645 5426 <Arrow s={34} /></div>
            </Pop>
            <Pop at={19.6} x={0} y={0} inline from="bottom">
              <div style={{ display: "inline-flex", alignItems: "center", gap: 16, background: B.white, color: B.ink, padding: "26px 40px", borderRadius: 12, fontFamily: F, fontSize: 40, fontWeight: 600 }}>luminoscorp.com <Arrow s={34} c={B.ink} /></div>
            </Pop>
          </div>
          <div style={{ position: "absolute", top: 730, left: 0, right: 0, textAlign: "center", fontFamily: F, fontSize: 30, color: "#AEB9CD", fontWeight: 500, opacity: prog(t, 21.5, 22) }}>{T("We look at your project and tell you exactly how it works for you.")}</div>
        </AbsoluteFill>
      </SceneH>
    </>
  );
};
