import React from "react";
import { AbsoluteFill, interpolate } from "remotion";
import { B, Card, Check, clamp, Cross, EASE, Eyebrow, F, HKFlag, KHead, prog, Small, useSpr, useT } from "../v4/brand";
import { Alert, Arrive, BankIcon, EUFlag, Gap, hlSpan, makeTiming, Notif, Pill, ReelDef, ReelShell, Row, SceneCTA, SceneLuminos, SceneStatement, SceneZero, Strike, Top, UAEFlag, USFlag } from "./lib";
import { WORDS1 } from "./words1";

const T = makeTiming(WORDS1);
const at = T.at;
export const REEL1_S = 43.0;

/* Clients abroad */
const SClients: React.FC = () => {
  const node = (x: number, y: number, a: number, flag: React.ReactNode, label: string) => {
    return (
      <Arrive at={a} x={x} y={y} from="scale">
        <Card dark style={{ padding: "26px 30px", display: "flex", flexDirection: "column", alignItems: "center", gap: 14, width: 270 }}>
          {flag}
          <div style={{ fontSize: 34, fontWeight: 600 }}>{label}</div>
          <Small color={B.mutedDark}>CLIENT</Small>
        </Card>
      </Arrive>
    );
  };
  const { t } = useT();
  const you = useSpr(0.3, { damping: 14, stiffness: 170 });
  const line = (x: number, a: number) => <line x1={540} y1={1270} x2={x} y2={980} stroke={B.pink} strokeWidth={4} strokeDasharray="10 10" opacity={prog(t, a, a + 0.4)} />;
  return (
    <AbsoluteFill>
      <Top>
        <Eyebrow at={0.05}>FREELANCERS</Eyebrow>
        <Gap />
        <KHead at={0.1} size={104} words={["You", "work", "for", { w: "clients", hl: true }, { w: "abroad.", hl: true }]} />
      </Top>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        {line(200, at("US,"))}
        {line(540, at("Europe,"))}
        {line(880, at("Gulf."))}
      </svg>
      {node(200, 790, at("US,"), <USFlag h={58} />, "USA")}
      {node(540, 790, at("Europe,"), <EUFlag h={58} />, "Europe")}
      {node(880, 790, at("Gulf."), <UAEFlag h={58} />, "Gulf")}
      <div style={{ position: "absolute", left: 540, top: 1290, transform: `translate(-50%,-50%) scale(${you})` }}>
        <Pill bg={B.red} color="#fff" glow size={40}>You</Pill>
      </div>
    </AbsoluteFill>
  );
};

/* Work great, payment not */
const SPaid: React.FC = () => {
  const { t } = useT();
  const s = at("The", 2);
  const stamp = useSpr(at("much."), { damping: 9, stiffness: 240, mass: 0.6 });
  const dots = ".".repeat(1 + (Math.floor(t * 3) % 3));
  return (
    <AbsoluteFill>
      <Top>
        <KHead at={s} size={108} words={["Getting", { w: "paid?", hl: true }]} />
        <KHead at={at("not")} size={108} words={["Not", "so", "much."]} />
      </Top>
      <Arrive at={s + 0.3} y={780}>
        <Card style={{ width: 860, padding: "34px 40px", position: "relative" }}>
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <Small>INVOICE #042</Small>
            <Small color={B.red}>DUE 30 DAYS AGO</Small>
          </div>
          <div style={{ fontSize: 34, fontWeight: 550, color: B.muted, marginTop: 14 }}>Website redesign · client in New York</div>
          <div style={{ fontSize: 96, fontWeight: 550, letterSpacing: "-0.05em", marginTop: 8 }}>$2,400</div>
          <div style={{ fontSize: 32, fontWeight: 650, color: "#C47A00", marginTop: 6 }}>● Payment pending{dots}</div>
          {t > at("much.") - 0.05 && (
            <div style={{ position: "absolute", right: 40, top: 110, transform: `rotate(-12deg) scale(${interpolate(stamp, [0, 1], [2, 1])})`, opacity: Math.min(1, stamp * 3), border: `6px solid ${B.red}`, color: B.red, borderRadius: 14, padding: "8px 22px", fontSize: 48, fontWeight: 700, letterSpacing: "0.06em" }}>UNPAID</div>
          )}
        </Card>
      </Arrive>
    </AbsoluteFill>
  );
};

