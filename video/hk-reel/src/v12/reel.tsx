import React from "react";
import { AbsoluteFill, interpolate } from "remotion";
import { B, Card, Check, clamp, Cross, Eyebrow, F, Flag, HKFlag, KHead, prog, Small, useSpr, useT } from "../v4/brand";
import { Arrive, Gap, hlSpan, makeTiming, Pill, ReelDef, ReelShell, Row, SceneCTA, SceneLuminos, Top, USFlag, EUFlag, UAEFlag } from "../v5/lib";
import { ICONS } from "./icons";
import { WORDS12 } from "./words";

/* Reel 12: "6 tools every online business should unlock with a Hong Kong company"
   Adapted from a "7 AI agents before 2027" reel (hub of icons, one tool per scene, numbered progress, recap, comment CTA). */

const T = makeTiming(WORDS12);
const { aa } = T;

const C = {
  hook: 0,
  asleep: 7.1,
  morning: 12.9,
  stripe: 15.5,
  airwallex: 21.9,
  wise: 29.65,
  shopify: 36.75,
  meta: 42.05,
  wix: 48.45,
  recap: 54.0,
  luminos: 57.25,
  one: 61.75,
  comment: 65.35,
  end: 68.4,
};
export const R12_S = 72.5;

/* ---------------- brand marks ---------------- */
type K = "stripe" | "airwallex" | "wise" | "shopify" | "meta" | "wix";
export const TOOLS: { k: K; name: string }[] = [
  { k: "stripe", name: "Stripe" },
  { k: "airwallex", name: "Airwallex" },
  { k: "wise", name: "Wise" },
  { k: "shopify", name: "Shopify" },
  { k: "meta", name: "Meta" },
  { k: "wix", name: "Wix" },
];
const TILE: Record<K, { bg: string; fg: string }> = {
  stripe: { bg: "#635BFF", fg: "#fff" },
  airwallex: { bg: "linear-gradient(135deg, #FF8E3C, #FF4F42 55%, #E8344E)", fg: "#fff" },
  wise: { bg: "#9FE870", fg: "#163300" },
  shopify: { bg: "#fff", fg: "#7AB55C" },
  meta: { bg: "#fff", fg: "#0467DF" },
  wix: { bg: "#fff", fg: "#000" },
};
const Ico: React.FC<{ k: string; s: number; c?: string }> = ({ k, s, c }) => (
  <svg width={s} height={s} viewBox="0 0 24 24" style={{ display: "block" }}>
    <path d={ICONS[k].path} fill={c ?? ICONS[k].hex} />
  </svg>
);
/** Square app-style tile with the brand mark. */
export const Tile: React.FC<{ k: K; s?: number; glow?: boolean }> = ({ k, s = 150, glow }) => {
  const st = TILE[k];
  return (
    <div style={{ width: s, height: s, borderRadius: s * 0.26, background: st.bg, display: "grid", placeItems: "center", boxShadow: glow ? "0 0 0 6px rgba(217,30,67,0.9), 0 0 50px rgba(211,9,50,0.7)" : "0 18px 44px rgba(0,0,0,0.45)", border: "1.5px solid rgba(255,255,255,0.5)", flexShrink: 0 }}>
      {k === "airwallex" ? (
        <span style={{ fontFamily: F, fontWeight: 700, fontSize: s * 0.19, letterSpacing: "-0.04em", color: st.fg }}>airwallex</span>
      ) : (
        <Ico k={k} s={s * (k === "wix" ? 0.62 : 0.52)} c={st.fg} />
      )}
    </div>
  );
};

