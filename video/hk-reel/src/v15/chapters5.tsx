/** YouTube #5 "Luminos, your base in Asia" (home page video), chapters g00..g06 (local time = voice start). */
import React from "react";
import { AbsoluteFill, interpolate } from "remotion";
import { Arrow, B, Card, Check, EASE_IO, F, Flag, HKFlag, hl, KHead, LogoLockup, prog, Small, useSpr, useT } from "../v14/brand";
import { Clip, MediaFrame, Photo, Pop, SceneH } from "./yt";
import { HeadBlock, I, IconBox, PillMark, RevealRow } from "./parts";
import { Chip, InfoCard } from "./chapters2";
import { LANG, T, W } from "./i18n5";
const CURX: Record<string, [number, number, number, number]> = { en: [830, 1010, 1170, 1520], fr: [818, 1005, 1175, 1560], es: [768, 952, 1128, 1556], zh: [940, 1105, 1270, 1585] };

const ic = (d: React.ReactNode, s = 50) => (
  <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={B.red} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">{d}</svg>
);
const I2 = {
  cart: ic(<><circle cx={9} cy={20} r={1.4} /><circle cx={17} cy={20} r={1.4} /><path d="M3 4 H6 L8.5 15 H18.5 L20.5 7 H7" /></>),
  factory: ic(<><path d="M3 21 V10 L9 13 V10 L15 13 V6 H20 V21 Z" /><path d="M7 17 H9 M12 17 H14 M16.5 17 H18" /></>),
  invoice: ic(<><path d="M6 3 H18 V21 L15 19 L12 21 L9 19 L6 21 Z" /><path d="M9 8 H15 M9 12 H15 M9 15 H12" /></>),
  plane: ic(<><path d="M2.5 13.5 L21 5 L16 20 L11.5 14.5 Z" /><path d="M11.5 14.5 L21 5" /></>),
  team: ic(<><circle cx={9} cy={8} r={3} /><circle cx={17} cy={9} r={2.4} /><path d="M3 20 C3 15 6 13.5 9 13.5 C12 13.5 15 15 15 20" /><path d="M15.5 13.6 C18.5 13.6 21 15 21 19" /></>),
  store: ic(<><path d="M4 9 L5.5 4 H18.5 L20 9" /><path d="M4 9 H20 V20 H4 Z" /><path d="M10 20 V14 H14 V20" /></>),
};

/** Small need card with an alert badge. */
const Need: React.FC<{ icon: React.ReactNode; title: string; sub: string; badge?: React.ReactNode }> = ({ icon, title, sub, badge }) => (
  <Card style={{ width: 760, padding: "30px 36px", display: "flex", gap: 26, alignItems: "center", position: "relative" }}>
    <IconBox>{icon}</IconBox>
    <div style={{ flex: 1 }}>
      <div style={{ fontSize: 38, fontWeight: 600, letterSpacing: "-0.025em", lineHeight: 1.1 }}>{title}</div>
      <div style={{ fontSize: 25, fontWeight: 500, color: B.muted, marginTop: 6 }}>{sub}</div>
    </div>
    {badge}
  </Card>
);

/* ======================= G00 NEEDS ======================= */
export const G00: React.FC = () => (
  <>
    <SceneH from={0} to={14.35} first>
      <HeadBlock at={-1} eyebrow={T("SOUND FAMILIAR?")} words={W(["Your", "business", "is", { w: "international.", hl: true }])} size={84} y={140} />
      <div style={{ position: "absolute", left: 160, top: 370, display: "grid", gridTemplateColumns: "760px 760px", gap: 36 }}>
        <Pop at={0.2} x={0} y={0} inline from="left"><Need icon={I2.cart} title={T("You sell online")} sub={T("and your payment provider keeps asking questions")} badge={<div style={{ fontFamily: F, fontSize: 22, fontWeight: 700, color: B.white, background: B.red, borderRadius: 999, padding: "8px 16px" }}>!</div>} /></Pop>
        <Pop at={4.1} x={0} y={0} inline from="right"><Need icon={I2.factory} title={T("You buy in China")} sub={T("paying factories is a headache")} badge={<Flag h={44} />} /></Pop>
        <Pop at={7.9} x={0} y={0} inline from="left"><Need icon={I2.invoice} title={T("Clients abroad")} sub={T("you invoice in other countries")} /></Pop>
        <Pop at={10.4} x={0} y={0} inline from="right"><Need icon={I2.plane} title={T("Sell in China, or visit")} sub={T("your suppliers on the ground")} badge={<Flag h={44} />} /></Pop>
      </div>
    </SceneH>
    <SceneH from={14.35} to={18.4}>
      <AbsoluteFill style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 40, paddingBottom: 140 }}>
        <KHead at={14.45} size={100} align="center" words={W(["One", "company", "in", { w: "Asia", hl: true }])} />
        <Pop at={16.4} x={0} y={0} inline from="bottom"><PillMark at={16.4} text={T("to make all of this simpler")} glow size={46} /></Pop>
      </AbsoluteFill>
    </SceneH>
  </>
);

