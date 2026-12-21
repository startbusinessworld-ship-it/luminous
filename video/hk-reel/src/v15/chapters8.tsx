/** YouTube #8 "Selling online with a Hong Kong company: Stripe, PayPal, Shopify, Amazon", chapters m00..m09. */
import React from "react";
import { AbsoluteFill } from "remotion";
import { Arrow, B, Card, Check, Cross, F, HKFlag, hl, KHead, LogoLockup, prog, Small, useT } from "../v14/brand";
import { Clip, MediaFrame, Pop, SceneH } from "./yt";
import { HeadBlock, I, IconBox, PillMark, RevealRow } from "./parts";
import { Chip } from "./chapters2";
import { ICONS } from "./icons6";

const Logo: React.FC<{ k: string; s?: number; tile?: boolean }> = ({ k, s = 80, tile }) => {
  if (k === "amazon") return (
    <div style={{ width: tile ? s * 1.5 : undefined, height: s * 1.5, borderRadius: s * 0.3, background: tile ? "#FF9900" : "transparent", display: "grid", placeItems: "center", padding: tile ? 0 : "0 4px" }}>
      <div style={{ fontFamily: F, fontSize: s * 0.3, fontWeight: 800, color: "#131A22", letterSpacing: "-0.02em", position: "relative" }}>amazon<div style={{ position: "absolute", left: "12%", right: "8%", bottom: -s * 0.08, height: s * 0.07, borderRadius: 9, background: tile ? "#131A22" : "#FF9900" }} /></div>
    </div>
  );
  const ic = ICONS[k];
  const svg = <svg width={s} height={s} viewBox="0 0 24 24"><path d={ic.path} fill={tile ? "#fff" : ic.hex} /></svg>;
  if (!tile) return svg;
  return <div style={{ width: s * 1.5, height: s * 1.5, borderRadius: s * 0.3, background: ic.hex, display: "grid", placeItems: "center", boxShadow: "0 20px 50px rgba(0,0,0,0.35)" }}>{svg}</div>;
};
const LogoChip: React.FC<{ k: string; name: string; size?: number }> = ({ k, name, size = 34 }) => (
  <div style={{ display: "inline-flex", alignItems: "center", gap: 14, padding: `${size * 0.4}px ${size * 0.8}px`, borderRadius: 999, background: B.white, color: B.ink, fontFamily: F, fontSize: size, fontWeight: 650, boxShadow: "0 20px 50px rgba(0,0,0,0.35)", whiteSpace: "nowrap" }}>
    {k === "amazon" ? <><div style={{ width: size * 1.1, height: size * 1.1, borderRadius: size * 0.25, background: "#FF9900", display: "grid", placeItems: "center", fontSize: size * 0.8, fontWeight: 800, color: "#131A22" }}>a</div>{name}</> : <><Logo k={k} s={size * 1.1} />{name}</>}
  </div>
);
const PlatformHead: React.FC<{ k: string; name: string; eyebrow: string }> = ({ k, name, eyebrow }) => (
  <>
    <Pop at={0.2} x={160} y={140} center={false} from="scale"><Logo k={k} s={84} tile /></Pop>
    <HeadBlock at={0.3} eyebrow={eyebrow} words={[{ w: name, hl: true }]} size={100} x={340} y={120} w={1400} />
  </>
);
const WarnCard: React.FC<{ text: string }> = ({ text }) => (
  <Card dark style={{ width: 640, padding: "26px 30px", display: "flex", alignItems: "center", gap: 20, border: `2px solid ${B.red}` }}>
    <IconBox s={68} bg="rgba(217,30,67,0.16)"><Cross s={36} /></IconBox>
    <div style={{ fontSize: 34, fontWeight: 600, letterSpacing: "-0.02em" }}>{text}</div>
  </Card>
);