/* ---------------- shared bits ---------------- */
const Phone: React.FC<{ time: string; day: string; children?: React.ReactNode; warm?: number }> = ({ time, day, children, warm = 0 }) => (
  <div style={{ width: 600, height: 900, borderRadius: 80, background: "#05070C", padding: 18, boxShadow: "0 40px 120px rgba(0,0,0,0.6), 0 0 0 3px rgba(255,255,255,0.12)" }}>
    <div style={{ position: "relative", width: "100%", height: "100%", borderRadius: 64, overflow: "hidden", background: `linear-gradient(180deg, ${warm ? "#3A2440" : "#141A3A"}, ${warm ? "#C0485F" : "#2A1E5C"})` }}>
      <div style={{ position: "absolute", top: 22, left: "50%", width: 150, height: 40, marginLeft: -75, borderRadius: 20, background: "#000" }} />
      <div style={{ position: "absolute", top: 110, left: 0, right: 0, textAlign: "center", fontFamily: F, color: "#fff" }}>
        <div style={{ fontSize: 28, fontWeight: 600, opacity: 0.8 }}>{day}</div>
        <div style={{ fontSize: 150, fontWeight: 600, letterSpacing: "-0.04em", lineHeight: 1 }}>{time}</div>
      </div>
      <div style={{ position: "absolute", left: 26, right: 26, top: 380, display: "flex", flexDirection: "column", gap: 16 }}>{children}</div>
    </div>
  </div>
);
const Note: React.FC<{ at: number; app: string; title: string; body: string; red?: boolean; icon?: React.ReactNode }> = ({ at, app, title, body, red, icon }) => {
  const { t } = useT();
  const s = useSpr(at, { damping: 15, stiffness: 180 });
  if (t < at - 0.05) return null;
  return (
    <div style={{ transform: `translateY(${(1 - s) * -60}px) scale(${0.9 + 0.1 * s})`, opacity: Math.min(1, s * 2), background: red ? "rgba(217,30,67,0.95)" : "rgba(255,255,255,0.92)", borderRadius: 30, padding: "20px 24px", display: "flex", gap: 18, alignItems: "center", fontFamily: F, color: red ? "#fff" : B.ink }}>
      <div style={{ width: 62, height: 62, borderRadius: 16, background: red ? "#fff" : B.ink, display: "grid", placeItems: "center", flexShrink: 0 }}>{icon ?? (red ? <Cross s={34} /> : <Check s={34} c="#fff" />)}</div>
      <div style={{ minWidth: 0 }}>
        <div style={{ fontSize: 20, fontWeight: 650, letterSpacing: "0.08em", opacity: 0.75 }}>{app}</div>
        <div style={{ fontSize: 30, fontWeight: 650, letterSpacing: "-0.02em" }}>{title}</div>
        <div style={{ fontSize: 25, fontWeight: 500, opacity: 0.85 }}>{body}</div>
      </div>
    </div>
  );
};
const CartIcon: React.FC<{ s?: number; c?: string }> = ({ s = 34, c = "#fff" }) => (
  <svg width={s} height={s} viewBox="0 0 24 24"><path d="M3 4h2l2.4 10.2a2 2 0 0 0 2 1.6h7.7a2 2 0 0 0 2-1.5L21 8H6.2" fill="none" stroke={c} strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" /><circle cx={10} cy={20} r={1.6} fill={c} /><circle cx={17} cy={20} r={1.6} fill={c} /></svg>
);
const Foot: React.FC<{ at: number; y?: number }> = ({ at, y = 1440 }) => {
  const { t } = useT();
  return (
    <div style={{ position: "absolute", left: 90, right: 90, top: y, textAlign: "center", fontFamily: F, fontSize: 24, lineHeight: 1.4, color: B.mutedDark, opacity: prog(t, at, at + 0.4) * 0.9 }}>
      Each platform reviews and approves accounts itself. Luminos is not affiliated with these brands.
    </div>
  );
};