/* Transfers blocked + fees */
const SFees: React.FC = () => {
  const { t } = useT();
  const s = at("Transfers");
  const day = Math.min(5, 1 + Math.floor(Math.max(0, t - s - 0.4) / 0.3));
  const fe = at("Fees");
  const got = Math.round(interpolate(t, [fe + 0.3, at("invoice.") + 0.4], [2400, 2285], { ...clamp, easing: EASE }));
  return (
    <AbsoluteFill>
      <Top>
        <KHead at={s} size={104} words={["Blocked", "for", { w: "days.", hl: true }]} />
        <KHead at={fe} size={104} words={["Fees", "on", "every", { w: "invoice.", hl: true }]} />
      </Top>
      <Arrive at={s + 0.3} y={740}>
        <Card style={{ width: 900, padding: "26px 40px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <Small>INCOMING INTERNATIONAL TRANSFER</Small>
            <span style={{ fontFamily: F, fontSize: 28, fontWeight: 650, color: B.red }}>● On hold · day {day}</span>
          </div>
          <div style={{ fontSize: 84, fontWeight: 550, letterSpacing: "-0.05em", marginTop: 4 }}>${got.toLocaleString("en-US")}</div>
          <Row at={fe + 0.2} l="Intermediary bank fee" r="−$35" rc={B.red} />
          <Row at={fe + 0.5} l="Currency conversion" r="−$62" rc={B.red} />
          <Row at={fe + 0.8} l="Receiving fee" r="−$18" rc={B.red} last />
        </Card>
      </Arrive>
    </AbsoluteFill>
  );
};

/* Bank asks */
const SBank: React.FC = () => {
  const s = at("And");
  return (
    <AbsoluteFill>
      <Top>
        <KHead at={s} size={108} words={["Your", "bank", "keeps", { w: "asking.", hl: true }]} />
      </Top>
      <Arrive at={s + 0.4} y={720} from="top"><Notif icon={<BankIcon />} label="YOUR BANK · COMPLIANCE" text="Please justify the origin of these funds." /></Arrive>
      <Arrive at={s + 0.9} y={960} from="top"><Notif icon={<Alert />} label="REMINDER · 2ND REQUEST" text="Documents required within 5 days." /></Arrive>
      <Arrive at={at("What")} y={1270} from="scale"><Pill bg={B.red} color="#fff" glow size={44} icon={<Cross s={38} c="#fff" />}>“What is this money?”</Pill></Arrive>
    </AbsoluteFill>
  );
};

/* Statement */
const SNeed: React.FC = () => (
  <SceneStatement at={at("What", 1)} eyebrow="THE SOLUTION" lead={["What", "you", "need", "is"]} big={["a", { w: "real", hl: true }, { w: "company.", hl: true }]} bigAt={at("real")} sub="Built for international clients." subAt={at("built")} />
);

/* HK company + invoice + multi-currency */
const SInvoice: React.FC = () => {
  const { t } = useT();
  const s = at("With");
  const cur = (code: string, sym: string, a: number, bal: string) => {
    const p = prog(t, a, a + 0.4);
    return (
      <div style={{ flex: 1, background: B.soft, borderRadius: 18, padding: "18px 20px", opacity: p, transform: `translateY(${(1 - p) * 24}px)` }}>
        <div style={{ fontSize: 24, fontWeight: 650, color: B.muted, letterSpacing: "0.1em" }}>{code}</div>
        <div style={{ fontSize: 40, fontWeight: 600, letterSpacing: "-0.03em" }}>{sym}{bal}</div>
      </div>
    );
  };
  return (
    <AbsoluteFill>
      <Top>
        <KHead at={s} size={104} words={["Invoice", "from", "a", { w: "Hong", hl: true }, { w: "Kong", hl: true, node: <HKFlag h={70} /> }, "company."]} />
      </Top>
      <Arrive at={at("invoice", 1) - 0.1} y={760}>
        <Card style={{ width: 900, padding: "30px 40px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <Small>INVOICE · FROM</Small>
            <HKFlag h={32} />
          </div>
          <div style={{ fontSize: 50, fontWeight: 600, letterSpacing: "-0.03em", marginTop: 6 }}>YOUR BRAND LIMITED</div>
          <Row at={at("dollars")} l="Website redesign" r="$2,400 USD" />
          <Row at={at("euros,")} l="Brand strategy" r="€1,800 EUR" last />
        </Card>
      </Arrive>
      <Arrive at={at("multi-currency")} y={1170}>
        <Card style={{ width: 900, padding: "26px 30px" }}>
          <Small style={{ marginBottom: 14 }}>MULTI-CURRENCY BUSINESS ACCOUNT</Small>
          <div style={{ display: "flex", gap: 14 }}>
            {cur("USD", "$", at("multi-currency") + 0.2, "12,400")}
            {cur("EUR", "€", at("multi-currency") + 0.4, "6,850")}
            {cur("HKD", "HK$", at("multi-currency") + 0.6, "21,300")}
          </div>
        </Card>
      </Arrive>
    </AbsoluteFill>
  );
};

/* Clients pay a company */
const SPayCompany: React.FC = () => {
  const { t } = useT();
  const s = at("Clients", 2);
  const cross = prog(t, at("personal") - 0.1, at("personal") + 0.4);
  return (
    <AbsoluteFill>
      <Top>
        <KHead at={s} size={104} words={["Clients", "pay", "a", { w: "company.", hl: true }]} />
      </Top>
      <Arrive at={s + 0.3} y={700}>
        <Card style={{ width: 900, padding: "28px 40px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <Small>YOUR BRAND LIMITED · RECEIVED</Small>
            <HKFlag h={32} />
          </div>
          <Row at={s + 0.5} l={<><USFlag h={28} /> Client · New York</>} r="+$2,400" rc={B.green} />
          <Row at={s + 0.75} l={<><EUFlag h={28} /> Client · Paris</>} r="+€1,800" rc={B.green} />
          <Row at={s + 1.0} l={<><UAEFlag h={28} /> Client · Dubai</>} r="+$3,000" rc={B.green} last />
        </Card>
      </Arrive>
      <Arrive at={at("not", 1)} y={1150}>
        <Card dark style={{ width: 900, padding: "28px 36px", position: "relative", opacity: 1 - cross * 0.4 }}>
          <Small color={B.mutedDark}>PERSONAL ACCOUNT</Small>
          <div style={{ fontSize: 40, fontWeight: 550, marginTop: 6, color: B.mutedDark }}>Client payments</div>
          <Strike p={cross} />
        </Card>
      </Arrive>
    </AbsoluteFill>
  );
};

const SZero: React.FC = () => (
  <SceneZero at={at("And", 1)} zeroAt={at("0%,")} noteAt={at("if")} title={["Profits", "earned", { w: "outside", hl: true }, "Hong", "Kong"]} />
);
const SLum: React.FC = () => <SceneLuminos at={at("Luminos")} filingsAt={at("handles")} doneAt={at("filings.") + 0.1} />;
const SEnd: React.FC = () => (
  <SceneCTA at={at("luminoscorp.com,") - 0.1} urlAt={at("luminoscorp.com,") + 0.1} waAt={at("WhatsApp.")} line={<>Get paid like<br />{hlSpan("a real company")}<br />from Hong Kong.</>} />
);

const DEF: ReelDef = {
  dur: REEL1_S,
  vo: "r5/vo1.mp3",
  timing: T,
  cuts: [0, at("The", 2) - 0.06, at("Transfers") - 0.06, at("And") - 0.06, at("What", 1) - 0.1, at("With") - 0.06, at("Clients", 2) - 0.06, at("And", 1) - 0.06, at("Luminos") - 0.08, at("luminoscorp.com,") - 0.15],
  scenes: [SClients, SPaid, SFees, SBank, SNeed, SInvoice, SPayCompany, SZero, SLum, SEnd],
  danger: [[at("Transfers"), at("What", 1)]],
  pops: [at("US,"), at("Europe,"), at("Gulf."), at("Fees") + 0.2, at("Fees") + 0.5, at("Fees") + 0.8, at("multi-currency") + 0.2, at("multi-currency") + 0.4, at("multi-currency") + 0.6, at("Clients", 2) + 0.5, at("Clients", 2) + 0.75, at("Clients", 2) + 1.0],
  booms: [at("much."), at("What"), at("real"), at("0%,")],
};

export const Reel1: React.FC = () => <ReelShell def={DEF} />;
export { Check, clamp };