/* ======================= G01 HONG KONG COMPANY ======================= */
const Cur: React.FC<{ at: number; sym: string; code: string }> = ({ at, sym, code }) => (
  <Pop at={at} x={0} y={0} inline from="scale">
    <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "14px 24px", borderRadius: 999, background: B.soft, fontFamily: F, fontSize: 32, fontWeight: 650 }}>
      <span style={{ color: B.red }}>{sym}</span>{code}
    </div>
  </Pop>
);
export const G01: React.FC = () => {
  const { t } = useT();
  return (
    <>
      <SceneH from={0.25} to={6.0}>
        <div style={{ position: "absolute", left: 160, top: 170, display: "flex", flexDirection: "column", gap: 34, width: 1000 }}>
          <Small color="#AEB9CD" style={{ fontSize: 26, letterSpacing: "0.14em", fontWeight: 650 }}>{T("FOR MANY ENTREPRENEURS, THE ANSWER IS")}</Small>
          <div style={{ display: "flex", alignItems: "center", gap: 30 }}>
            <Pop at={2.3} x={0} y={0} inline from="scale"><HKFlag h={96} /></Pop>
            <KHead at={2.35} size={100} words={W(["A", { w: "Hong Kong", hl: true }, "company"])} />
          </div>
          <Pop at={3.7} x={0} y={0} inline from="left"><Chip size={40}>{I.laptop} {T("Set up remotely, without travelling")}</Chip></Pop>
        </div>
        <Pop at={1.0} x={1480} y={500} from="right">
          <MediaFrame w={440} h={700} label={T("Your company kit")}><Clip src="yt/kit_open_v.mp4" start={0} at={1.0} dur={5} /></MediaFrame>
        </Pop>
      </SceneH>
      <SceneH from={6.0} to={13.3}>
        <HeadBlock at={6.05} eyebrow={T("ONE COMPANY TO")} words={W(["Work", { w: "worldwide", hl: true }])} size={90} y={130} />
        <div style={{ position: "absolute", left: 160, top: 360, display: "flex", gap: 32 }}>
          <Pop at={6.4} x={0} y={0} inline><InfoCard icon={I2.invoice} title={T("Invoice clients")} sub={T("anywhere in the world")} w={500} /></Pop>
          <Pop at={8.2} x={0} y={0} inline><InfoCard icon={<Flag h={50} />} title={T("Pay suppliers")} sub={T("in China, simply")} w={500} /></Pop>
          <Pop at={10.0} x={0} y={0} inline>
            <Card style={{ width: 540, padding: "36px 38px", display: "flex", flexDirection: "column", gap: 18 }}>
              <IconBox>{I.bank}</IconBox>
              <div style={{ fontSize: 44, fontWeight: 600, letterSpacing: "-0.03em", lineHeight: 1.05 }}>{T("Business account")}</div>
              <div style={{ display: "flex", gap: 12 }}>
                <Cur at={10.4} sym="$" code="USD" />
                <Cur at={10.96} sym="€" code="EUR" />
                <Cur at={11.68} sym="¥" code="CNY" />
              </div>
            </Card>
          </Pop>
        </div>
      </SceneH>
      <SceneH from={13.3} to={19.3}>
        <AbsoluteFill style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 20, paddingBottom: 150 }}>
          <Small color="#AEB9CD" style={{ fontSize: 28, letterSpacing: "0.14em", fontWeight: 650, opacity: prog(t, 13.5, 13.9) }}>{T("PROFITS MADE OUTSIDE HONG KONG")}</Small>
          <div style={{ fontFamily: F, fontSize: 260, fontWeight: 600, letterSpacing: "-0.06em", lineHeight: 0.95, ...hl, paddingRight: 30, opacity: prog(t, 16.3, 16.8), transform: `scale(${0.85 + 0.15 * prog(t, 16.3, 16.8)})` }}>0%</div>
          <div style={{ fontFamily: F, fontSize: 34, fontWeight: 550, color: B.white, opacity: prog(t, 17.3, 17.7) }}>
            <span style={{ color: B.pink }}>*</span> {T("only if the offshore conditions are met")}
          </div>
        </AbsoluteFill>
      </SceneH>
    </>
  );
};

