import React from "react";
import { AbsoluteFill, interpolate } from "remotion";
import { B, Card, Check, clamp, Cross, Eyebrow, F, HKFlag, KHead, prog, Small, useSpr, useT } from "../v4/brand";
import { USFlag, EUFlag, UAEFlag, Arrive, Gap, hlSpan, makeTiming, Pill, ReelDef, ReelShell, Row, SceneCTA, SceneLuminos, Strike, Top } from "./lib";
import { WORDS2 } from "./words2";

const T = makeTiming(WORDS2);
const { at, aa } = T;
export const REEL2_S = 38.2;

const STRIPE = "#635BFF";
const PP = "#003087";

const StripeMark: React.FC<{ size?: number; color?: string }> = ({ size = 44, color = STRIPE }) => (
  <span style={{ fontFamily: F, fontWeight: 700, fontSize: size, letterSpacing: "-0.04em", color }}>stripe</span>
);
const PayPalMark: React.FC<{ size?: number }> = ({ size = 44 }) => (
  <span style={{ fontFamily: F, fontWeight: 700, fontStyle: "italic", fontSize: size, letterSpacing: "-0.03em" }}><span style={{ color: PP }}>Pay</span><span style={{ color: "#009CDE" }}>Pal</span></span>
);
const CardIcon: React.FC<{ s?: number }> = ({ s = 56 }) => (
  <svg width={s * 1.4} height={s} viewBox="0 0 42 30"><rect width={42} height={30} rx={5} fill={B.ink} /><rect y={7} width={42} height={5} fill="#3A4560" /><circle cx={30} cy={21} r={4} fill="#EB001B" /><circle cx={35} cy={21} r={4} fill="#F79E1B" opacity={0.9} /></svg>
);

/* Sell online with cards / Apple Pay / PayPal */
const SSell: React.FC = () => {
  const chip = (a: number, y: number, node: React.ReactNode, label: string) => (
    <Arrive at={a} y={y} from="right">
      <Card style={{ width: 820, padding: "26px 36px", display: "flex", alignItems: "center", gap: 28 }}>
        <div style={{ width: 150, display: "flex", justifyContent: "center" }}>{node}</div>
        <div style={{ fontSize: 40, fontWeight: 600, letterSpacing: "-0.02em" }}>{label}</div>
        <div style={{ marginLeft: "auto" }}><Check s={40} /></div>
      </Card>
    </Arrive>
  );
  return (
    <AbsoluteFill>
      <Top>
        <Eyebrow at={0.05}>SELLING ONLINE</Eyebrow>
        <Gap />
        <KHead at={0.1} size={108} words={["You'd", "like", "to", "sell", { w: "online.", hl: true }]} />
      </Top>
      {chip(at("card"), 720, <CardIcon />, "Card payments")}
      {chip(at("Apple"), 900, <span style={{ fontFamily: F, fontWeight: 600, fontSize: 34, background: "#000", color: "#fff", borderRadius: 12, padding: "10px 18px" }}>Apple Pay</span>, "Apple Pay")}
      {chip(at("PayPal…"), 1080, <PayPalMark />, "PayPal")}
    </AbsoluteFill>
  );
};

/* Stripe not available */
const SStripeNo: React.FC = () => {
  const { t } = useT();
  const s = at("but");
  const err = at("available");
  const shake = t > err && t < err + 0.4 ? Math.sin((t - err) * 60) * 14 * (1 - (t - err) / 0.4) : 0;
  return (
    <AbsoluteFill>
      <Top>
        <KHead at={s} size={112} words={[{ w: "Stripe?", hl: true }, "Not", "in", "your", "country."]} />
      </Top>
      <Arrive at={s + 0.3} y={760}>
        <div style={{ transform: `translateX(${shake}px)` }}>
          <Card style={{ width: 860, padding: "36px 44px" }}>
            <StripeMark size={58} />
            <div style={{ fontSize: 36, fontWeight: 600, marginTop: 16 }}>Create your account</div>
            <Small style={{ marginTop: 26 }}>COUNTRY</Small>
            <div style={{ marginTop: 10, border: `2.5px solid ${t > err ? B.red : B.line}`, borderRadius: 14, padding: "18px 22px", fontSize: 34, fontWeight: 550, display: "flex", justifyContent: "space-between" }}>
              <span>Your country</span><span style={{ color: B.muted }}>▾</span>
            </div>
            <div style={{ marginTop: 16, display: "flex", alignItems: "center", gap: 12, fontSize: 30, fontWeight: 600, color: B.red, opacity: prog(t, err, err + 0.25) }}>
              <Cross s={30} /> Stripe is not available in your country.
            </div>
          </Card>
        </div>
      </Arrive>
    </AbsoluteFill>
  );
};