/* Hub: Hong Kong company in the middle, the six tools around it. */
const Hub: React.FC<{ at: number; cy?: number; checks?: number; pulseAt?: number }> = ({ at, cy = 1080, checks, pulseAt }) => {
  const { t } = useT();
  const rx = 375, ry = 300;
  const pts = TOOLS.map((_, i) => {
    const a = (-90 + i * 60) * (Math.PI / 180);
    return { x: 540 + rx * Math.cos(a), y: cy + ry * Math.sin(a) };
  });
  const c = useSpr(at, { damping: 14, stiffness: 150 });
  const pulse = pulseAt !== undefined ? Math.max(0, 1 - Math.abs(t - pulseAt - 0.3) / 0.5) : 0;
  return (
    <AbsoluteFill>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        {pts.map((p, i) => {
          const d = prog(t, at + 0.3 + i * 0.12, at + 0.8 + i * 0.12);
          return <line key={i} x1={540} y1={cy} x2={540 + (p.x - 540) * d} y2={cy + (p.y - cy) * d} stroke="rgba(255,156,170,0.55)" strokeWidth={3} strokeDasharray="10 12" strokeDashoffset={-t * 40} />;
        })}
      </svg>
      {pts.map((p, i) => {
        const a = at + 0.35 + i * 0.12;
        const s = useSpr(a, { damping: 12, stiffness: 170 });
        const ck = checks !== undefined ? prog(t, checks + i * 0.12, checks + i * 0.12 + 0.3) : 0;
        if (t < a - 0.05) return null;
        return (
          <div key={i} style={{ position: "absolute", left: p.x - 75, top: p.y - 75, transform: `scale(${s}) translateY(${Math.sin(t * 2 + i) * 6}px)` }}>
            <Tile k={TOOLS[i].k} />
            {ck > 0 && <div style={{ position: "absolute", right: -14, top: -14, width: 54, height: 54, borderRadius: 27, background: B.red, display: "grid", placeItems: "center", transform: `scale(${ck})`, boxShadow: "0 0 20px rgba(211,9,50,0.8)" }}><Check s={30} c="#fff" /></div>}
          </div>
        );
      })}
      <div style={{ position: "absolute", left: 540, top: cy, transform: `translate(-50%, -50%) scale(${c * (1 + pulse * 0.1)})` }}>
        <Card style={{ width: 330, padding: "26px 28px", textAlign: "center", boxShadow: `0 30px 80px rgba(7,23,35,0.5), 0 0 ${40 + pulse * 60}px rgba(211,9,50,${0.25 + pulse * 0.5})` }}>
          <div style={{ display: "flex", justifyContent: "center" }}><HKFlag h={52} /></div>
          <Small style={{ marginTop: 14 }}>YOUR BUSINESS</Small>
          <div style={{ fontSize: 40, fontWeight: 650, letterSpacing: "-0.03em", marginTop: 4 }}>Hong Kong Ltd</div>
        </Card>
      </div>
    </AbsoluteFill>
  );
};

/* Numbered progress row (like the reference), shown during the six tool scenes. */
const Progress: React.FC = () => {
  const { t } = useT();
  const starts = [C.stripe, C.airwallex, C.wise, C.shopify, C.meta, C.wix];
  const op = prog(t, C.stripe - 0.2, C.stripe + 0.3) * (1 - prog(t, C.recap - 0.3, C.recap + 0.1));
  if (op <= 0) return null;
  const cur = starts.filter((s) => t >= s - 0.05).length - 1;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 236, display: "flex", justifyContent: "center", alignItems: "center", gap: 16, opacity: op }}>
      {TOOLS.map((tl, i) => {
        const active = i === cur;
        const done = i < cur;
        const g = active ? prog(t, starts[i], starts[i] + 0.35) : 0;
        return (
          <div key={i} style={{ position: "relative", opacity: active || done ? 1 : 0.35, transform: `scale(${1 + g * 0.22})`, margin: active ? "0 10px" : 0 }}>
            <Tile k={tl.k} s={78} glow={active} />
            <div style={{ position: "absolute", left: -10, top: -12, minWidth: 34, height: 34, borderRadius: 17, background: done ? B.red : active ? "#fff" : "rgba(255,255,255,0.2)", color: active ? B.ink : "#fff", fontFamily: F, fontWeight: 700, fontSize: 20, display: "grid", placeItems: "center" }}>
              {done ? <Check s={20} c="#fff" /> : i + 1}
            </div>
          </div>
        );
      })}
    </div>
  );
};

/* Tool scene header: big tile + "Number n" + name */
const ToolHead: React.FC<{ n: number; k: K; name: string; at: number; nameAt: number }> = ({ n, k, name, at, nameAt }) => {
  const s = useSpr(nameAt - 0.1, { damping: 12, stiffness: 160 });
  return (
    <div style={{ position: "absolute", left: 64, right: 64, top: 390, display: "flex", alignItems: "center", gap: 36 }}>
      <div style={{ transform: `scale(${s}) rotate(${(1 - s) * -20}deg)` }}><Tile k={k} s={170} /></div>
      <div>
        <Eyebrow at={at}>{`TOOL ${n} OF 6`}</Eyebrow>
        <Gap h={14} />
        <KHead at={nameAt - 0.1} size={112} words={[{ w: name, hl: true }]} />
      </div>
    </div>
  );
};