/* ======================= M00 ======================= */
export const M00: React.FC = () => (
  <>
    <SceneH from={0} to={9.3} first>
      <HeadBlock at={-1} words={["Sell", "online", "to", "the", { w: "whole world", hl: true }]} size={96} y={150} />
      <Pop at={-0.6} x={160} y={310} center={false} from="left"><Chip dark size={32}>{I.globe} Customers everywhere</Chip></Pop>
      <div style={{ position: "absolute", left: 160, top: 450, display: "flex", flexDirection: "column", gap: 22 }}>
        <Pop at={4.9} x={0} y={0} inline from="left"><WarnCard text="Stripe isn't available in your country" /></Pop>
        <Pop at={6.6} x={0} y={0} inline from="left"><WarnCard text="Payment accounts keep getting limited" /></Pop>
      </div>
      <Pop at={0.8} x={1450} y={560} from="right">
        <Card style={{ width: 520, padding: "34px 36px", display: "flex", flexDirection: "column", gap: 18 }}>
          <div style={{ fontSize: 22, fontWeight: 650, letterSpacing: "0.12em", color: B.muted }}>CHECKOUT</div>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 32, fontWeight: 600 }}><span>Order #1042</span><span style={{ color: B.muted }}>SAMPLE</span></div>
          <div style={{ height: 70, borderRadius: 14, background: "#F1F4FA", display: "flex", alignItems: "center", padding: "0 22px", gap: 14, fontSize: 28, fontWeight: 600, color: B.muted }}>{I.bank} •••• •••• •••• 4242</div>
          <div style={{ height: 70, borderRadius: 14, background: B.red, color: B.white, display: "grid", placeItems: "center", fontSize: 30, fontWeight: 650 }}>Pay now</div>
        </Card>
      </Pop>
    </SceneH>
    <SceneH from={9.3} to={16.0}>
      <AbsoluteFill style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 44, paddingBottom: 150 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 26 }}><Pop at={9.4} x={0} y={0} inline from="scale"><HKFlag h={84} /></Pop><KHead at={9.5} size={90} words={["A", "Hong Kong", "company", "can", { w: "open doors.", hl: true }]} /></div>
        <div style={{ display: "flex", gap: 24 }}>
          {([["stripe", "Stripe", 12.7], ["paypal", "PayPal", 13.4], ["shopify", "Shopify", 14.1], ["amazon", "Amazon", 14.8]] as [string, string, number][]).map(([k, n, a]) => <Pop key={k} at={a} x={0} y={0} inline from="bottom"><LogoChip k={k} name={n} size={40} /></Pop>)}
        </div>
      </AbsoluteFill>
    </SceneH>
  </>
);

/* ======================= M01 WHY HK ======================= */
export const M01: React.FC = () => (
  <SceneH from={0.25} to={14.0}>
    <HeadBlock at={0.3} eyebrow="WHY HONG KONG" words={["Why", { w: "Hong Kong?", hl: true }]} size={96} y={120} />
    <div style={{ position: "absolute", left: 160, top: 360, display: "flex", flexDirection: "column", gap: 24 }}>
      <RevealRow at={1.6} text="International business hub" dark size={42} />
      <RevealRow at={4.0} text="Simple, well-known legal system" dark size={42} />
      <RevealRow at={6.7} text="Big platforms work with Hong Kong businesses" dark size={42} />
      <RevealRow at={11.5} text="You don't need to live there" dark size={42} />
    </div>
    <Pop at={0.6} x={1560} y={360} from="scale"><HKFlag h={150} /></Pop>
    <div style={{ position: "absolute", left: 1330, top: 520, display: "flex", flexDirection: "column", gap: 16, alignItems: "flex-start" }}>
      {([["stripe", "Stripe", 7.3], ["paypal", "PayPal", 7.7], ["shopify", "Shopify", 8.1], ["amazon", "Amazon", 8.5]] as [string, string, number][]).map(([k, n, a]) => <Pop key={k} at={a} x={0} y={0} inline from="right"><LogoChip k={k} name={n} size={30} /></Pop>)}
    </div>
  </SceneH>
);

