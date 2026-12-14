import React from "react";
import { AbsoluteFill, interpolate } from "remotion";
import { Arrow, B, Card, Check, clamp, Cross, EASE, Eyebrow, F, Flag, HKFlag, KHead, prog, Small, useSpr, useT } from "./brand";
import { S } from "./timing";

const Top: React.FC<{ children: React.ReactNode }> = ({ children }) => <div style={{ position: "absolute", left: 64, right: 64, top: 360 }}>{children}</div>;
const Gap: React.FC<{ h?: number }> = ({ h = 34 }) => <div style={{ height: h }} />;

/** Generic arrival: spring up + fade, used for cards. */
const Arrive: React.FC<{ at: number; x?: number; y: number; w?: number; from?: "bottom" | "top" | "right" | "left" | "scale"; children: React.ReactNode; out?: number; rot?: number }> = ({ at, x = 540, y, w, from = "bottom", children, out, rot = 0 }) => {
  const { t } = useT();
  const s = useSpr(at, { damping: 15, stiffness: 160, mass: 0.8 });
  if (t < at - 0.05) return null;
  const ex = out !== undefined ? prog(t, out, out + 0.3) : 0;
  let tx = 0, ty = 0, sc = 1;
  if (from === "bottom") ty = (1 - s) * 260;
  if (from === "top") ty = (1 - s) * -260;
  if (from === "right") tx = (1 - s) * 500;
  if (from === "left") tx = (1 - s) * -500;
  if (from === "scale") sc = 0.5 + 0.5 * s;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, transform: `translateX(-50%) translate(${tx}px, ${ty - ex * 60}px) scale(${sc * (1 - ex * 0.1)}) rotate(${rot * (1 - s)}deg)`, opacity: Math.min(1, s * 2) * (1 - ex) }}>
      {children}
    </div>
  );
};

const Pill: React.FC<{ children: React.ReactNode; bg?: string; color?: string; size?: number; icon?: React.ReactNode; glow?: boolean }> = ({ children, bg = B.white, color = B.ink, size = 34, icon, glow }) => (
  <div style={{ display: "inline-flex", alignItems: "center", gap: 14, background: bg, color, borderRadius: 999, padding: `${size * 0.48}px ${size * 0.95}px`, fontFamily: F, fontWeight: 600, fontSize: size, letterSpacing: "-0.01em", whiteSpace: "nowrap", boxShadow: glow ? "0 20px 50px rgba(211,9,50,0.5), 0 0 40px rgba(211,9,50,0.35)" : "0 20px 50px rgba(0,0,0,0.35)" }}>
    {icon}
    {children}
  </div>
);

const Row: React.FC<{ at: number; l: React.ReactNode; r: React.ReactNode; rc?: string; last?: boolean }> = ({ at, l, r, rc = B.ink, last }) => {
  const { t } = useT();
  const s = prog(t, at, at + 0.4);
  return (
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 20, padding: "20px 2px", borderBottom: last ? undefined : `1.5px solid ${B.line}`, opacity: s, transform: `translateY(${(1 - s) * 20}px)`, fontFamily: F }}>
      <span style={{ fontSize: 33, fontWeight: 500, color: B.muted }}>{l}</span>
      <span style={{ fontSize: 33, fontWeight: 650, color: rc, display: "flex", alignItems: "center", gap: 8 }}>{r}</span>
    </div>
  );
};

const BankIcon: React.FC<{ s?: number; bg?: string }> = ({ s = 74, bg = B.ink }) => (
  <div style={{ width: s, height: s, borderRadius: s * 0.28, background: bg, display: "grid", placeItems: "center", flexShrink: 0 }}>
    <svg width={s * 0.6} height={s * 0.6} viewBox="0 0 44 44"><path d="M4 16 L22 6 L40 16 Z M8 18 h4 v14 h-4z M20 18 h4 v14 h-4z M32 18 h4 v14 h-4z M4 34 h36 v4 h-36z" fill="#fff" /></svg>
  </div>
);