/* Friends' links + lost customers */
const SLost: React.FC = () => {
  const { t } = useT();
  const s = at("So");
  const lose = at("lose");
  const bar = interpolate(t, [at("half"), at("half") + 0.8], [100, 50], clamp);
  return (
    <AbsoluteFill>
      <Top>
        <KHead at={s} size={100} words={["Borrowed", "links.", { w: "Lost", hl: true }, { w: "customers.", hl: true }]} />
      </Top>
      <Arrive at={at("links")} y={700} from="left">
        <Card style={{ width: 860, padding: "26px 32px" }}>
          <Small>MESSAGE TO A CUSTOMER</Small>
          <div style={{ marginTop: 14, background: B.soft, borderRadius: 20, padding: "18px 24px", fontSize: 34, fontWeight: 550, lineHeight: 1.3 }}>
            Can you pay to my cousin's account?
          </div>
        </Card>
      </Arrive>
      <Arrive at={lose} y={990}>
        <Card style={{ width: 860, padding: "28px 36px" }}>
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <Small>CHECKOUT · COMPLETED</Small>
            <Small color={B.red}>{Math.round(bar)}%</Small>
          </div>
          <div style={{ marginTop: 16, height: 34, borderRadius: 17, background: B.soft, overflow: "hidden" }}>
            <div style={{ width: `${bar}%`, height: "100%", borderRadius: 17, background: bar < 99 ? B.red : B.green }} />
          </div>
          <div style={{ marginTop: 16, fontSize: 32, fontWeight: 600, color: B.muted }}>“Payment method not accepted”</div>
        </Card>
      </Arrive>
      <Arrive at={at("checkout.")} y={1300} from="scale"><Pill bg={B.red} color="#fff" glow size={40} icon={<Cross s={34} c="#fff" />}>Half your sales, gone</Pill></Arrive>
    </AbsoluteFill>
  );
};