/* ======================= G02 CHINA COMPANY ======================= */
export const G02: React.FC = () => (
  <>
    <SceneH from={0.25} to={7.0}>
      <div style={{ position: "absolute", left: 160, top: 150, display: "flex", flexDirection: "column", gap: 30, width: 1100 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 28 }}>
          <Pop at={4.8} x={0} y={0} inline from="scale"><Flag h={90} /></Pop>
          <KHead at={4.85} size={92} words={W(["A", "company", "in", { w: "mainland China", hl: true }])} />
        </div>
        <Small color="#AEB9CD" style={{ fontSize: 28, fontWeight: 600 }}>{T("If you want to:")}</Small>
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <RevealRow at={0.5} text={T("Sell locally")} mark="check" dark size={44} />
          <RevealRow at={1.6} text={T("Build a team")} mark="check" dark size={44} />
          <RevealRow at={2.64} text={T("Manage local payments")} mark="check" dark size={44} />
        </div>
      </div>
      <Pop at={0.6} x={1500} y={500} from="right">
        <MediaFrame w={480} h={640} label={T("Business licence")}><Photo src="yt5/business-licence-v2.jpg" at={0.6} dur={7} /></MediaFrame>
      </Pop>
    </SceneH>
    <SceneH from={7.0} to={16.1}>
      <HeadBlock at={7.05} eyebrow={T("WITH LUMINOS")} words={W(["We", "handle", "it", { w: "with you", hl: true }])} size={86} y={120} />
      <div style={{ position: "absolute", left: 160, top: 330, display: "flex", flexDirection: "column", gap: 20 }}>
        <RevealRow at={7.36} text={T("City and structure, reviewed together")} mark="num" n={1} dark size={40} />
        <RevealRow at={9.44} text={T("Registration file prepared")} mark="num" n={2} dark size={40} />
        <RevealRow at={11.5} text={T("Tax registration")} mark="num" n={3} dark size={40} />
        <RevealRow at={13.0} text={T("Audit and annual renewal")} mark="num" n={4} dark size={40} sub={T("year after year")} />
      </div>
      <Pop at={7.6} x={1480} y={480} from="right">
        <MediaFrame w={430} h={720} label={T("Tax office, Guangzhou")}><Clip src="yt5/tax-office-hall.mp4" start={0} at={7.6} dur={7} /></MediaFrame>
      </Pop>
      <Pop at={11.9} x={1180} y={760} from="scale">
        <div style={{ width: 300, height: 300, borderRadius: 26, overflow: "hidden", border: "2px solid rgba(255,255,255,0.18)", boxShadow: "0 30px 80px rgba(0,0,0,0.5)" }}><Photo src="yt5/company-seals.jpg" at={11.9} dur={5} /></div>
      </Pop>
    </SceneH>
  </>
);