/* ---------- Bank asks for proof (S4 - S7) ---------- */
export const SceneBank: React.FC = () => {
  const s4 = S(4);
  return (
    <AbsoluteFill>
      <Top>
        <KHead at={s4} size={112} words={["Your", "bank", "asks", "for", { w: "proof.", hl: true }]} />
      </Top>
      <Arrive at={s4 + 0.55} y={680} from="top">
        <Card style={{ width: 900, padding: "30px 34px", display: "flex", gap: 24, alignItems: "center" }}>
          <BankIcon />
          <div>
            <Small color={B.red}>YOUR BANK · NOW</Small>
            <div style={{ fontSize: 38, fontWeight: 600, letterSpacing: "-0.02em", lineHeight: 1.2, marginTop: 4 }}>Please justify these incoming transfers.</div>
          </div>
        </Card>
      </Arrive>
      <Arrive at={s4 + 0.9} y={900}>
        <Card style={{ width: 900, padding: "30px 40px" }}>
          <Small>PERSONAL ACCOUNT · LAST 7 DAYS</Small>
          <Row at={s4 + 1.1} l="Transfer · Sarah L." r="+€120" rc={B.green} />
          <Row at={s4 + 1.25} l="Transfer · Yanis K." r="+€85" rc={B.green} />
          <Row at={s4 + 1.4} l="Transfer · Léa M." r="+€60" rc={B.green} />
          <Row at={s4 + 1.55} l="Transfer · Omar B." r="+€140" rc={B.green} last />
        </Card>
      </Arrive>
      <Arrive at={S(5)} y={1330} x={330} from="left"><Pill size={30}>Where is it from?</Pill></Arrive>
      <Arrive at={S(6)} y={1330} x={770} from="right"><Pill size={30}>Why so many?</Pill></Arrive>
      <Arrive at={S(7) + 0.15} y={1420} from="scale"><Pill bg={B.red} color="#fff" glow size={38} icon={<Cross s={34} c="#fff" />}>Proof: none</Pill></Arrive>
    </AbsoluteFill>
  );
};