const RowCard: React.FC<{ at: number; icon: React.ReactNode; title: string; sub?: string; right?: React.ReactNode; y: number }> = ({ at, icon, title, sub, right, y }) => (
  <Arrive at={at} y={y} from="right">
    <Card style={{ width: 900, padding: "24px 32px", display: "flex", alignItems: "center", gap: 24 }}>
      {icon}
      <div style={{ minWidth: 0 }}>
        <div style={{ fontSize: 38, fontWeight: 650, letterSpacing: "-0.02em" }}>{title}</div>
        {sub && <div style={{ fontSize: 27, fontWeight: 500, color: B.muted, marginTop: 2 }}>{sub}</div>}
      </div>
      <div style={{ marginLeft: "auto" }}>{right ?? <Check s={40} />}</div>
    </Card>
  </Arrive>
);
const Coin: React.FC<{ c: string; bg?: string }> = ({ c, bg = B.ink }) => (
  <div style={{ width: 74, height: 74, borderRadius: 37, background: bg, color: "#fff", display: "grid", placeItems: "center", fontFamily: F, fontWeight: 700, fontSize: 38, flexShrink: 0 }}>{c}</div>
);

/* ---------------- scenes ---------------- */
const SHook: React.FC = () => (
  <AbsoluteFill>
    <div style={{ position: "absolute", left: 50, right: 50, top: 330, display: "flex", flexDirection: "column", alignItems: "center" }}>
      <KHead at={0.05} size={60} align="center" stagger={0.04} words={["Every", "online", "business", "should", "unlock"]} />
      <KHead at={aa("six", 1.5) - 0.15} size={170} align="center" words={["6", { w: "tools", hl: true }]} />
      <KHead at={aa("before", 2.5) - 0.1} size={76} align="center" words={["before", { w: "2027", hl: true }]} />
    </div>
    <Hub at={0.5} cy={1090} pulseAt={aa("Hong", 4.5)} />
  </AbsoluteFill>
);

const SAsleep: React.FC = () => {
  const { t } = useT();
  const at = C.asleep + 0.05;
  return (
    <AbsoluteFill>
      <Top>
        <KHead at={at} size={110} words={["You're", { w: "asleep.", hl: true }]} />
      </Top>
      <Arrive at={at + 0.25} y={560}>
        <Phone time="2:14" day="Tuesday · Do Not Disturb">
          <Note at={aa("customer", 8)} app="YOUR STORE · NOW" title="New customer at checkout" body="Ready to pay for 2 items" icon={<CartIcon />} />
          <Note at={aa("Stripe,", 10.5)} app="CHECKOUT" title="Payment failed" body="No way to accept this card" red />
        </Phone>
      </Arrive>
      <div style={{ position: "absolute", right: 120, top: 520, fontFamily: F, fontWeight: 700, color: "#fff", opacity: 0.7 }}>
        {[0, 1, 2].map((i) => <div key={i} style={{ fontSize: 60 - i * 14, marginLeft: i * 24, opacity: (Math.sin(t * 3 - i) + 1) / 2 }}>z</div>)}
      </div>
    </AbsoluteFill>
  );
};

const SMorning: React.FC = () => {
  const { t } = useT();
  const at = C.morning + 0.05;
  const gone = aa("gone.", 14);
  const st = useSpr(gone, { damping: 9, stiffness: 220 });
  return (
    <AbsoluteFill>
      <Top>
        <KHead at={at} size={110} words={["By", "morning,", { w: "gone.", hl: true }]} />
      </Top>
      <Arrive at={at + 0.15} y={560}>
        <Phone time="7:30" day="Tuesday" warm={1}>
          <Note at={at + 0.3} app="CHECKOUT · 2:15 AM" title="Payment failed" body="No way to accept this card" red />
          <Note at={aa("sale", 13.5)} app="CUSTOMER · 2:21 AM" title="Never mind." body="I bought it somewhere else." icon={<CartIcon />} />
        </Phone>
      </Arrive>
      {t > gone - 0.05 && (
        <div style={{ position: "absolute", left: 540, top: 1300, transform: `translate(-50%, -50%) scale(${2 - st}) rotate(-8deg)`, opacity: Math.min(1, st * 1.5) }}>
          <div style={{ fontFamily: F, fontWeight: 700, fontSize: 80, color: "#fff", background: B.red, padding: "14px 42px", borderRadius: 20, letterSpacing: "-0.03em", boxShadow: "0 20px 60px rgba(211,9,50,0.7)", whiteSpace: "nowrap" }}>Sale lost</div>
        </div>
      )}
    </AbsoluteFill>
  );
};