/* ======================= G03 CHINA VISAS ======================= */
const Visa: React.FC<{ letter: string; title: string; sub: string }> = ({ letter, title, sub }) => (
  <Card style={{ width: 480, padding: "34px 38px", display: "flex", flexDirection: "column", gap: 16 }}>
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
      <div style={{ fontSize: 96, fontWeight: 650, letterSpacing: "-0.05em", lineHeight: 1, ...hl, paddingRight: 10 }}>{letter}</div>
      <Flag h={46} />
    </div>
    <div style={{ fontSize: 42, fontWeight: 600, letterSpacing: "-0.03em" }}>{title}</div>
    <div style={{ fontSize: 26, fontWeight: 500, color: B.muted, lineHeight: 1.3 }}>{sub}</div>
  </Card>
);
export const G03: React.FC = () => {
  const { t } = useT();
  return (
    <>
      <SceneH from={0.25} to={7.6}>
        <HeadBlock at={0.3} eyebrow={T("CHINA VISAS")} words={W(["You", "need", "to", { w: "travel?", hl: true }])} size={96} y={130} />
        <div style={{ position: "absolute", left: 160, top: 380, display: "flex", gap: 30 }}>
          <Pop at={1.6} x={0} y={0} inline><Visa letter="M" title={T("Business")} sub={T("meet suppliers, visit a trade fair")} /></Pop>
          <Pop at={5.0} x={0} y={0} inline><Visa letter="L" title={T("Tourist")} sub={T("travel and discover China")} /></Pop>
          <Pop at={6.3} x={0} y={0} inline><Visa letter="Q / S" title={T("Family visit")} sub={T("see your family in China")} /></Pop>
        </div>
      </SceneH>
      <SceneH from={7.6} to={15.8}>
        <HeadBlock at={7.65} eyebrow={T("WITH LUMINOS")} words={W(["Guided", { w: "step by step", hl: true }])} size={86} y={120} />
        <div style={{ position: "absolute", left: 160, top: 330, display: "flex", flexDirection: "column", gap: 22 }}>
          <RevealRow at={7.84} text={T("Which visa fits your trip")} mark="check" dark size={42} />
          <RevealRow at={9.84} text={T("Which documents to prepare")} mark="check" dark size={42} />
          <RevealRow at={11.6} text={T("We check them with you")} mark="check" dark size={42} />
          <RevealRow at={12.9} text={T("Followed on WhatsApp until you leave")} mark="check" dark size={42} />
        </div>
        <Pop at={8.0} x={1480} y={490} from="right">
          <MediaFrame w={480} h={660} label={T("Visa file, checked")}>
            <Photo src="yt5/foreigner-application-v2.jpg" at={8.0} dur={8} />
            <div style={{ position: "absolute", inset: 0, opacity: prog(t, 12.7, 13.1) }}>
              <Clip src="yt5/visa-client-support.mp4" start={0} at={12.7} zoom={[1.05, 1.1]} dur={3} />
            </div>
          </MediaFrame>
        </Pop>
      </SceneH>
    </>
  );
};

/* ======================= G04 THAT'S LUMINOS ======================= */
const Step: React.FC<{ at: number; n: string; title: string }> = ({ at, n, title }) => (
  <Pop at={at} x={0} y={0} inline from="bottom">
    <Card style={{ width: 500, minHeight: 250, padding: "36px 40px", display: "flex", flexDirection: "column", gap: 16 }}>
      <div style={{ fontSize: 80, fontWeight: 600, letterSpacing: "-0.05em", lineHeight: 1, ...hl, paddingRight: 8, alignSelf: "flex-start" }}>{n}</div>
      <div style={{ fontSize: 42, fontWeight: 600, letterSpacing: "-0.03em", lineHeight: 1.1 }}>{title}</div>
    </Card>
  </Pop>
);
export const G04: React.FC = () => {
  const { t } = useT();
  return (
    <>
      <SceneH from={0.0} to={7.0}>
        <AbsoluteFill style={{ display: "flex", flexDirection: "column", alignItems: "center", paddingTop: 170, gap: 44 }}>
          <Pop at={0.1} x={0} y={0} inline from="scale"><LogoLockup h={170} /></Pop>
          <div style={{ display: "flex", gap: 24 }}>
            <Pop at={1.36} x={0} y={0} inline><Chip size={40}><HKFlag h={36} /> {T("Hong Kong")}</Chip></Pop>
            <Pop at={2.08} x={0} y={0} inline><Chip size={40}><Flag h={36} /> {T("Mainland China")}</Chip></Pop>
            <Pop at={3.36} x={0} y={0} inline><Chip size={40}>{I.passport} {T("China visas")}</Chip></Pop>
          </div>
          <Pop at={4.4} x={0} y={0} inline from="bottom"><PillMark at={4.4} text={T("One team, one dedicated contact")} glow size={44} /></Pop>
        </AbsoluteFill>
      </SceneH>
      <SceneH from={7.0} to={12.6}>
        <HeadBlock at={7.05} eyebrow={T("HOW IT WORKS")} words={W(["Simple,", { w: "from start to finish", hl: true }])} size={80} y={120} />
        <div style={{ position: "absolute", left: 160, top: 340, display: "flex", gap: 30 }}>
          <Step at={7.28} n="01" title={T("You tell us about your project")} />
          <Step at={8.96} n="02" title={T("We prepare your file")} />
          <Step at={10.16} n="03" title={T("We follow it to the end")} />
        </div>
        <div style={{ position: "absolute", left: 1270, top: 640, fontFamily: F, fontSize: 38, fontWeight: 650, color: B.pink, opacity: prog(t, 11.9, 12.2) }}>{T("...and after.")}</div>
      </SceneH>
      <SceneH from={12.6} to={15.3}>
        <div style={{ position: "absolute", left: 0, right: 0, top: 110, display: "flex", justifyContent: "center" }}>
          <KHead at={12.65} size={76} align="center" words={W(["Real", "people,", "on", "the", "ground", "in", { w: "Asia", hl: true }])} />
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 250, display: "flex", justifyContent: "center", gap: 30 }}>
          <Pop at={12.7} x={0} y={0} inline from="bottom"><MediaFrame w={440} h={600}><Photo src="yt/team.png" at={12.7} dur={3} /></MediaFrame></Pop>
          <Pop at={12.9} x={0} y={0} inline from="bottom"><MediaFrame w={440} h={600}><Clip src="yt/staff_box.mp4" start={2} at={12.9} dur={3} /></MediaFrame></Pop>
          <Pop at={13.1} x={0} y={0} inline from="bottom"><MediaFrame w={440} h={600}><Clip src="yt/wall1.mp4" start={0.5} at={13.1} dur={3} /></MediaFrame></Pop>
        </div>
      </SceneH>
    </>
  );
};