/* ---------- Tax office, trouble, blocked (S8 - S10) ---------- */
export const SceneTax: React.FC = () => {
  const { t } = useT();
  const s8 = S(8);
  const blockAt = 25.92;
  const lock = useSpr(blockAt, { damping: 9, stiffness: 260, mass: 0.6 });
  const pulse = 1 + Math.max(0, Math.sin((t - s8) * 6)) * 0.04;
  return (
    <AbsoluteFill>
      <Top>
        <Eyebrow at={s8} color="#FF9CAA">THE RISK</Eyebrow>
        <Gap />
        <KHead at={s8 + 0.05} size={104} words={["That", "can", "attract", "the", { w: "tax", hl: true }, { w: "office.", hl: true }]} />
      </Top>
      <Arrive at={22.25} y={760}>
        <div style={{ transform: `scale(${pulse})` }}>
          <Card style={{ width: 900, padding: "32px 36px", display: "flex", gap: 24, alignItems: "center" }}>
            <div style={{ width: 74, height: 74, borderRadius: 20, background: "#FFF1F4", display: "grid", placeItems: "center", flexShrink: 0 }}>
              <svg width={46} height={46} viewBox="0 0 44 44"><path d="M22 5 L41 39 H3 Z" fill={B.red} /><rect x={20} y={16} width={4} height={12} rx={2} fill="#fff" /><rect x={20} y={31} width={4} height={4} rx={2} fill="#fff" /></svg>
            </div>
            <div>
              <Small color={B.red}>TAX OFFICE · NOTICE</Small>
              <div style={{ fontSize: 38, fontWeight: 600, letterSpacing: "-0.02em", lineHeight: 1.2, marginTop: 4 }}>Undeclared income under review</div>
            </div>
          </Card>
        </div>
      </Arrive>
      <Arrive at={S(9)} y={1010} from="scale"><Pill size={36} icon={<Cross s={32} />}>Real trouble</Pill></Arrive>
      <Arrive at={S(10)} y={1150}>
        <Card style={{ width: 900, padding: "30px 40px", position: "relative" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <Small>PERSONAL ACCOUNT</Small>
            <span style={{ fontFamily: F, fontSize: 28, fontWeight: 650, color: t > blockAt ? B.red : B.green }}>{t > blockAt ? "● Blocked" : "● Active"}</span>
          </div>
          <div style={{ fontSize: 76, fontWeight: 550, letterSpacing: "-0.05em", marginTop: 6, color: t > blockAt ? "#B9C0CC" : B.ink }}>€6,420.00</div>
          {t > blockAt && (
            <div style={{ position: "absolute", right: 40, top: 92, transform: `scale(${interpolate(lock, [0, 1], [2.2, 1])})`, opacity: Math.min(1, lock * 3), width: 120, height: 120, borderRadius: 60, background: B.red, display: "grid", placeItems: "center", boxShadow: "0 20px 50px rgba(211,9,50,0.55)" }}>
              <svg width={60} height={60} viewBox="0 0 24 24"><rect x={5} y={11} width={14} height={10} rx={2} fill="#fff" /><path d="M8 11 V8 a4 4 0 0 1 8 0 V11" stroke="#fff" strokeWidth={2.4} fill="none" /></svg>
            </div>
          )}
        </Card>
      </Arrive>
    </AbsoluteFill>
  );
};

/* ---------- What you need: a real structure (S11) ---------- */
export const SceneNeed: React.FC = () => {
  const { t } = useT();
  const s = S(11);
  const ring = prog(t, s + 0.9, s + 2.2);
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <circle cx={540} cy={900} r={420} fill="none" stroke="rgba(255,156,170,0.35)" strokeWidth={2} pathLength={1} strokeDasharray={`${ring} 1`} transform="rotate(-90 540 900)" />
        <circle cx={540} cy={900} r={470} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth={2} strokeDasharray="4 16" />
      </svg>
      <div style={{ marginTop: -140, width: 900, textAlign: "center" }}>
        <Eyebrow at={s}>THE SOLUTION</Eyebrow>
        <Gap h={40} />
        <KHead at={s + 0.1} size={92} align="center" words={["What", "you", "need", "is"]} />
        <KHead at={28.24} size={190} align="center" stagger={0.12} words={["a", { w: "real", hl: true }]} />
        <KHead at={29.0} size={170} align="center" words={[{ w: "structure.", hl: true }]} />
      </div>
    </AbsoluteFill>
  );
};

/* ---------- Hong Kong company (S12 - S13) ---------- */
export const SceneCompany: React.FC = () => {
  const { t } = useT();
  const s12 = S(12);
  const flip = useSpr(s12 + 0.6, { damping: 16, stiffness: 110, mass: 0.9 });
  const seal = useSpr(31.5, { damping: 8, stiffness: 240, mass: 0.6 });
  return (
    <AbsoluteFill>
      <Top>
        <KHead at={s12} size={108} words={["Set", "up", "a", { w: "Hong", hl: true }, { w: "Kong", hl: true, node: <HKFlag h={72} /> }, "company."]} />
      </Top>
      <div style={{ position: "absolute", left: 120, right: 120, top: 700, transform: `perspective(1800px) rotateY(${interpolate(flip, [0, 1], [-95, 0])}deg)`, opacity: flip > 0.02 ? 1 : 0 }}>
        <Card style={{ padding: 0, height: 520, position: "relative", background: "#FCFAF4" }}>
          <div style={{ position: "absolute", inset: 22, border: "3px solid #D9C08A", borderRadius: 16 }} />
          <div style={{ position: "absolute", left: 64, top: 70 }}><Small color={B.muted}>CERTIFICATE OF INCORPORATION</Small></div>
          <div style={{ position: "absolute", left: 64, top: 130, fontSize: 74, fontWeight: 600, letterSpacing: "-0.045em", lineHeight: 1.02, color: B.ink }}>YOUR BRAND<br />LIMITED</div>
          <div style={{ position: "absolute", left: 64, top: 330, display: "flex", gap: 14, alignItems: "center" }}>
            <HKFlag h={44} />
            <span style={{ fontSize: 30, fontWeight: 600, color: B.muted }}>Hong Kong · Companies Registry</span>
          </div>
          <div style={{ position: "absolute", right: 56, bottom: 52, width: 132, height: 132, borderRadius: 66, background: "radial-gradient(circle, #F3D58A, #C99A3A)", border: "6px solid #F6E2A8", transform: `scale(${seal}) rotate(${(1 - seal) * -60}deg)`, display: "grid", placeItems: "center", boxShadow: "0 10px 30px rgba(150,110,30,0.35)" }}>
            <Check s={64} c="#8A6420" />
          </div>
        </Card>
      </div>
      <div style={{ position: "absolute", left: 120, top: 1270, display: "flex", flexDirection: "column", gap: 18 }}>
        {[
          { at: 32.3, txt: "A real company in Hong Kong" },
          { at: 34.1, txt: "Set up 100% remotely" },
          { at: 35.3, txt: "Paperwork handled by Luminos" },
        ].map((r) => {
          const s = prog(t, r.at, r.at + 0.45);
          return (
            <div key={r.txt} style={{ display: "flex", alignItems: "center", gap: 18, fontFamily: F, fontSize: 40, fontWeight: 550, color: "#fff", letterSpacing: "-0.02em", opacity: s, transform: `translateX(${(1 - s) * -40}px)` }}>
              <div style={{ width: 52, height: 52, borderRadius: 26, background: "rgba(217,30,67,0.18)", border: "1.5px solid rgba(255,156,170,0.5)", display: "grid", placeItems: "center" }}><Check s={30} c={B.pink} /></div>
              {r.txt}
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

/* ---------- Shopify store + payment (S14 - S15) ---------- */
export const SceneStore: React.FC = () => {
  const { t } = useT();
  const s14 = S(14);
  const tap = t > 43.4 ? interpolate(t, [43.4, 43.6, 43.8], [1, 0.93, 1], clamp) : 1;
  const paid = t > 43.75;
  return (
    <AbsoluteFill>
      <Top>
        <KHead at={s14} size={100} words={["A", { w: "Shopify", hl: true }, "store", "in", "your", "company's", "name."]} />
      </Top>
      <Arrive at={s14 + 0.6} y={720}>
        <div style={{ width: 900, borderRadius: 26, overflow: "hidden", boxShadow: "0 30px 80px rgba(7,23,35,0.5)", fontFamily: F }}>
          <div style={{ background: "#E9EDF4", padding: "16px 22px", display: "flex", alignItems: "center", gap: 10 }}>
            {["#FF5F57", "#FEBC2E", "#28C840"].map((c) => <span key={c} style={{ width: 16, height: 16, borderRadius: 8, background: c }} />)}
            <div style={{ marginLeft: 16, flex: 1, background: "#fff", borderRadius: 10, padding: "8px 18px", fontSize: 24, color: B.muted }}>yourbrand.com</div>
          </div>
          <div style={{ background: "#fff", padding: 30 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div style={{ fontSize: 36, fontWeight: 650, letterSpacing: "-0.03em" }}>YOUR BRAND</div>
              <Small>NEW DROP</Small>
            </div>
            <div style={{ display: "flex", gap: 18, marginTop: 22 }}>
              {[["#1B2436", "€45"], [B.red, "€80"], ["#C9B79C", "€120"]].map(([c, p], i) => {
                const s = prog(t, s14 + 0.9 + i * 0.15, s14 + 1.3 + i * 0.15);
                return (
                  <div key={i} style={{ flex: 1, background: B.soft, borderRadius: 18, padding: 18, opacity: s, transform: `translateY(${(1 - s) * 30}px)` }}>
                    <svg viewBox="0 0 100 90" style={{ width: "100%" }}><path d="M30 10 h40 l22 18 -12 14 -8 -6 v50 h-44 v-50 l-8 6 -12 -14 z" fill={c} /></svg>
                    <div style={{ fontSize: 28, fontWeight: 650, marginTop: 8 }}>{p}</div>
                  </div>
                );
              })}
            </div>
            <div style={{ fontSize: 22, color: B.muted, marginTop: 18 }}>Sold by YOUR BRAND LIMITED · Hong Kong</div>
          </div>
        </div>
      </Arrive>
      <Arrive at={40.3} y={1270} from="scale"><Pill bg={B.ink} color="#fff" size={32} icon={<Arrow s={30} />}>Payment link sent</Pill></Arrive>
      <Arrive at={S(15)} y={1080} from="bottom">
        <Card style={{ width: 640, padding: 34 }}>
          <Small>CHECKOUT · YOUR BRAND LIMITED</Small>
          <div style={{ fontSize: 64, fontWeight: 550, letterSpacing: "-0.04em", margin: "6px 0 18px" }}>€45.00</div>
          <div style={{ background: "#000", color: "#fff", borderRadius: 16, padding: "18px 0", textAlign: "center", fontSize: 34, fontWeight: 600, transform: `scale(${tap})` }}>{paid ? "✓ Paid" : " Pay"}</div>
          <div style={{ border: `2px solid ${B.line}`, borderRadius: 16, padding: "16px 0", textAlign: "center", fontSize: 30, fontWeight: 600, marginTop: 12 }}>Pay by card</div>
        </Card>
      </Arrive>
    </AbsoluteFill>
  );
};

/* ---------- No more personal transfers (S16 - S17) ---------- */
export const SceneNoTransfers: React.FC = () => {
  const { t } = useT();
  const s16 = S(16);
  const cross = prog(t, 45.4, 45.9);
  const bal = Math.round(interpolate(t, [44.6, 46.2], [0, 245], { ...clamp, easing: EASE }));
  return (
    <AbsoluteFill>
      <Top>
        <KHead at={s16} size={108} words={[{ w: "No", hl: true }, { w: "more", hl: true }, "personal", "transfers."]} />
      </Top>
      <Arrive at={s16 + 0.3} y={720}>
        <Card dark style={{ width: 900, padding: "28px 36px", position: "relative", opacity: 1 - cross * 0.4 }}>
          <Small color={B.mutedDark}>PERSONAL ACCOUNT</Small>
          <div style={{ fontSize: 40, fontWeight: 550, marginTop: 6, color: B.mutedDark }}>Customer transfers</div>
          <div style={{ position: "absolute", left: 30, right: 30, top: "50%", height: 6, background: B.red, borderRadius: 3, transformOrigin: "left", transform: `scaleX(${cross}) rotate(-3deg)`, boxShadow: "0 0 16px rgba(211,9,50,0.8)" }} />
        </Card>
      </Arrive>
      <Arrive at={s16 + 0.6} y={930}>
        <Card style={{ width: 900, padding: "30px 40px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <Small>YOUR BRAND LIMITED · HK BUSINESS ACCOUNT</Small>
            <HKFlag h={34} />
          </div>
          <div style={{ fontSize: 84, fontWeight: 550, letterSpacing: "-0.05em", marginTop: 4 }}>€{bal}.00</div>
          <Row at={44.7} l="Shopify · card" r="+€45" rc={B.green} />
          <Row at={45.0} l="Shopify · Apple Pay" r="+€120" rc={B.green} />
          <Row at={45.3} l="Shopify · card" r="+€80" rc={B.green} last />
        </Card>
      </Arrive>
      <Arrive at={S(17) + 0.5} y={1420} from="scale"><Pill bg={B.red} color="#fff" glow size={38} icon={<Check s={36} c="#fff" />}>A real structure</Pill></Arrive>
    </AbsoluteFill>
  );
};

/* ---------- Suppliers in China, Alipay (S18 - S19) ---------- */
export const SceneSuppliers: React.FC = () => {
  const { t } = useT();
  const s18 = S(18);
  const link = prog(t, 52.3, 52.9);
  return (
    <AbsoluteFill>
      <Top>
        <KHead at={s18} size={104} words={["And", "your", "suppliers", "in", { w: "China?", hl: true, node: <Flag h={70} /> }]} />
      </Top>
      <Arrive at={S(19) + 0.2} y={700} rot={-6}>
        <div style={{ width: 760, height: 470, borderRadius: 34, background: `linear-gradient(135deg, #1A2438 0%, #0C1425 60%, #3A0D1A 100%)`, border: "1.5px solid rgba(255,255,255,0.16)", boxShadow: "0 40px 100px rgba(0,0,0,0.55), 0 0 60px rgba(211,9,50,0.2)", position: "relative", fontFamily: F, color: "#fff", overflow: "hidden" }}>
          <div style={{ position: "absolute", left: -100, top: 140, width: 1000, height: 3, background: `linear-gradient(90deg, transparent, ${B.beam}, ${B.blush}, transparent)`, transform: "rotate(-18deg)", opacity: 0.8 }} />
          <div style={{ position: "absolute", left: 50, top: 50 }}><svg height={56} viewBox="-60 -60 120 120"><ellipse cx={0} cy={4} rx={50} ry={15} fill="none" stroke="white" strokeWidth={4} transform="rotate(-22)" /><path d="M2,0 L2,-30 A30,30 0 0,1 32,0 Z" fill="white" /><path d="M-2,0 L-2,30 A30,30 0 0,1 -32,0 Z" fill="white" /></svg></div>
          <div style={{ position: "absolute", right: 50, top: 56 }}><HKFlag h={44} /></div>
          <div style={{ position: "absolute", left: 50, top: 170, width: 96, height: 72, borderRadius: 14, background: "linear-gradient(135deg, #F1D48A, #C99A3A)" }} />
          <div style={{ position: "absolute", left: 50, top: 300, fontSize: 40, fontWeight: 600, letterSpacing: "0.02em" }}>YOUR BRAND LIMITED</div>
          <div style={{ position: "absolute", left: 50, top: 360, fontSize: 24, fontWeight: 600, letterSpacing: "0.14em", color: B.mutedDark }}>HK BUSINESS ACCOUNT</div>
        </div>
      </Arrive>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <line x1={540} y1={1190} x2={540} y2={1190 + 150 * link} stroke={B.pink} strokeWidth={5} strokeDasharray="10 10" />
      </svg>
      <Arrive at={52.4} y={1240} from="scale"><Pill bg="#1677FF" color="#fff" size={34}>Linked to Alipay</Pill></Arrive>
      <Arrive at={52.9} y={1380} from="scale"><Pill size={32} icon={<Flag h={30} />}>Supplier · Guangzhou <span style={{ color: B.green }}>Paid ✓</span></Pill></Arrive>
    </AbsoluteFill>
  );
};

/* ---------- Everything through the HK company (S20 - S22) ---------- */
export const SceneFlow: React.FC = () => {
  const { t } = useT();
  const s20 = S(20);
  const l1 = prog(t, 54.0, 54.6), l2 = prog(t, 54.6, 55.2);
  const hub = useSpr(55.3, { damping: 12, stiffness: 180 });
  const node = (x: number, y: number, at: number, label: string, sub: string, icon: React.ReactNode) => {
    const s = prog(t, at, at + 0.45);
    return (
      <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) scale(${0.6 + 0.4 * s})`, opacity: s }}>
        <Card dark style={{ padding: "24px 30px", display: "flex", flexDirection: "column", alignItems: "center", gap: 10, width: 300 }}>
          {icon}
          <div style={{ fontSize: 36, fontWeight: 600 }}>{label}</div>
          <Small color={B.mutedDark}>{sub}</Small>
        </Card>
      </div>
    );
  };
  return (
    <AbsoluteFill>
      <Top>
        <KHead at={s20} size={100} words={["Everything", "goes", "through", "your", { w: "Hong", hl: true }, { w: "Kong", hl: true }, { w: "company.", hl: true }]} />
      </Top>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <defs><linearGradient id="fl" x1="0" x2="1"><stop offset="0" stopColor={B.beam} /><stop offset="1" stopColor={B.blush} /></linearGradient></defs>
        <path d="M230 900 Q230 1120 470 1150" fill="none" stroke="url(#fl)" strokeWidth={6} pathLength={1} strokeDasharray={`${l1} 1`} style={{ filter: "drop-shadow(0 0 10px rgba(239,56,108,0.8))" }} />
        <path d="M850 900 Q850 1120 610 1150" fill="none" stroke="url(#fl)" strokeWidth={6} pathLength={1} strokeDasharray={`${l2} 1`} style={{ filter: "drop-shadow(0 0 10px rgba(239,56,108,0.8))" }} />
      </svg>
      {node(230, 830, 53.85, "Sales", "SHOPIFY · CARD", <Check s={44} c={B.pink} />)}
      {node(850, 830, 54.4, "Suppliers", "ALIPAY · CHINA", <Flag h={40} />)}
      <div style={{ position: "absolute", left: 540, top: 1190, transform: `translate(-50%,-50%) scale(${hub})` }}>
        <div style={{ background: B.red, color: "#fff", borderRadius: 28, padding: "30px 46px", fontFamily: F, textAlign: "center", boxShadow: "0 30px 80px rgba(211,9,50,0.55), 0 0 60px rgba(211,9,50,0.4)" }}>
          <div style={{ fontSize: 22, fontWeight: 650, letterSpacing: "0.14em", opacity: 0.85 }}>ONE COMPANY</div>
          <div style={{ fontSize: 48, fontWeight: 600, letterSpacing: "-0.03em", display: "flex", alignItems: "center", gap: 14 }}>YOUR BRAND LTD <HKFlag h={40} /></div>
        </div>
      </div>
      <Arrive at={S(22) + 0.3} y={1400} from="scale"><Pill size={36} icon={<Check s={34} />}>Your business is clear</Pill></Arrive>
    </AbsoluteFill>
  );
};

/* ---------- 0% tax (S23) ---------- */
export const SceneZero: React.FC = () => {
  const { t } = useT();
  const s23 = S(23);
  const zeroAt = 64.4;
  const z = useSpr(zeroAt, { damping: 10, stiffness: 150 });
  const v = interpolate(t, [zeroAt, zeroAt + 1.0], [16.5, 0], { ...clamp, easing: EASE });
  const label = t < zeroAt ? "16.5%" : v > 0.05 ? `${v.toFixed(1)}%` : "0%";
  return (
    <AbsoluteFill>
      <Top>
        <Eyebrow at={s23}>HONG KONG TAX</Eyebrow>
      </Top>
      <Arrive at={s23 + 0.2} y={470}>
        <Card style={{ width: 900, padding: "18px 40px" }}>
          <Row at={60.0} l="You live in Hong Kong" r={<><Cross s={30} /> No</>} rc={B.red} />
          <Row at={62.0} l="Office in Hong Kong" r={<><Cross s={30} /> None</>} rc={B.red} />
          <Row at={62.96} l="Staff in Hong Kong" r={<><Cross s={30} /> None</>} rc={B.red} last />
        </Card>
      </Arrive>
      {t > 63.7 && (
        <div style={{ position: "absolute", left: 0, right: 0, top: 860, textAlign: "center", fontFamily: F, opacity: prog(t, 63.7, 64.0) }}>
          <div style={{ fontSize: 330, fontWeight: 600, letterSpacing: "-0.07em", lineHeight: 1, transform: `scale(${t < zeroAt ? 0.7 : interpolate(z, [0, 1], [0.7, 1])})`, ...(t > zeroAt ? { background: `linear-gradient(100deg, #FF4D6D, ${B.pink} 60%, ${B.blush})`, WebkitBackgroundClip: "text", color: "transparent" } : { color: "rgba(255,255,255,0.35)" }), filter: t > zeroAt ? "drop-shadow(0 0 40px rgba(211,9,50,0.45))" : undefined }}>{label}</div>
          <div style={{ fontSize: 46, fontWeight: 550, color: "#fff", letterSpacing: "-0.02em", marginTop: 10, opacity: prog(t, 64.9, 65.3) }}>profits tax in Hong Kong*</div>
        </div>
      )}
      <div style={{ position: "absolute", left: 80, right: 80, top: 1330, textAlign: "center", fontFamily: F, fontSize: 24, lineHeight: 1.45, color: B.mutedDark, opacity: prog(t, 65.0, 65.4) }}>
        *On offshore profits, once accepted by the Hong Kong tax office (IRD). Otherwise 8.25% on the first HK$2M of profits.
      </div>
    </AbsoluteFill>
  );
};

/* ---------- Territorial system + personal tax (S24 - S25) ---------- */
export const SceneTerritorial: React.FC = () => {
  const { t } = useT();
  const s24 = S(24);
  const ring = prog(t, s24 + 0.3, s24 + 1.4);
  return (
    <AbsoluteFill>
      <Top>
        <KHead at={s24} size={104} words={["Hong", "Kong's", { w: "territorial", hl: true }, "tax", "system."]} />
      </Top>
      <div style={{ position: "absolute", left: 540, top: 1000, transform: "translate(-50%,-50%)" }}>
        <svg width={700} height={520} viewBox="0 0 700 520">
          <ellipse cx={350} cy={260} rx={330} ry={240} fill="rgba(255,255,255,0.04)" stroke="rgba(255,255,255,0.12)" strokeWidth={2} strokeDasharray="6 12" />
          <ellipse cx={350} cy={260} rx={150} ry={110} fill="rgba(217,30,67,0.16)" stroke={B.pink} strokeWidth={4} pathLength={1} strokeDasharray={`${ring} 1`} />
          <text x={350} y={250} textAnchor="middle" fontFamily={F} fontSize={34} fontWeight={600} fill="#fff">Profits made</text>
          <text x={350} y={292} textAnchor="middle" fontFamily={F} fontSize={34} fontWeight={600} fill="#fff">in Hong Kong</text>
          <text x={350} y={80} textAnchor="middle" fontFamily={F} fontSize={26} fontWeight={600} fill={B.mutedDark} letterSpacing="3">TAXED IN HK</text>
          <text x={350} y={470} textAnchor="middle" fontFamily={F} fontSize={26} fontWeight={600} fill={B.mutedDark} letterSpacing="3">PROFITS MADE ELSEWHERE: NOT TAXED IN HK</text>
        </svg>
      </div>
      <Arrive at={S(25) + 0.2} y={1380} from="scale"><Pill size={34}>Your personal tax: where you live</Pill></Arrive>
    </AbsoluteFill>
  );
};

/* ---------- Yearly filings (S26 - S27) ---------- */
export const SceneFilings: React.FC = () => {
  const s26 = S(26);
  const s27 = S(27);
  return (
    <AbsoluteFill>
      <Top>
        <KHead at={s26} size={104} words={["Yearly", "filings", "in", { w: "Hong", hl: true }, { w: "Kong?", hl: true }]} />
      </Top>
      <Arrive at={s26 + 0.4} y={700}>
        <Card style={{ width: 900, padding: "24px 40px" }}>
          <Small style={{ marginTop: 10 }}>EVERY YEAR</Small>
          <Row at={s26 + 0.6} l="Annual return" r={<Check s={34} />} />
          <Row at={s26 + 0.8} l="Profits tax return" r={<Check s={34} />} />
          <Row at={s26 + 1.0} l="Company secretary" r={<Check s={34} />} />
          <Row at={s26 + 1.2} l="Registered address" r={<Check s={34} />} last />
        </Card>
      </Arrive>
      <Arrive at={s27 + 0.1} y={1290} from="scale"><Pill bg={B.red} color="#fff" glow size={42} icon={<Check s={38} c="#fff" />}>We take care of them</Pill></Arrive>
    </AbsoluteFill>
  );
};

/* ---------- Call to action (S28 - end) ---------- */
export const SceneCTA: React.FC = () => {
  const { t } = useT();
  const s28 = S(28), s29 = S(29), s30 = S(30), s31 = S(31);
  const card = useSpr(s30, { damping: 16, stiffness: 120 });
  const url = "luminoscorp.com";
  const typed = Math.round(interpolate(t, [80.6, 81.9], [0, url.length], clamp));
  const wa = useSpr(s31 + 0.1, { damping: 13, stiffness: 160 });
  const head = 1 - prog(t, s30 - 0.1, s30 + 0.4);
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 64, right: 64, top: 380, opacity: head, transform: `translateY(${(1 - head) * -80}px)` }}>
        <KHead at={s28} size={108} words={["Want", "to", "sell", "with", { w: "China", hl: true, node: <Flag h={70} /> }, "the", "right", "way?"]} />
        <Gap h={50} />
        <KHead at={s29} size={108} words={["Start", "with", "a", { w: "real", hl: true }, { w: "structure.", hl: true }]} />
      </div>
      {t > s30 - 0.05 && (
        <div style={{ position: "absolute", left: 70, right: 70, top: 300, transform: `translateY(${(1 - card) * 700}px)`, opacity: card }}>
          <div style={{ borderRadius: 40, padding: "64px 56px", background: "linear-gradient(160deg, rgba(255,255,255,0.10), rgba(255,255,255,0.03))", border: "1.5px solid rgba(255,255,255,0.16)", boxShadow: "0 40px 120px rgba(0,0,0,0.5), 0 0 80px rgba(211,9,50,0.18)", fontFamily: F, color: "#fff", textAlign: "center" }}>
            <div style={{ display: "flex", justifyContent: "center" }}>
              <svg height={150} viewBox="0 0 420 130"><g transform="translate(8,8)"><g transform="translate(56,56)"><ellipse cx="0" cy="4" rx="50" ry="15" fill="none" stroke="white" strokeWidth="3" transform="rotate(-22)" /><path d="M2,0 L2,-30 A30,30 0 0,1 32,0 Z" fill="white" /><path d="M-2,0 L-2,30 A30,30 0 0,1 -32,0 Z" fill="white" /><line x1="0" y1="-34" x2="0" y2="34" stroke="#121A2C" strokeWidth="3.5" /><line x1="-34" y1="0" x2="34" y2="0" stroke="#121A2C" strokeWidth="3.5" /></g><text x="124" y="50" fontFamily={F} fontSize="52" fontWeight={300} fill="white" letterSpacing="-0.5">Luminos</text><text x="126" y="96" fontFamily="'Luminos Han', sans-serif" fontSize="30" fontWeight={300} fill="white" letterSpacing="7">徕米诺</text></g></svg>
            </div>
            <div style={{ fontSize: 78, fontWeight: 550, letterSpacing: "-0.05em", lineHeight: 1.05, marginTop: 40 }}>Set up your company<br /><span style={{ background: `linear-gradient(100deg, #FF4D6D, ${B.pink} 55%, ${B.blush})`, WebkitBackgroundClip: "text", color: "transparent" }}>in Hong Kong</span><br />without travelling.</div>
            <div style={{ fontSize: 66, fontWeight: 600, letterSpacing: "-0.03em", marginTop: 44, minHeight: 80 }}>
              {url.slice(0, typed)}
              {typed < url.length && <span style={{ color: B.red }}>|</span>}
            </div>
            <div style={{ display: "inline-flex", alignItems: "center", gap: 30, marginTop: 34, background: B.red, borderRadius: 18, padding: "30px 48px", fontSize: 40, fontWeight: 600, boxShadow: "0 18px 50px rgba(211,9,50,0.5)", transform: `scale(${1 + Math.max(0, Math.sin((t - 82) * 5)) * 0.03 * (t > 82 ? 1 : 0)})` }}>
              Set up my company <Arrow s={40} />
            </div>
            <div style={{ display: "flex", justifyContent: "center", marginTop: 40, opacity: wa, transform: `translateY(${(1 - wa) * 30}px)` }}>
              <div style={{ display: "flex", alignItems: "center", gap: 20, background: "rgba(255,255,255,0.08)", border: "1.5px solid rgba(255,255,255,0.14)", borderRadius: 999, padding: "18px 36px 18px 20px" }}>
                <div style={{ width: 64, height: 64, borderRadius: 32, background: "#25D366", display: "grid", placeItems: "center" }}>
                  <svg width={36} height={36} viewBox="0 0 32 32"><path d="M16 4a12 12 0 0 0-10.4 18L4 28l6.2-1.6A12 12 0 1 0 16 4z" fill="#fff" /><path d="M11.5 10.5c.4-.9 1-.9 1.4-.9l1 .1c.3.7 1 2.4 1.1 2.6.1.2.1.5-.1.7l-.6.8c-.2.2-.3.4-.1.8.6 1.1 1.6 2.2 2.9 2.9.4.2.6.1.8-.1l.8-1c.2-.3.5-.3.8-.2l2.4 1.1c.3.2.3 1.2-.2 1.9-.6.7-1.8 1.2-2.9.9-3.2-.9-6.2-3.8-7.1-6.9-.3-1.1-.1-2.1.6-2.7z" fill="#25D366" /></svg>
                </div>
                <div style={{ textAlign: "left" }}>
                  <div style={{ fontSize: 24, fontWeight: 600, color: B.mutedDark, letterSpacing: "0.1em" }}>QUESTIONS? WHATSAPP</div>
                  <div style={{ fontSize: 44, fontWeight: 600, letterSpacing: "-0.02em" }}>+852 6645 5426</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </AbsoluteFill>
  );
};