const SStripe: React.FC = () => {
  const s0 = C.stripe;
  const btn = (a: number, y: number, node: React.ReactNode, label: string) => (
    <RowCard at={a} y={y} icon={<div style={{ width: 150, display: "flex", justifyContent: "center" }}>{node}</div>} title={label} />
  );
  return (
    <AbsoluteFill>
      <ToolHead n={1} k="stripe" name="Stripe" at={s0 + 0.05} nameAt={aa("Stripe.", 16)} />
      {btn(aa("cards,", 17), 700, <svg width={84} height={60} viewBox="0 0 42 30"><rect width={42} height={30} rx={5} fill={B.ink} /><rect y={7} width={42} height={5} fill="#3A4560" /><circle cx={30} cy={21} r={4} fill="#EB001B" /><circle cx={35} cy={21} r={4} fill="#F79E1B" opacity={0.9} /></svg>, "Card payments")}
      {btn(aa("Apple", 18), 870, <div style={{ background: "#000", borderRadius: 14, padding: "6px 20px", display: "flex" }}><Ico k="applepay" s={70} c="#fff" /></div>, "Apple Pay")}
      {btn(aa("Google", 19), 1040, <div style={{ border: `2px solid ${B.line}`, borderRadius: 14, padding: "6px 20px", display: "flex" }}><Ico k="googlepay" s={70} c="#3C4043" /></div>, "Google Pay")}
      <Arrive at={aa("customers", 19.5)} y={1235} from="scale">
        <div style={{ display: "flex", gap: 18, alignItems: "center" }}>
          <Pill size={34} icon={<USFlag h={34} />}>Paid</Pill>
          <Pill size={34} icon={<EUFlag h={34} />}>Paid</Pill>
          <Pill size={34} icon={<UAEFlag h={34} />}>Paid</Pill>
        </div>
      </Arrive>
    </AbsoluteFill>
  );
};