/* ======================= M02 STRIPE ======================= */
export const M02: React.FC = () => (
  <>
    <SceneH from={0.25} to={9.0}>
      <PlatformHead k="stripe" name="Stripe" eyebrow="PLATFORM 1 / 4" />
      <Pop at={1.0} x={160} y={340} center={false} from="left"><Chip dark size={34}><HKFlag h={34} /> Apply as a Hong Kong business</Chip></Pop>
      <div style={{ position: "absolute", left: 160, top: 480, display: "flex", gap: 20 }}>
        {([["Card payments", 5.2], ["Apple Pay", 6.2], ["Google Pay", 7.1], ["Subscriptions", 8.1]] as [string, number][]).map(([s, a]) => <Pop key={s} at={a} x={0} y={0} inline><Chip size={36}><Check s={34} />{s}</Chip></Pop>)}
      </div>
    </SceneH>
    <SceneH from={9.0} to={23.3}>
      <HeadBlock at={9.1} eyebrow="STRIPE" words={["Stripe", { w: "reviews", hl: true }, { w: "every", hl: true }, "application"]} size={80} y={120} />
      <Pop at={11.8} x={160} y={330} center={false} from="bottom">
        <Card style={{ width: 960, padding: "32px 40px", display: "flex", flexDirection: "column", gap: 20 }}>
          <div style={{ fontSize: 22, fontWeight: 650, letterSpacing: "0.12em", color: B.muted }}>WHAT IT ASKS FOR</div>
          <RevealRow at={12.6} text="Your company documents" size={38} />
          <RevealRow at={13.9} text="A working website" size={38} />
          <RevealRow at={15.2} text="A Hong Kong bank account in the company's name" size={38} />
        </Card>
      </Pop>
      <Pop at={18.2} x={1500} y={520} from="right">
        <Card dark style={{ width: 560, padding: "30px 34px", display: "flex", flexDirection: "column", gap: 14, border: "2px solid rgba(255,255,255,0.25)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}><IconBox s={64} bg="rgba(217,30,67,0.16)">{I.globe}</IconBox><div style={{ fontSize: 32, fontWeight: 600 }}>Running it from abroad?</div></div>
          <div style={{ fontSize: 27, fontWeight: 500, color: "#AEB9CD", lineHeight: 1.35 }}>Read Stripe's requirements carefully before you start.</div>
        </Card>
      </Pop>
    </SceneH>
  </>
);

/* ======================= M03 PAYPAL ======================= */
export const M03: React.FC = () => {
  const { t } = useT();
  return (
    <SceneH from={0.25} to={14.8}>
      <PlatformHead k="paypal" name="PayPal" eyebrow="PLATFORM 2 / 4" />
      <div style={{ position: "absolute", left: 160, top: 360, display: "flex", flexDirection: "column", gap: 24 }}>
        <RevealRow at={1.3} text="Business account, exact company name" dark size={40} />
        <RevealRow at={6.3} text="Send invoices" dark size={40} />
        <RevealRow at={7.6} text="Or PayPal at checkout" dark size={40} />
        <RevealRow at={12.6} text="Withdraw to your company account" dark size={40} />
      </div>
      <Pop at={6.3} x={1450} y={540} from="right">
        <Card style={{ width: 560, padding: "32px 36px", display: "flex", flexDirection: "column", gap: 16 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}><div style={{ fontSize: 22, fontWeight: 650, letterSpacing: "0.12em", color: B.muted }}>INVOICE · SAMPLE</div><Logo k="paypal" s={40} /></div>
          <div style={{ fontSize: 32, fontWeight: 650 }}>SAMPLE Trading Limited</div>
          <div style={{ fontSize: 25, color: B.muted, fontWeight: 500 }}>Hong Kong company</div>
          {["12 × leather bags", "Shipping"].map((l) => <div key={l} style={{ display: "flex", justifyContent: "space-between", fontSize: 26, fontWeight: 500, borderTop: "1px solid #E7ECF4", paddingTop: 12 }}><span>{l}</span><span style={{ color: B.muted }}>···</span></div>)}
          <div style={{ height: 64, borderRadius: 32, background: "#FFC439", display: "grid", placeItems: "center", fontSize: 28, fontWeight: 700, color: "#003087", opacity: prog(t, 10.2, 10.6) }}>Pay with PayPal</div>
        </Card>
      </Pop>
    </SceneH>
  );
};

/* ======================= M04 SHOPIFY ======================= */
export const M04: React.FC = () => (
  <SceneH from={0.25} to={9.9}>
    <PlatformHead k="shopify" name="Shopify" eyebrow="PLATFORM 3 / 4" />
    <div style={{ position: "absolute", left: 160, top: 340, display: "flex", gap: 18 }}>
      {([["Your store", 1.2], ["Your brand", 1.9], ["Your domain", 2.6]] as [string, number][]).map(([s, a]) => <Pop key={s} at={a} x={0} y={0} inline><Chip size={36}><Check s={34} />{s}</Chip></Pop>)}
    </div>
    <div style={{ position: "absolute", left: 160, top: 480, display: "flex", flexDirection: "column", gap: 24 }}>
      <RevealRow at={3.6} text="Seller: your Hong Kong company" dark size={40} />
      <RevealRow at={7.0} text="Connect a payment provider" dark size={40} />
      <RevealRow at={8.5} text="Sell worldwide" dark size={40} />
    </div>
    <Pop at={1.2} x={1450} y={560} from="right">
      <div style={{ width: 600, borderRadius: 22, overflow: "hidden", background: B.white, boxShadow: "0 40px 90px rgba(0,0,0,0.5)", fontFamily: F }}>
        <div style={{ height: 52, background: "#E9EDF4", display: "flex", alignItems: "center", gap: 10, padding: "0 18px" }}>
          {["#FF5F57", "#FEBC2E", "#28C840"].map((c) => <span key={c} style={{ width: 14, height: 14, borderRadius: 7, background: c }} />)}
          <div style={{ marginLeft: 14, flex: 1, height: 32, borderRadius: 16, background: B.white, fontSize: 19, color: B.muted, display: "flex", alignItems: "center", padding: "0 16px" }}>yourbrand.com</div>
        </div>
        <div style={{ padding: 24, display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 16 }}>
          {[0, 1, 2, 3, 4, 5].map((i) => <div key={i} style={{ height: 120, borderRadius: 14, background: i % 2 ? "#F4E6EA" : "#EEF2F8" }} />)}
        </div>
        <div style={{ padding: "0 24px 24px", display: "flex", alignItems: "center", gap: 12, fontSize: 22, fontWeight: 600, color: B.muted }}><Logo k="shopify" s={30} />Powered by Shopify · SAMPLE</div>
      </div>
    </Pop>
  </SceneH>
);

/* ======================= M05 AMAZON ======================= */
export const M05: React.FC = () => (
  <SceneH from={0.25} to={12.2}>
    <PlatformHead k="amazon" name="Amazon & marketplaces" eyebrow="PLATFORM 4 / 4" />
    <div style={{ position: "absolute", left: 160, top: 360, display: "flex", flexDirection: "column", gap: 24 }}>
      <RevealRow at={2.6} text="Many sellers register with a Hong Kong company" dark size={40} />
      <RevealRow at={6.0} text="Identity verification" dark size={40} />
      <RevealRow at={7.5} text="Business verification" dark size={40} />
    </div>
    <Pop at={9.0} x={160} y={720} center={false}><PillMark at={9.0} text="Clean, consistent documents" glow size={38} /></Pop>
  </SceneH>
);

/* ======================= M06 BUSINESS ACCOUNT ======================= */
export const M06: React.FC = () => {
  const { t } = useT();
  const line = (a: number) => prog(t, a, a + 0.5);
  return (
    <SceneH from={0.25} to={15.5}>
      <HeadBlock at={0.3} eyebrow="THE KEY" words={["A", "real", { w: "business account", hl: true }]} size={88} y={110} />
      <div style={{ position: "absolute", left: 160, top: 330, display: "flex", flexDirection: "column", gap: 16 }}>
        {([["stripe", "Stripe", 3.6], ["paypal", "PayPal", 3.9], ["shopify", "Shopify", 4.2], ["amazon", "Amazon", 4.5]] as [string, string, number][]).map(([k, n, a]) => <Pop key={k} at={a} x={0} y={0} inline from="left"><LogoChip k={k} name={n} size={30} /></Pop>)}
      </div>
      <div style={{ position: "absolute", left: 520, top: 520, width: 230 * line(5.0), height: 4, background: B.red, boxShadow: "0 0 14px rgba(211,9,50,0.8)" }} />
      <Pop at={6.0} x={960} y={540} from="scale">
        <Card style={{ width: 400, padding: "32px 34px", display: "flex", flexDirection: "column", gap: 12, alignItems: "flex-start" }}>
          <IconBox>{I.bank}</IconBox>
          <div style={{ fontSize: 38, fontWeight: 600, letterSpacing: "-0.02em", lineHeight: 1.1 }}>Business account</div>
          <div style={{ fontSize: 24, fontWeight: 500, color: B.muted }}>in your company's name</div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 6 }}>
            {["USD", "EUR", "HKD", "CNY"].map((c, i) => <div key={c} style={{ padding: "6px 12px", borderRadius: 8, background: "#FFF1F4", color: B.red, fontSize: 22, fontWeight: 700, opacity: prog(t, 12.2 + i * 0.15, 12.5 + i * 0.15) }}>{c}</div>)}
          </div>
        </Card>
      </Pop>
      <div style={{ position: "absolute", left: 1170, top: 520, width: 200 * line(9.9), height: 4, background: B.red, boxShadow: "0 0 14px rgba(211,9,50,0.8)" }} />
      <div style={{ position: "absolute", left: 1400, top: 400, display: "flex", flexDirection: "column", gap: 20 }}>
        <Pop at={9.9} x={0} y={0} inline from="right"><Chip size={34}>{I.doc} Pay suppliers</Chip></Pop>
        <Pop at={11.3} x={0} y={0} inline from="right"><Chip size={34}>{I.globe} Pay your ads</Chip></Pop>
      </div>
      <Pop at={13.7} x={960} y={830} from="bottom"><PillMark at={13.7} text="Business only" glow size={36} /></Pop>
    </SceneH>
  );
};

/* ======================= M07 THREE RULES ======================= */
const Rule: React.FC<{ at: number; n: string; title: string; sub: string }> = ({ at, n, title, sub }) => (
  <Pop at={at} x={0} y={0} inline from="bottom">
    <Card style={{ width: 500, minHeight: 300, padding: "34px 38px", display: "flex", flexDirection: "column", gap: 14 }}>
      <div style={{ fontSize: 84, fontWeight: 600, letterSpacing: "-0.05em", lineHeight: 1, ...hl, alignSelf: "flex-start", paddingRight: 8 }}>{n}</div>
      <div style={{ fontSize: 38, fontWeight: 600, letterSpacing: "-0.025em", lineHeight: 1.12 }}>{title}</div>
      <div style={{ fontSize: 25, fontWeight: 500, color: B.muted, lineHeight: 1.3 }}>{sub}</div>
    </Card>
  </Pop>
);
export const M07: React.FC = () => (
  <SceneH from={0.25} to={19.0}>
    <HeadBlock at={0.3} eyebrow="KEEP YOUR ACCOUNTS SAFE" words={["Three", { w: "rules", hl: true }]} size={92} y={110} />
    <div style={{ position: "absolute", left: 160, top: 330, display: "flex", gap: 30 }}>
      <Rule at={2.6} n="1" title="Be clear about what you sell" sub="on your website and in your applications" />
      <Rule at={7.0} n="2" title="Same company name everywhere" sub="certificates, bank, platforms" />
      <Rule at={10.1} n="3" title="Deliver, and answer disputes fast" sub="what you promise is what they get" />
    </div>
    <Pop at={14.2} x={160} y={730} center={false}><Chip dark size={32}>Each platform decides on its own · a clean file makes the difference</Chip></Pop>
  </SceneH>
);

/* ======================= M08 LUMINOS ======================= */
export const M08: React.FC = () => (
  <SceneH from={0.25} to={12.7}>
    <HeadBlock at={0.3} eyebrow="WITH LUMINOS" words={["Set", "up", "once.", { w: "Sell", hl: true }, { w: "everywhere.", hl: true }]} size={84} y={110} />
    <div style={{ position: "absolute", left: 160, top: 320, display: "flex", flexDirection: "column", gap: 22 }}>
      <RevealRow at={1.0} text="Hong Kong company, set up remotely" dark size={40} />
      <RevealRow at={3.7} text="Clean, consistent documents" dark size={40} />
      <RevealRow at={6.2} text="Help opening your business account" dark size={40} />
    </div>
    <div style={{ position: "absolute", left: 160, top: 640, display: "flex", gap: 16 }}>
      {([["stripe", "Stripe", 8.8], ["paypal", "PayPal", 9.1], ["shopify", "Shopify", 9.4], ["amazon", "Amazon", 9.7]] as [string, string, number][]).map(([k, n, a]) => <Pop key={k} at={a} x={0} y={0} inline from="bottom"><LogoChip k={k} name={n} size={28} /></Pop>)}
    </div>
    <Pop at={11.2} x={160} y={780} center={false}><PillMark at={11.2} text="You focus on selling" glow size={34} /></Pop>
    <Pop at={0.6} x={1530} y={520} from="right">
      <MediaFrame w={460} h={600} label="Luminos team">
        <Clip src="yt/staff_box.mp4" start={0} at={0.6} zoom={[1.02, 1.08]} dur={12} />
      </MediaFrame>
    </Pop>
  </SceneH>
);

/* ======================= M09 CTA ======================= */
export const M09_END = 11.4;
export const M09: React.FC = () => {
  const { t } = useT();
  return (
    <SceneH from={0.25} to={M09_END} last>
      <AbsoluteFill>
        <Pop at={0.3} x={960} y={230} from="scale"><LogoLockup h={140} /></Pop>
        <div style={{ position: "absolute", top: 350, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
          <KHead at={0.3} size={84} align="center" words={["Sell", "online", "with", "a", { w: "Hong Kong company", hl: true }]} />
        </div>
        <div style={{ position: "absolute", top: 560, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 30 }}>
          <Pop at={3.3} x={0} y={0} inline from="bottom">
            <div style={{ display: "inline-flex", alignItems: "center", gap: 16, background: B.red, color: B.white, padding: "26px 40px", borderRadius: 12, fontFamily: F, fontSize: 40, fontWeight: 600, boxShadow: "0 20px 50px rgba(211,9,50,0.5)" }}>WhatsApp +852 6645 5426 <Arrow s={34} /></div>
          </Pop>
          <Pop at={5.3} x={0} y={0} inline from="bottom">
            <div style={{ display: "inline-flex", alignItems: "center", gap: 16, background: B.white, color: B.ink, padding: "26px 40px", borderRadius: 12, fontFamily: F, fontSize: 40, fontWeight: 600 }}>luminoscorp.com <Arrow s={34} c={B.ink} /></div>
          </Pop>
        </div>
        <div style={{ position: "absolute", top: 730, left: 0, right: 0, textAlign: "center", fontFamily: F, fontSize: 30, color: "#AEB9CD", fontWeight: 500, opacity: prog(t, 7.9, 8.4) }}>We'll tell you honestly if it fits your project.</div>
        <div style={{ position: "absolute", top: 800, left: 0, right: 0, textAlign: "center", fontFamily: F, fontSize: 20, color: "#7F8BA3", fontWeight: 500, opacity: prog(t, 7.9, 8.4) }}>Each platform approves accounts itself. Luminos is not affiliated with Stripe, PayPal, Shopify or Amazon.</div>
      </AbsoluteFill>
    </SceneH>
  );
};