/* ======================= G05 GUIDED TOUR OF THE SITE ======================= */
const Cursor: React.FC = () => (
  <svg width={46} height={46} viewBox="0 0 24 24" style={{ filter: "drop-shadow(0 4px 8px rgba(0,0,0,0.45))" }}>
    <path d="M4 2 L4 19 L8.5 15 L11.5 21.5 L14.2 20.3 L11.3 14 L17.5 14 Z" fill="#fff" stroke="#101827" strokeWidth={1.4} strokeLinejoin="round" />
  </svg>
);
type KF = [number, number, number];
const path = (t: number, kf: KF[]) => {
  const ts = kf.map((k) => k[0]);
  const ease = { easing: EASE_IO, extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const };
  let x = kf[0][1], y = kf[0][2];
  for (let i = 1; i < kf.length; i++) {
    const a = kf[i - 1], b = kf[i];
    if (t >= a[0] && t <= b[0]) { x = interpolate(t, [a[0], b[0]], [a[1], b[1]], ease); y = interpolate(t, [a[0], b[0]], [a[2], b[2]], ease); }
    else if (t > b[0]) { x = b[1]; y = b[2]; }
  }
  void ts;
  return { x, y };
};
const PageCard: React.FC<{ at: number; icon: React.ReactNode; title: string }> = ({ at, icon, title }) => {
  const { t } = useT();
  const p = prog(t, at, at + 0.4);
  return (
    <div style={{ width: 360, padding: "26px 28px", borderRadius: 18, background: B.white, border: `1.5px solid ${B.line}`, display: "flex", flexDirection: "column", gap: 14, opacity: p, transform: `translateY(${(1 - p) * 24}px)` }}>
      <IconBox s={70}>{icon}</IconBox>
      <div style={{ fontSize: 30, fontWeight: 600, letterSpacing: "-0.02em", color: B.ink }}>{title}</div>
      {[0.9, 0.7].map((w, i) => <div key={i} style={{ height: 9, width: `${w * 100}%`, borderRadius: 5, background: "#E2E8F2" }} />)}
    </div>
  );
};
export const G05: React.FC = () => {
  const { t } = useT();
  // menu items x centres inside the browser (browser left = 210)
  const menu: { label: React.ReactNode; at: number; x: number }[] = [
    { label: <><HKFlag h={22} /> {T("Hong Kong")}</>, at: 3.28, x: 830 },
    { label: <><Flag h={22} /> {T("China")}</>, at: 4.08, x: 1010 },
    { label: T("China visas"), at: 4.88, x: 1170 },
  ];
  const active = t >= 4.88 ? 2 : t >= 4.08 ? 1 : t >= 3.28 ? 0 : -1;
  const [x1, x2, x3, x4] = CURX[LANG.cur] ?? CURX.en;
  const cur = path(t, [[0.2, 1200, 760], [1.6, 1120, 560], [3.1, x1, 196], [3.9, x2, 196], [4.7, x3, 196], [6.0, x3, 196], [6.6, 1150, 520], [10.4, 1150, 520], [11.1, x4, 196], [12.4, x4, 196], [13.0, 1640, 760]]);
  const click = (a: number) => 1 - 0.18 * (prog(t, a, a + 0.08) - prog(t, a + 0.1, a + 0.25));
  const btnPress = 1 - 0.06 * (prog(t, 11.25, 11.33) - prog(t, 11.35, 11.55));
  const pageSwap = prog(t, 5.9, 6.3);
  const wa = useSpr(12.5, { damping: 14, stiffness: 160 });
  return (
    <SceneH from={0.25} to={14.5}>
      <Pop at={0.2} x={960} y={500} from="bottom">
        <div style={{ width: 1500, height: 780, borderRadius: 22, background: B.page, overflow: "hidden", boxShadow: "0 40px 120px rgba(0,0,0,0.6), 0 0 0 2px rgba(255,255,255,0.12)", fontFamily: F, position: "relative" }}>
          {/* browser bar */}
          <div style={{ height: 56, background: "#E9EDF4", display: "flex", alignItems: "center", gap: 10, padding: "0 22px" }}>
            {["#FF5F57", "#FEBC2E", "#28C840"].map((c) => <div key={c} style={{ width: 14, height: 14, borderRadius: 7, background: c }} />)}
            <div style={{ marginLeft: 24, flex: 1, height: 34, borderRadius: 10, background: B.white, display: "flex", alignItems: "center", padding: "0 18px", fontSize: 20, color: B.muted, fontWeight: 500 }}>
              🔒 luminoscorp.com{active >= 0 && t >= 6.0 ? ["/hong-kong", "/china", "/china-visa"][active] : ""}
            </div>
          </div>
          {/* site nav */}
          <div style={{ height: 84, background: B.night, display: "flex", alignItems: "center", padding: "0 36px", gap: 30, position: "relative" }}>
            <LogoLockup h={50} />
            <div style={{ flex: 1 }} />
            {menu.map((m, i) => (
              <div key={i} style={{ position: "relative", display: "flex", alignItems: "center", gap: 8, fontSize: 22, fontWeight: 600, color: active === i ? B.white : "#C9D2E3", padding: "8px 14px", borderRadius: 10, background: active === i ? "rgba(255,255,255,0.10)" : "transparent" }}>
                {m.label}
                <div style={{ position: "absolute", left: 14, right: 14, bottom: -2, height: 3, borderRadius: 2, background: B.red, transform: `scaleX(${active === i ? 1 : 0})` }} />
              </div>
            ))}
            <div style={{ fontSize: 22, fontWeight: 500, color: "#C9D2E3" }}>{T("Our team")}</div>
            <div style={{ transform: `scale(${btnPress})`, background: B.red, color: B.white, fontSize: 22, fontWeight: 650, padding: "14px 22px", borderRadius: 10, boxShadow: t > 11.2 ? "0 0 0 6px rgba(217,30,67,0.25)" : "none" }}>{T("Set up my company")}</div>
          </div>
          {/* hero (home) */}
          <div style={{ position: "absolute", left: 0, right: 0, top: 140, bottom: 0, background: B.night, opacity: 1 - pageSwap }}>
            <div style={{ position: "absolute", left: 80, top: 90, width: 1250 }}>
              <div style={{ fontSize: 22, fontWeight: 650, letterSpacing: "0.14em", color: "#AEB9CD" }}>{T("HONG KONG · CHINA · CHINA VISAS")}</div>
              <div style={{ fontSize: 84, fontWeight: 600, letterSpacing: "-0.04em", lineHeight: 1.02, color: B.white, marginTop: 20 }}>{T("Your base in Asia, ")}<span style={hl}>{T("with one team.")}</span></div>
            </div>
            <div style={{ position: "absolute", left: 80, top: 420, display: "flex", gap: 24 }}>
              {[[<HKFlag h={34} />, T("Hong Kong company")], [<Flag h={34} />, T("China company")], [I.passport, T("China visas")]].map(([f, l], i) => (
                <div key={i} style={{ display: "flex", alignItems: "center", gap: 14, padding: "22px 28px", borderRadius: 16, background: "#1A2234", border: "1.5px solid rgba(255,255,255,0.14)", color: B.white, fontSize: 26, fontWeight: 600 }}>{f}{l}</div>
              ))}
            </div>
          </div>
          {/* service page */}
          <div style={{ position: "absolute", left: 0, right: 0, top: 140, bottom: 0, opacity: pageSwap, padding: "56px 80px" }}>
            <div style={{ fontSize: 22, fontWeight: 650, letterSpacing: "0.14em", color: B.red }}>{T("CHINA VISAS")}</div>
            <div style={{ fontSize: 56, fontWeight: 600, letterSpacing: "-0.035em", color: B.ink, marginTop: 10 }}>{T("Everything is on the page")}</div>
            <div style={{ display: "flex", gap: 26, marginTop: 40 }}>
              <PageCard at={7.1} icon={I.clock} title={T("The steps")} />
              <PageCard at={7.85} icon={I.doc} title={T("The documents")} />
              <PageCard at={9.1} icon={I.chat} title={T("How we support you")} />
            </div>
          </div>
          {/* WhatsApp bubble */}
          {t > 12.45 && (
            <div style={{ position: "absolute", right: 40, bottom: 40, transform: `scale(${wa})`, transformOrigin: "100% 100%", display: "flex", alignItems: "center", gap: 16, padding: "20px 28px", borderRadius: 999, background: "#25D366", color: B.white, fontSize: 28, fontWeight: 650, boxShadow: "0 20px 50px rgba(0,0,0,0.35)" }}>
              <svg width={36} height={36} viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth={2}><path d="M4 20 L5.3 16.2 A8 8 0 1 1 8 18.8 Z" /></svg>
              WhatsApp +852 6645 5426
            </div>
          )}
          {/* cursor (browser coords) */}
          <div style={{ position: "absolute", left: cur.x - 210 - 8, top: cur.y - 110 - 4, transform: `scale(${Math.min(click(3.3), click(4.1), click(4.9), click(11.25))})`, transformOrigin: "0 0" }}><Cursor /></div>
        </div>
      </Pop>
    </SceneH>
  );
};