const SAirwallex: React.FC = () => {
  const s0 = C.airwallex;
  return (
    <AbsoluteFill>
      <ToolHead n={2} k="airwallex" name="Airwallex" at={s0 + 0.05} nameAt={aa("Airwallex.", 22.5)} />
      <Arrive at={aa("multi-currency", 23.8)} y={680}>
        <Card style={{ width: 900, padding: "22px 40px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 8 }}>
            <Small>MULTI-CURRENCY ACCOUNT · YOUR BRAND LTD</Small>
            <HKFlag h={32} />
          </div>
          <Row at={aa("dollars,", 25.5)} l={<><Coin c="$" />USD wallet</>} r={<Check s={34} />} />
          <Row at={aa("euros,", 26.4)} l={<><Coin c="€" />EUR wallet</>} r={<Check s={34} />} />
          <Row at={aa("pounds,", 27)} l={<><Coin c="£" />GBP wallet</>} r={<Check s={34} />} last />
        </Card>
      </Arrive>
      <RowCard at={aa("suppliers", 28)} y={1175} icon={<Flag h={62} />} title="Supplier paid in China" sub="Paid in CNY, from your account" />
    </AbsoluteFill>
  );
};

const SWise: React.FC = () => {
  const s0 = C.wise;
  return (
    <AbsoluteFill>
      <ToolHead n={3} k="wise" name="Wise Business" at={s0 + 0.05} nameAt={aa("Wise", 30.5)} />
      <Arrive at={aa("Local", 31.8)} y={680}>
        <Card style={{ width: 900, padding: "22px 40px" }}>
          <Small style={{ marginTop: 8 }}>YOUR LOCAL ACCOUNT DETAILS</Small>
          <Row at={aa("details,", 32.5)} l={<><USFlag h={40} />USD</>} r={<span style={{ color: B.muted, fontWeight: 550 }}>Account · routing no.</span>} />
          <Row at={aa("details,", 32.5) + 0.3} l={<><EUFlag h={40} />EUR</>} r={<span style={{ color: B.muted, fontWeight: 550 }}>IBAN</span>} />
          <Row at={aa("clients", 33.3)} l={<><Coin c="£" bg="#163300" />GBP</>} r={<span style={{ color: B.muted, fontWeight: 550 }}>Sort code</span>} last />
        </Card>
      </Arrive>
      <Arrive at={aa("real", 35.3)} y={1200} from="scale">
        <Pill bg="#9FE870" color="#163300" size={40} icon={<Check s={38} c="#163300" />}>Real exchange rate</Pill>
      </Arrive>
    </AbsoluteFill>
  );
};

const SShopify: React.FC = () => {
  const { t } = useT();
  const s0 = C.shopify;
  const pay = aa("Payments", 40.5);
  return (
    <AbsoluteFill>
      <ToolHead n={4} k="shopify" name="Shopify" at={s0 + 0.05} nameAt={aa("Shopify.", 37.6)} />
      <Arrive at={aa("online", 38.9)} y={660}>
        <Card style={{ width: 780, padding: 0, overflow: "hidden" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14, padding: "20px 28px", borderBottom: `1.5px solid ${B.line}` }}>
            <Ico k="shopify" s={40} />
            <span style={{ fontSize: 30, fontWeight: 650 }}>yourbrand.com</span>
            <span style={{ marginLeft: "auto" }}><CartIcon s={36} c={B.ink} /></span>
          </div>
          <div style={{ height: 300, background: "linear-gradient(135deg, #1A2234, #3A2440 60%, #D91E43)", display: "grid", placeItems: "center" }}>
            <span style={{ fontFamily: F, fontSize: 56, fontWeight: 650, color: "#fff", letterSpacing: "-0.03em" }}>New collection</span>
          </div>
          <div style={{ padding: "24px 28px", display: "flex", alignItems: "center", gap: 20 }}>
            <div>
              <div style={{ fontSize: 34, fontWeight: 650 }}>Your best seller</div>
              <div style={{ fontSize: 26, color: B.muted }}>In stock · ships worldwide</div>
            </div>
            <div style={{ marginLeft: "auto", background: B.ink, color: "#fff", borderRadius: 14, padding: "16px 26px", fontSize: 28, fontWeight: 650, transform: `scale(${1 + Math.max(0, Math.sin((t - pay) * 6)) * 0.04 * (t > pay ? 1 : 0)})` }}>Buy now</div>
          </div>
        </Card>
      </Arrive>
      <Arrive at={pay} y={1290} from="scale">
        <Pill bg="#fff" size={38} icon={<Ico k="shopify" s={40} />}>Shopify Payments · Active <Check s={34} /></Pill>
      </Arrive>
    </AbsoluteFill>
  );
};

const SMeta: React.FC = () => {
  const { t } = useT();
  const s0 = C.meta;
  const v = aa("Verify", 43.8);
  const ok = t > v + 0.7;
  return (
    <AbsoluteFill>
      <ToolHead n={5} k="meta" name="Meta" at={s0 + 0.05} nameAt={aa("Meta.", 43)} />
      <RowCard at={v} y={680} icon={<Ico k="meta" s={70} />} title="Business verification" sub="YOUR BRAND LIMITED · Hong Kong" right={ok ? <Pill bg={B.greenSoft} color={B.green} size={28}>Verified ✓</Pill> : <Pill bg={B.soft} color={B.muted} size={28}>In review</Pill>} />
      <Arrive at={aa("Facebook", 45.3)} y={900}>
        <Card style={{ width: 700, padding: 0, overflow: "hidden" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 16, padding: "18px 24px" }}>
            <div style={{ width: 56, height: 56, borderRadius: 28, background: B.night, display: "grid", placeItems: "center", color: "#fff", fontWeight: 700, fontSize: 26 }}>YB</div>
            <div>
              <div style={{ fontSize: 28, fontWeight: 650 }}>Your Brand</div>
              <div style={{ fontSize: 22, color: B.muted }}>Sponsored</div>
            </div>
            <div style={{ marginLeft: "auto", display: "flex", gap: 12, opacity: prog(t, aa("Instagram", 46), aa("Instagram", 46) + 0.3) }}>
              <Ico k="facebook" s={44} />
              <Ico k="instagram" s={44} />
            </div>
          </div>
          <div style={{ height: 240, background: "linear-gradient(135deg, #0467DF, #7A3CF0 50%, #FF0069)" }} />
          <div style={{ padding: "18px 24px", display: "flex", alignItems: "center" }}>
            <span style={{ fontSize: 28, fontWeight: 600 }}>Billed to your company</span>
            <span style={{ marginLeft: "auto", background: "#0467DF", color: "#fff", borderRadius: 12, padding: "12px 22px", fontSize: 26, fontWeight: 650 }}>Shop now</span>
          </div>
        </Card>
      </Arrive>
    </AbsoluteFill>
  );
};

const SWix: React.FC = () => {
  const { t } = useT();
  const s0 = C.wix;
  const b0 = aa("website,", 50.4);
  const live = aa("live", 51.2);
  const bar = (i: number, w: number, h: number, c: string) => {
    const p = prog(t, b0 + 0.15 + i * 0.15, b0 + 0.5 + i * 0.15);
    return <div style={{ width: w * p, height: h, borderRadius: h / 2, background: c, marginTop: 18 }} />;
  };
  return (
    <AbsoluteFill>
      <ToolHead n={6} k="wix" name="Wix" at={s0 + 0.05} nameAt={aa("Wix.", 49.5)} />
      <Arrive at={b0} y={660}>
        <Card style={{ width: 860, padding: 0, overflow: "hidden" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "18px 24px", background: B.soft }}>
            {["#FF5F57", "#FEBC2E", "#28C840"].map((c) => <span key={c} style={{ width: 18, height: 18, borderRadius: 9, background: c }} />)}
            <span style={{ marginLeft: 20, flex: 1, background: "#fff", borderRadius: 12, padding: "10px 20px", fontSize: 26, fontWeight: 600, color: B.muted }}>yourbrand.com</span>
            {t > live && <span style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 24, fontWeight: 700, color: B.green }}><span style={{ width: 14, height: 14, borderRadius: 7, background: B.green }} />LIVE</span>}
          </div>
          <div style={{ padding: "20px 40px 40px" }}>
            {bar(0, 520, 46, B.ink)}
            {bar(1, 700, 22, B.line)}
            {bar(2, 620, 22, B.line)}
            <div style={{ display: "flex", gap: 20, marginTop: 30 }}>
              {[0, 1, 2].map((i) => <div key={i} style={{ flex: 1, height: 150, borderRadius: 18, background: "linear-gradient(135deg, #1A2234, #D91E43)", opacity: prog(t, b0 + 0.6 + i * 0.15, b0 + 0.9 + i * 0.15) }} />)}
            </div>
          </div>
        </Card>
      </Arrive>
      <RowCard at={aa("payments", 52.4)} y={1215} icon={<svg width={84} height={60} viewBox="0 0 42 30"><rect width={42} height={30} rx={5} fill={B.ink} /><rect y={7} width={42} height={5} fill="#3A4560" /></svg>} title="Payments connected" />
    </AbsoluteFill>
  );
};