/* Hong Kong changes that */
const SHK: React.FC = () => {
  const s = at("Hong");
  const card = (a: number, mark: React.ReactNode) => (
    <Card style={{ width: 860, padding: "30px 40px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
      {mark}
      <div style={{ display: "flex", alignItems: "center", gap: 14, fontSize: 32, fontWeight: 600, color: B.green }}><HKFlag h={34} /> Available in Hong Kong <Check s={34} c={B.green} /></div>
      <span style={{ display: "none" }}>{a}</span>
    </Card>
  );
  return (
    <AbsoluteFill>
      <Top>
        <KHead at={s} size={112} words={[{ w: "Hong", hl: true }, { w: "Kong", hl: true, node: <HKFlag h={74} /> }, "changes", "that."]} />
      </Top>
      <Arrive at={at("Stripe", 1)} y={760} from="right">{card(0, <StripeMark size={56} />)}</Arrive>
      <Arrive at={at("PayPal", 1)} y={960} from="right">{card(0, <span><PayPalMark size={50} /><span style={{ fontFamily: F, fontSize: 30, fontWeight: 600, color: B.muted, marginLeft: 10 }}>Business</span></span>)}</Arrive>
    </AbsoluteFill>
  );
};

/* Company + checkout + payout */
const SCheckout: React.FC = () => {
  const { t } = useT();
  const s = aa("With", 16);
  const payAt = at("accept") + 0.6;
  const tap = t > payAt ? interpolate(t, [payAt, payAt + 0.2, payAt + 0.4], [1, 0.93, 1], clamp) : 1;
  const paid = t > payAt + 0.35;
  const flags = [<USFlag h={60} />, <EUFlag h={60} />, <UAEFlag h={60} />];
  return (
    <AbsoluteFill>
      <Top>
        <KHead at={s} size={96} words={["Accept", "cards", "from", { w: "anywhere", hl: true }, { w: "in", hl: true }, { w: "the", hl: true }, { w: "world.", hl: true }]} />
      </Top>
      <Arrive at={s + 0.3} y={680}>
        <Card style={{ width: 640, padding: 34 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <Small>CHECKOUT · YOUR BRAND LIMITED</Small>
            <HKFlag h={30} />
          </div>
          <div style={{ fontSize: 64, fontWeight: 550, letterSpacing: "-0.04em", margin: "6px 0 18px" }}>$89.00</div>
          <div style={{ background: STRIPE, color: "#fff", borderRadius: 16, padding: "18px 0", textAlign: "center", fontSize: 34, fontWeight: 600, transform: `scale(${tap})` }}>{paid ? "✓ Paid" : "Pay with card"}</div>
          <div style={{ border: `2px solid ${B.line}`, borderRadius: 16, padding: "14px 0", textAlign: "center", marginTop: 12 }}><PayPalMark size={34} /></div>
        </Card>
      </Arrive>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1130, display: "flex", justifyContent: "center", gap: 22 }}>
        {flags.map((f, i) => {
          const p = prog(t, at("anywhere") + i * 0.1, at("anywhere") + i * 0.1 + 0.35);
          return <span key={i} style={{ opacity: p, transform: `translateY(${(1 - p) * 30}px) scale(${0.6 + 0.4 * p})` }}>{f}</span>;
        })}
      </div>
      <Arrive at={at("paid")} y={1260}>
        <Card style={{ width: 860, padding: "4px 36px" }}>
          <Row at={at("paid") + 0.1} l="Payout → YOUR BRAND LIMITED" r="+$4,870" rc={B.green} last />
        </Card>
      </Arrive>
    </AbsoluteFill>
  );
};

/* No more borrowed accounts, a real business */
const SReal: React.FC = () => {
  const { t } = useT();
  const s = at("No");
  const cross = prog(t, at("borrowed"), at("borrowed") + 0.5);
  const st = (i: number) => prog(t, at("customers", 1) + i * 0.1, at("customers", 1) + i * 0.1 + 0.3);
  return (
    <AbsoluteFill>
      <Top>
        <KHead at={s} size={104} words={["No", "more", { w: "borrowed", hl: true }, { w: "accounts.", hl: true }]} />
      </Top>
      <Arrive at={s + 0.2} y={680}>
        <Card dark style={{ width: 860, padding: "28px 36px", position: "relative", opacity: 1 - cross * 0.4 }}>
          <Small color={B.mutedDark}>A FRIEND'S ACCOUNT</Small>
          <div style={{ fontSize: 40, fontWeight: 550, marginTop: 6, color: B.mutedDark }}>Your customers' payments</div>
          <Strike p={cross} />
        </Card>
      </Arrive>
      <Arrive at={at("real")} y={920}>
        <Card style={{ width: 860, padding: "30px 40px", textAlign: "center" }}>
          <div style={{ display: "flex", justifyContent: "center", gap: 12, alignItems: "center" }}><HKFlag h={36} /><Small>VERIFIED BUSINESS</Small></div>
          <div style={{ fontSize: 56, fontWeight: 600, letterSpacing: "-0.03em", marginTop: 10 }}>YOUR BRAND LIMITED</div>
          <div style={{ fontSize: 56, marginTop: 10, color: "#F5A623" }}>{[0, 1, 2, 3, 4].map((i) => <span key={i} style={{ opacity: st(i) }}>★</span>)}</div>
        </Card>
      </Arrive>
      <Arrive at={at("trust.")} y={1320} from="scale"><Pill bg={B.red} color="#fff" glow size={40} icon={<Check s={36} c="#fff" />}>Customers trust you</Pill></Arrive>
    </AbsoluteFill>
  );
};

const SLum: React.FC = () => <SceneLuminos at={at("Luminos")} filingsAt={at("handles")} doneAt={at("filings.") + 0.05} />;
const SEnd: React.FC = () => (
  <SceneCTA at={at("luminoscorp.com,") - 0.1} urlAt={at("luminoscorp.com,") + 0.1} waAt={at("WhatsApp.")} line={<>Accept payments<br />{hlSpan("worldwide")}<br />from Hong Kong.</>} />
);

const DEF: ReelDef = {
  dur: REEL2_S,
  vo: "r5/vo2.mp3",
  timing: T,
  cuts: [0, at("but") - 0.06, at("So") - 0.06, at("Hong") - 0.08, aa("With", 16) - 0.06, at("No") - 0.06, at("Luminos") - 0.06, at("luminoscorp.com,") - 0.15],
  scenes: [SSell, SStripeNo, SLost, SHK, SCheckout, SReal, SLum, SEnd],
  danger: [[at("but"), at("Hong")]],
  pops: [at("card"), at("Apple"), at("PayPal…"), at("links"), at("Stripe", 1), at("PayPal", 1), at("paid")],
  booms: [at("available"), at("checkout."), aa("real", 26)],
};

export const Reel2: React.FC = () => <ReelShell def={DEF} />;