/* ======================= G06 CTA ======================= */
export const G06_END = 10.0;
export const G06: React.FC = () => {
  const { t } = useT();
  return (
    <SceneH from={0.15} to={G06_END} last>
      <AbsoluteFill>
        <Pop at={0.2} x={960} y={230} from="scale"><LogoLockup h={140} /></Pop>
        <div style={{ position: "absolute", top: 350, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
          <KHead at={0.25} size={96} align="center" words={W(["Your", "base", "in", "Asia,", { w: "with", hl: true }, { w: "one", hl: true }, { w: "team.", hl: true }])} />
        </div>
        <div style={{ position: "absolute", top: 540, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 30 }}>
          <Pop at={2.6} x={0} y={0} inline from="bottom">
            <div style={{ display: "inline-flex", alignItems: "center", gap: 16, background: B.red, color: B.white, padding: "26px 40px", borderRadius: 12, fontFamily: F, fontSize: 40, fontWeight: 600, boxShadow: "0 20px 50px rgba(211,9,50,0.5)" }}>WhatsApp +852 6645 5426 <Arrow s={34} /></div>
          </Pop>
          <Pop at={3.2} x={0} y={0} inline from="bottom">
            <div style={{ display: "inline-flex", alignItems: "center", gap: 16, background: B.white, color: B.ink, padding: "26px 40px", borderRadius: 12, fontFamily: F, fontSize: 40, fontWeight: 600 }}>luminoscorp.com <Arrow s={34} c={B.ink} /></div>
          </Pop>
        </div>
        <div style={{ position: "absolute", top: 710, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 18, fontFamily: F, fontSize: 30, color: "#AEB9CD", fontWeight: 500, opacity: prog(t, 4.4, 4.9) }}>
          <Check s={30} c={B.pink} /> {T("Hong Kong")} <span style={{ opacity: 0.4 }}>·</span> {T("Mainland China")} <span style={{ opacity: 0.4 }}>·</span> {T("China visas")}
        </div>
      </AbsoluteFill>
    </SceneH>
  );
};