const SRecap: React.FC = () => {
  const at = C.recap + 0.05;
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 50, right: 50, top: 330, display: "flex", flexDirection: "column", alignItems: "center" }}>
        <KHead at={at} size={110} align="center" words={["6", "tools."]} />
        <KHead at={aa("One", 55)} size={80} align="center" words={["One", { w: "Hong", hl: true }, { w: "Kong", hl: true }, { w: "company.", hl: true }]} />
      </div>
      <Hub at={at + 0.1} cy={1010} checks={aa("behind", 56)} pulseAt={aa("Hong", 55.2)} />
      <Foot at={at + 0.5} y={1400} />
    </AbsoluteFill>
  );
};

const SLumi: React.FC = () => <SceneLuminos at={C.luminos + 0.05} filingsAt={aa("handles", 59.5)} doneAt={aa("filings.", 60.5)} />;

const SOne: React.FC = () => {
  const { t } = useT();
  const at = C.one + 0.05;
  const st = aa("Start", 63);
  const f = prog(t, st, st + 0.5);
  return (
    <AbsoluteFill>
      <Top>
        <KHead at={at} size={88} words={["Don't", "open", "all", "6", "at", "once."]} />
        <Gap h={20} />
        <KHead at={st} size={88} words={["Start", "with", { w: "one.", hl: true }]} />
      </Top>
      <div style={{ position: "absolute", left: 0, right: 0, top: 920, display: "flex", justifyContent: "center", gap: 40 }}>
        {TOOLS.map((tl, i) => {
          const sel = i === 0;
          const s = useSpr(at + 0.2 + i * 0.07, { damping: 13, stiffness: 170 });
          return (
            <div key={i} style={{ transform: `scale(${s * (sel ? 1 + f * 0.35 : 1 - f * 0.15)}) translateY(${sel ? -f * 40 : 0}px)`, opacity: sel ? 1 : 1 - f * 0.7, zIndex: sel ? 2 : 1 }}>
              <Tile k={tl.k} s={120} glow={sel && f > 0.5} />
            </div>
          );
        })}
      </div>
      <Arrive at={aa("money.", 64.5)} y={1200} from="scale">
        <Pill bg={B.red} color="#fff" glow size={40}>The one that brings in money</Pill>
      </Arrive>
    </AbsoluteFill>
  );
};

const SComment: React.FC = () => {
  const { t } = useT();
  const at = C.comment + 0.05;
  const hk = aa("HK,", 65.6);
  const s = useSpr(hk, { damping: 9, stiffness: 200 });
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 60, right: 60, top: 360, display: "flex", flexDirection: "column", alignItems: "center" }}>
        <Eyebrow at={at}>YOUR FIRST TOOL</Eyebrow>
        <Gap h={30} />
        <KHead at={at + 0.05} size={100} align="center" words={["Which", "one", "do", "you", { w: "need?", hl: true }]} />
      </div>
      <Arrive at={at + 0.2} y={800}>
        <div style={{ width: 760, borderRadius: 40, background: "#05070C", border: "2px solid rgba(255,255,255,0.14)", padding: "40px 0 50px", textAlign: "center", fontFamily: F, boxShadow: "0 40px 100px rgba(0,0,0,0.6)" }}>
          <div style={{ fontSize: 44, fontWeight: 600, color: "#fff", display: "flex", justifyContent: "center", alignItems: "center", gap: 14 }}>
            <svg width={44} height={44} viewBox="0 0 24 24"><path d="M4 5h16v11H9l-5 4z" fill="none" stroke="#fff" strokeWidth={2.2} strokeLinejoin="round" /></svg>
            Comment
          </div>
          <div style={{ display: "inline-block", marginTop: 26, background: B.red, borderRadius: 26, padding: "18px 90px", fontSize: 170, fontWeight: 700, letterSpacing: "-0.03em", color: "#fff", lineHeight: 1, transform: `scale(${t < hk ? 0.85 : 0.85 + 0.15 * s})`, boxShadow: "0 20px 60px rgba(211,9,50,0.6)" }}>HK</div>
        </div>
      </Arrive>
      <Arrive at={aa("help", 66.6)} y={1290}>
        <div style={{ fontFamily: F, fontSize: 46, fontWeight: 550, color: "#fff", letterSpacing: "-0.02em" }}>I'll help you pick your first</div>
      </Arrive>
    </AbsoluteFill>
  );
};

const SEnd: React.FC = () => <SceneCTA at={C.end} urlAt={C.end + 0.5} waAt={C.end + 1.6} line={<>Unlock all 6 with a {hlSpan("Hong Kong company.")}</>} />;

const ProgressOverlay = Progress;

const def: ReelDef = {
  dur: R12_S,
  vo: "r12/vo.mp3",
  timing: T,
  cuts: [C.hook, C.asleep, C.morning, C.stripe, C.airwallex, C.wise, C.shopify, C.meta, C.wix, C.recap, C.luminos, C.one, C.comment, C.end],
  scenes: [SHook, SAsleep, SMorning, SStripe, SAirwallex, SWise, SShopify, SMeta, SWix, SRecap, SLumi, SOne, SComment, SEnd],
  danger: [[aa("Stripe,", 10.5), C.stripe - 0.1]],
  pops: [
    ...TOOLS.map((_, i) => 0.85 + i * 0.12),
    aa("customer", 8), aa("Stripe,", 10.5),
    aa("Stripe.", 16), aa("cards,", 17), aa("Apple", 18), aa("Google", 19),
    aa("Airwallex.", 22.5), aa("dollars,", 25.5), aa("euros,", 26.4), aa("pounds,", 27), aa("suppliers", 28),
    aa("Wise", 30.5), aa("details,", 32.5), aa("clients", 33.3), aa("real", 35.3),
    aa("Shopify.", 37.6), aa("Payments", 40.5),
    aa("Meta.", 43), aa("Verify", 43.8) + 0.7, aa("Facebook", 45.3),
    aa("Wix.", 49.5), aa("live", 51.2), aa("payments", 52.4),
    ...TOOLS.map((_, i) => aa("behind", 56) + i * 0.12),
    aa("money.", 64.5),
  ],
  booms: [aa("gone.", 14), aa("HK,", 65.6)],
};

export const R12: React.FC = () => (
  <AbsoluteFill>
    <ReelShell def={def} />
    <ProgressOverlay />
  </AbsoluteFill>
);
