/** YouTube #6 "Buying from China safely: 7 checks before you pay a supplier", chapters h00..h09 (local time = voice start). */
import React from "react";
import { AbsoluteFill } from "remotion";
import { Arrow, B, Card, Check, Cross, F, Flag, HKFlag, hl, KHead, LogoLockup, prog, Small, useSpr, useT } from "../v14/brand";
import { Clip, MediaFrame, Pop, SceneH } from "./yt";
import { HeadBlock, I, IconBox, PillMark, RevealRow } from "./parts";
import { Chip, InfoCard } from "./chapters2";

const ic = (d: React.ReactNode, s = 50, c: string = B.red) => (
  <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">{d}</svg>
);
const I6 = {
  factory: ic(<><path d="M3 21 V10 L9 13 V10 L15 13 V6 H20 V21 Z" /><path d="M7 17 H9 M12 17 H14 M16.5 17 H18" /></>),
  store: ic(<><path d="M4 9 L5.5 4 H18.5 L20 9" /><path d="M4 9 H20 V20 H4 Z" /><path d="M10 20 V14 H14 V20" /></>),
  search: ic(<><circle cx={10.5} cy={10.5} r={6.5} /><path d="M15.5 15.5 L21 21" /></>),
  box: ic(<><path d="M3 7.5 L12 3 L21 7.5 V16.5 L12 21 L3 16.5 Z" /><path d="M3 7.5 L12 12 L21 7.5 M12 12 V21" /></>),
  star: ic(<path d="M12 3 L14.6 8.8 L21 9.5 L16.2 13.8 L17.6 20 L12 16.8 L6.4 20 L7.8 13.8 L3 9.5 L9.4 8.8 Z" />),
  video: ic(<><rect x={3} y={6} width={13} height={12} rx={2} /><path d="M16 10 L21 7 V17 L16 14" /></>),
  mail: ic(<><rect x={3} y={5} width={18} height={14} rx={2} /><path d="M3 7 L12 13 L21 7" /></>),
  ship: ic(<><path d="M3 15 L5 20 H19 L21 15 Z" /><path d="M6 15 V9 H18 V15 M12 9 V4" /></>),
  card: ic(<><rect x={3} y={6} width={18} height={13} rx={2} /><path d="M3 10 H21 M7 15 H11" /></>),
};

const Bubble: React.FC<{ at: number; text: string; me?: boolean }> = ({ at, text, me }) => (
  <Pop at={at} x={0} y={0} inline from="bottom">
    <div style={{ alignSelf: me ? "flex-end" : "flex-start", maxWidth: 560, padding: "18px 24px", borderRadius: 22, background: me ? "#DCF8C6" : B.white, color: B.ink, fontFamily: F, fontSize: 30, fontWeight: 500, lineHeight: 1.25, boxShadow: "0 14px 34px rgba(0,0,0,0.3)" }}>{text}</div>
  </Pop>
);

/** Sample Chinese business licence (clearly marked SAMPLE). */
const Licence: React.FC<{ codeAt: number; scopeAt?: number }> = ({ codeAt, scopeAt }) => {
  const { t } = useT();
  const c = prog(t, codeAt, codeAt + 0.4);
  const s = scopeAt !== undefined ? prog(t, scopeAt, scopeAt + 0.4) : 0;
  const row = (k: string, v: React.ReactNode, glow = 0) => (
    <div style={{ display: "flex", gap: 18, alignItems: "center", padding: "10px 14px", borderRadius: 10, background: `rgba(217,30,67,${0.1 * glow})`, outline: glow ? `${3 * glow}px solid rgba(217,30,67,${glow})` : "none" }}>
      <div style={{ width: 210, fontSize: 21, fontWeight: 650, letterSpacing: "0.06em", color: B.muted }}>{k}</div>
      <div style={{ fontSize: 26, fontWeight: 600, color: B.ink }}>{v}</div>
    </div>
  );
  return (
    <div style={{ width: 760, padding: "34px 40px", borderRadius: 22, background: "#FFFDF7", border: "6px double #B8892E", boxShadow: "0 40px 90px rgba(0,0,0,0.5)", fontFamily: F, position: "relative" }}>
      <div style={{ textAlign: "center", fontSize: 46, fontWeight: 700, color: "#B01E2F", letterSpacing: "0.3em" }}>营业执照</div>
      <div style={{ textAlign: "center", fontSize: 20, fontWeight: 600, color: B.muted, letterSpacing: "0.18em", marginBottom: 18 }}>BUSINESS LICENSE</div>
      {row("CREDIT CODE", <span style={{ fontFamily: "monospace", letterSpacing: "0.08em" }}>91440101 MA5X XXXX 0X</span>, c)}
      {row("NAME", "SAMPLE Trading Co., Ltd.")}
      {row("TYPE", "Limited liability company")}
      {row("SCOPE", "Manufacturing · Trading", s)}
      <div style={{ position: "absolute", right: 26, bottom: 22, fontSize: 18, fontWeight: 700, letterSpacing: "0.14em", color: B.red, border: `2px solid ${B.red}`, borderRadius: 6, padding: "2px 8px" }}>SAMPLE</div>
      <div style={{ position: "absolute", right: 40, top: 30, width: 86, height: 86, borderRadius: 43, border: "4px solid rgba(200,16,46,0.75)", display: "grid", placeItems: "center", color: "rgba(200,16,46,0.8)", fontSize: 30, transform: "rotate(-12deg)" }}>★</div>
    </div>
  );
};


/* ======================= H00 INTRO ======================= */
export const H00: React.FC = () => (
  <>
    <SceneH from={0} to={6.4} first>
      <HeadBlock at={-1} words={["The", "perfect", { w: "supplier?", hl: true }]} size={100} y={150} w={1600} />
      <Pop at={-0.6} x={160} y={330} center={false} from="left"><div style={{ display: "flex", alignItems: "center", gap: 18 }}><Flag h={56} /><Small color="#AEB9CD" style={{ fontSize: 30 }}>Supplier in China</Small></div></Pop>
      <Pop at={0.6} x={1360} y={560} from="right">
        <Card dark style={{ width: 640, padding: "30px 30px 36px", display: "flex", flexDirection: "column", gap: 16 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 16, paddingBottom: 12, borderBottom: "1px solid rgba(255,255,255,0.15)" }}>
            <IconBox s={64}>{I6.factory}</IconBox><div style={{ fontSize: 28, fontWeight: 600 }}>Supplier · online</div>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <Bubble at={2.7} text="Best price for you, my friend 👍" />
            <Bubble at={3.8} text="Reply in 2 minutes, any time" />
            <Bubble at={4.9} text="📸 New photos, top quality!" />
          </div>
        </Card>
      </Pop>
      <div style={{ position: "absolute", left: 160, top: 450, display: "flex", flexDirection: "column", gap: 20 }}>
        <RevealRow at={2.7} text="Great price" dark size={44} />
        <RevealRow at={3.8} text="Fast replies" dark size={44} />
        <RevealRow at={4.9} text="Beautiful photos" dark size={44} />
      </div>
    </SceneH>
    <SceneH from={6.4} to={14.6}>
      <AbsoluteFill style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 40, paddingBottom: 160 }}>
        <KHead at={6.5} size={92} align="center" words={["Before", "you", "send", "a", "single", { w: "dollar:", hl: true }]} />
        <div style={{ display: "flex", gap: 18 }}>
          {[1, 2, 3, 4, 5, 6, 7].map((n) => (
            <Pop key={n} at={8.6 + n * 0.14} x={0} y={0} inline from="scale">
              <div style={{ width: 150, height: 150, borderRadius: 30, background: B.white, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", fontFamily: F, boxShadow: "0 20px 50px rgba(0,0,0,0.4)" }}>
                <Check s={44} />
                <div style={{ fontSize: 22, fontWeight: 650, letterSpacing: "0.12em", color: B.muted, marginTop: 8 }}>CHECK {n}</div>
              </div>
            </Pop>
          ))}
        </div>
        <Pop at={10.2} x={0} y={0} inline><Chip dark size={34}>A few days of checks · can save your whole business</Chip></Pop>
      </AbsoluteFill>
    </SceneH>
  </>
);

/* ======================= H01 IS THE COMPANY REAL ======================= */
const NameCard: React.FC<{ at: number; icon: React.ReactNode; label: string }> = ({ at, icon, label }) => (
  <Pop at={at} x={0} y={0} inline from="bottom">
    <Card style={{ width: 470, padding: "28px 32px", display: "flex", flexDirection: "column", gap: 14 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 16 }}><IconBox s={64}>{icon}</IconBox><div style={{ fontSize: 24, fontWeight: 650, letterSpacing: "0.12em", color: B.muted }}>{label}</div></div>
      <div style={{ display: "flex", alignItems: "center", gap: 12, fontSize: 32, fontWeight: 600, letterSpacing: "-0.02em" }}><Check s={34} />SAMPLE Trading Co., Ltd.</div>
    </Card>
  </Pop>
);
export const H01: React.FC = () => {
  const { t } = useT();
  const typed = "91440101MA5XXXXX0X".slice(0, Math.max(0, Math.floor((t - 10.6) * 14)));
  return (
    <>
      <SceneH from={0.25} to={13.6}>
        <HeadBlock at={0.3} eyebrow="CHECK 1 / 7" words={["Is", "the", "company", { w: "real?", hl: true }]} size={88} y={120} w={820} />
        <Pop at={2.4} x={1330} y={470} from="right"><Licence codeAt={5.9} /></Pop>
        <Pop at={5.9} x={160} y={360} center={false} from="left"><Chip size={34}><span><span style={{ ...hl, fontWeight: 700 }}>18</span>-character code</span></Chip></Pop>
        <Pop at={7.0} x={160} y={450} center={false} from="left"><Small color="#AEB9CD" style={{ fontSize: 28 }}>Unified Social Credit Code</Small></Pop>
        <Pop at={9.7} x={160} y={560} center={false} from="bottom">
          <Card style={{ width: 720, padding: "26px 30px", display: "flex", flexDirection: "column", gap: 16 }}>
            <div style={{ fontSize: 22, fontWeight: 650, letterSpacing: "0.12em", color: B.muted }}>OFFICIAL GOVERNMENT REGISTER</div>
            <div style={{ display: "flex", alignItems: "center", gap: 14, padding: "14px 18px", borderRadius: 12, background: "#F1F4FA" }}>
              {I6.search}<span style={{ fontFamily: "monospace", fontSize: 30, fontWeight: 600, letterSpacing: "0.06em" }}>{typed}</span>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 12, fontSize: 28, fontWeight: 600, opacity: prog(t, 12.4, 12.8) }}><Check s={32} />Company found · status active</div>
          </Card>
        </Pop>
      </SceneH>
      <SceneH from={13.6} to={21.5}>
        <HeadBlock at={13.7} eyebrow="SAME NAME EVERYWHERE" words={["Three", "names,", { w: "one", hl: true }, { w: "company.", hl: true }]} size={88} y={120} />
        <div style={{ position: "absolute", left: 160, top: 400, display: "flex", gap: 30 }}>
          <NameCard at={14.3} icon={I.doc} label="BUSINESS LICENSE" />
          <NameCard at={16.6} icon={I6.factory} label="YOUR CONTRACT" />
          <NameCard at={17.8} icon={I.bank} label="BANK ACCOUNT YOU PAY" />
        </div>
        <Pop at={19.7} x={160} y={700} center={false}><PillMark at={19.7} text="Different names? Stop and ask why." kind="no" size={36} /></Pop>
      </SceneH>
    </>
  );
};

/* ======================= H02 FACTORY OR TRADER ======================= */
export const H02: React.FC = () => {
  const { t } = useT();
  return (
    <>
      <SceneH from={0.25} to={8.7}>
        <HeadBlock at={0.3} eyebrow="CHECK 2 / 7" words={[{ w: "Factory", hl: true }, "or", { w: "trading company?", hl: true }]} size={84} y={120} />
        <div style={{ position: "absolute", left: 160, top: 360, display: "flex", gap: 30 }}>
          <Pop at={1.0} x={0} y={0} inline><InfoCard icon={I6.factory} title="Factory" sub="makes the product itself" w={420} /></Pop>
          <Pop at={1.8} x={0} y={0} inline><InfoCard icon={I6.store} title="Trading company" sub="buys from factories and resells" w={420} /></Pop>
        </div>
        <Pop at={3.0} x={1530} y={330} from="right"><Chip size={30}>{I6.search} Business scope on the license</Chip></Pop>
        <Pop at={5.4} x={1430} y={620} from="right">
          <MediaFrame w={560} h={380}>
            <AbsoluteFill style={{ background: "linear-gradient(160deg,#2A3550,#151E33)", display: "grid", placeItems: "center" }}>
              <div style={{ transform: `scale(${1 + 0.04 * Math.sin(t * 3)})` }}>{ic(<><path d="M3 21 V10 L9 13 V10 L15 13 V6 H20 V21 Z" /><path d="M7 17 H9 M12 17 H14 M16.5 17 H18" /></>, 150, "#AEB9CD")}</div>
            </AbsoluteFill>
            <div style={{ position: "absolute", left: 20, top: 20, display: "flex", alignItems: "center", gap: 10, padding: "8px 16px", borderRadius: 999, background: B.red, color: B.white, fontFamily: F, fontSize: 22, fontWeight: 700, letterSpacing: "0.1em" }}>
              <span style={{ width: 10, height: 10, borderRadius: 5, background: B.white, opacity: 0.5 + 0.5 * Math.sin(t * 6) }} />LIVE VIDEO CALL
            </div>
            <div style={{ position: "absolute", right: 20, bottom: 20, fontFamily: F, fontSize: 22, fontWeight: 600, color: B.white }}>Inside the factory</div>
          </MediaFrame>
        </Pop>
      </SceneH>
      <SceneH from={8.7} to={18.1}>
        <AbsoluteFill style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 46, paddingBottom: 150 }}>
          <Pop at={8.8} x={0} y={0} inline><PillMark at={8.8} text="A trading company is not a problem" size={44} /></Pop>
          <Pop at={11.4} x={0} y={0} inline><Small color="#AEB9CD" style={{ fontSize: 34 }}>Many are excellent.</Small></Pop>
          <KHead at={12.9} size={84} align="center" words={["But", "you", "need", "to", { w: "know:", hl: true }]} />
          <div style={{ display: "flex", gap: 26 }}>
            <Pop at={13.8} x={0} y={0} inline><Chip size={38}>Who really makes it?</Chip></Pop>
            <Pop at={15.6} x={0} y={0} inline><Chip size={38}>Who is responsible?</Chip></Pop>
          </div>
        </AbsoluteFill>
      </SceneH>
    </>
  );
};

/* ======================= H03 SAMPLES FIRST ======================= */
const Golden: React.FC<{ t: number }> = ({ t }) => (
  <Card style={{ width: 640, padding: "34px 38px", display: "flex", flexDirection: "column", gap: 18, border: "4px solid #E7B54A", boxShadow: "0 30px 80px rgba(0,0,0,0.45), 0 0 60px rgba(231,181,74,0.35)" }}>
    <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
      <IconBox bg="#FFF6DF">{ic(<path d="M12 3 L14.6 8.8 L21 9.5 L16.2 13.8 L17.6 20 L12 16.8 L6.4 20 L7.8 13.8 L3 9.5 L9.4 8.8 Z" />, 50, "#C9921C")}</IconBox>
      <div style={{ fontSize: 48, fontWeight: 600, letterSpacing: "-0.03em" }}>Golden sample</div>
    </div>
    {([["Signed", 9.0], ["Dated", 9.6], ["Photographed", 10.1]] as [string, number][]).map(([s, a]) => (
      <div key={s} style={{ display: "flex", alignItems: "center", gap: 14, fontSize: 32, fontWeight: 600, opacity: prog(t, a, a + 0.3), transform: `translateX(${(1 - prog(t, a, a + 0.3)) * 30}px)` }}><Check s={34} />{s}</div>
    ))}
  </Card>
);
export const H03: React.FC = () => {
  const { t } = useT();
  return (
    <SceneH from={0.25} to={13.6}>
      <HeadBlock at={0.3} eyebrow="CHECK 3 / 7" words={[{ w: "Samples", hl: true }, "first."]} size={96} y={120} />
      <Pop at={2.3} x={160} y={330} center={false} from="left"><PillMark at={2.3} text="Big first order" kind="no" strike size={38} /></Pop>
      <div style={{ position: "absolute", left: 160, top: 500, display: "flex", flexDirection: "column", gap: 24 }}>
        <RevealRow at={4.2} text="Order samples" mark="num" n={1} dark size={44} />
        <RevealRow at={5.3} text="Test them" mark="num" n={2} dark size={44} />
        <RevealRow at={6.9} text="Keep the right one" mark="num" n={3} dark size={44} />
      </div>
      <Pop at={7.6} x={1330} y={470} from="scale"><Golden t={t} /></Pop>
      <Pop at={11.1} x={1330} y={790} from="bottom"><Chip dark size={30}>The reference for your whole production</Chip></Pop>
    </SceneH>
  );
};

/* ======================= H04 IN WRITING ======================= */
export const H04: React.FC = () => {
  const { t } = useT();
  const rows: [string, string, number][] = [["Specifications", "materials, size, colour", 5.8], ["Quantity", "units per model", 7.0], ["Packaging", "cartons, labels", 7.8], ["Delivery date", "with penalties if late", 8.6], ["Incoterm", "FOB · EXW", 10.2]];
  return (
    <>
      <SceneH from={0.25} to={13.3}>
        <HeadBlock at={0.3} eyebrow="CHECK 4 / 7" words={["Put", "it", "in", { w: "writing.", hl: true }]} size={92} y={120} w={760} />
        <Pop at={2.6} x={160} y={420} center={false} from="left"><Chip size={34}>{I.doc} Contract or proforma invoice</Chip></Pop>
        <Pop at={3.0} x={1300} y={500} from="right">
          <Card style={{ width: 760, padding: "34px 40px", display: "flex", flexDirection: "column", gap: 10, position: "relative" }}>
            <div style={{ fontSize: 22, fontWeight: 650, letterSpacing: "0.14em", color: B.muted, marginBottom: 8 }}>PROFORMA INVOICE · SAMPLE</div>
            {rows.map(([k, v, a]) => {
              const p = prog(t, a, a + 0.35);
              return (
                <div key={k} style={{ display: "flex", alignItems: "center", gap: 16, padding: "12px 0", borderTop: "1px solid #E7ECF4", opacity: 0.25 + 0.75 * p }}>
                  <div style={{ width: 40 }}>{p > 0.5 ? <Check s={34} /> : null}</div>
                  <div style={{ width: 270, fontSize: 32, fontWeight: 600, letterSpacing: "-0.02em" }}>{k}</div>
                  <div style={{ fontSize: 26, fontWeight: 500, color: B.muted }}>{v}</div>
                </div>
              );
            })}
          </Card>
        </Pop>
      </SceneH>
      <SceneH from={13.3} to={16.0}>
        <AbsoluteFill style={{ display: "flex", alignItems: "center", justifyContent: "center", paddingBottom: 140 }}>
          <KHead at={13.4} size={96} align="center" words={["Not", "written", "down?", { w: "It", hl: true }, { w: "doesn't", hl: true }, { w: "exist.", hl: true }]} />
        </AbsoluteFill>
      </SceneH>
    </>
  );
};

/* ======================= H05 PAY SAFELY ======================= */
const Split: React.FC<{ t: number }> = ({ t }) => {
  const a = prog(t, 5.7, 6.4), b = prog(t, 7.3, 8.0);
  return (
    <div style={{ display: "flex", gap: 12, width: 1600, fontFamily: F }}>
      <div style={{ width: `${30 * a}%`, minWidth: a > 0 ? 10 : 0, height: 150, borderRadius: 24, background: B.white, overflow: "hidden", display: "flex", flexDirection: "column", justifyContent: "center", padding: a > 0.6 ? "0 32px" : 0, boxShadow: "0 20px 50px rgba(0,0,0,0.4)" }}>
        {a > 0.6 && <><div style={{ fontSize: 64, fontWeight: 600, letterSpacing: "-0.04em", ...hl, alignSelf: "flex-start", paddingRight: 6 }}>30%</div><div style={{ fontSize: 26, fontWeight: 600, color: B.muted }}>deposit</div></>}
      </div>
      <div style={{ width: `${70 * b}%`, height: 150, borderRadius: 24, background: "rgba(255,255,255,0.1)", border: "2px solid rgba(255,255,255,0.25)", overflow: "hidden", display: "flex", flexDirection: "column", justifyContent: "center", padding: b > 0.4 ? "0 36px" : 0 }}>
        {b > 0.4 && <><div style={{ fontSize: 64, fontWeight: 600, letterSpacing: "-0.04em", color: B.white }}>70%</div><div style={{ fontSize: 26, fontWeight: 600, color: "#AEB9CD" }}>after inspection</div></>}
      </div>
    </div>
  );
};
const Acct: React.FC<{ at: number; ok: boolean; title: string; sub: string }> = ({ at, ok, title, sub }) => (
  <Pop at={at} x={0} y={0} inline>
    <Card dark={!ok} style={{ width: 560, padding: "28px 32px", display: "flex", alignItems: "center", gap: 22 }}>
      <IconBox bg={ok ? "#FFF1F4" : "rgba(255,255,255,0.08)"}>{I.bank}</IconBox>
      <div style={{ flex: 1 }}><div style={{ fontSize: 36, fontWeight: 600, letterSpacing: "-0.02em" }}>{title}</div><div style={{ fontSize: 24, fontWeight: 500, color: ok ? B.muted : "#AEB9CD" }}>{sub}</div></div>
      {ok ? <Check s={52} /> : <Cross s={46} />}
    </Card>
  </Pop>
);
export const H05: React.FC = () => {
  const { t } = useT();
  const st = useSpr(17.3, { damping: 11, stiffness: 220 });
  return (
    <>
      <SceneH from={0.25} to={9.3}>
        <HeadBlock at={0.3} eyebrow="CHECK 5 / 7" words={["Pay", { w: "safely.", hl: true }]} size={96} y={120} />
        <Pop at={2.0} x={160} y={340} center={false} from="left"><PillMark at={2.0} text="100% upfront" kind="no" strike size={40} /></Pop>
        <Pop at={4.4} x={160} y={480} center={false}><Small color="#AEB9CD" style={{ fontSize: 28 }}>A common deal:</Small></Pop>
        <div style={{ position: "absolute", left: 160, top: 540 }}><Split t={t} /></div>
      </SceneH>
      <SceneH from={9.3} to={13.6}>
        <HeadBlock at={9.4} eyebrow="WHO YOU PAY" words={["Always", "the", { w: "company's", hl: true }, { w: "own", hl: true }, "account."]} size={80} y={130} />
        <div style={{ position: "absolute", left: 160, top: 400, display: "flex", gap: 30 }}>
          <Acct at={9.8} ok title="Company account" sub="SAMPLE Trading Co., Ltd." />
          <Acct at={12.0} ok={false} title="Personal account" sub="Mr. Wang, Mrs. Li…" />
        </div>
      </SceneH>
      <SceneH from={13.6} to={22.3}>
        <HeadBlock at={13.7} eyebrow="THE CLASSIC SCAM" words={["\"Our", "bank", "details", "have", { w: "changed\"", hl: true }]} size={78} y={120} />
        <Pop at={14.4} x={160} y={340} center={false} from="left">
          <Card style={{ width: 900, padding: "30px 36px", display: "flex", flexDirection: "column", gap: 14 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 16 }}><IconBox s={64}>{I6.mail}</IconBox><div style={{ fontSize: 24, fontWeight: 600, color: B.muted }}>From: sales@supp1ier-sample.com</div></div>
            <div style={{ fontSize: 34, fontWeight: 650, letterSpacing: "-0.02em" }}>Urgent: our bank details have changed</div>
            <div style={{ fontSize: 26, fontWeight: 500, color: B.muted, lineHeight: 1.35 }}>Please send the balance to our new account today…</div>
          </Card>
        </Pop>
        {t > 17.25 && (
          <div style={{ position: "absolute", left: 820, top: 300, padding: "10px 34px", border: `8px solid ${B.red}`, borderRadius: 18, color: B.red, fontFamily: F, fontSize: 110, fontWeight: 800, letterSpacing: "0.06em", background: "rgba(12,20,37,0.6)", transform: `rotate(-8deg) scale(${1.8 - 0.8 * st})`, opacity: Math.min(1, st * 2), boxShadow: "0 0 50px rgba(211,9,50,0.5)" }}>STOP</div>
        )}
        <div style={{ position: "absolute", left: 160, top: 640, display: "flex", gap: 26 }}>
          <Pop at={18.1} x={0} y={0} inline><PillMark at={18.1} text="Call your supplier first" glow size={38} /></Pop>
          <Pop at={20.0} x={0} y={0} inline><Chip dark size={32}>One of the most common scams</Chip></Pop>
        </div>
      </SceneH>
    </>
  );
};

/* ======================= H06 INSPECT ======================= */
export const H06: React.FC = () => (
  <SceneH from={0.25} to={13.3}>
    <HeadBlock at={0.3} eyebrow="CHECK 6 / 7" words={["Inspect", { w: "before", hl: true }, "shipping."]} size={92} y={120} />
    <Pop at={3.0} x={160} y={330} center={false} from="left"><div style={{ display: "flex", alignItems: "center", gap: 18 }}><Flag h={52} /><Chip dark size={32}>{I6.ship} Once it leaves China, it's too late</Chip></div></Pop>
    <Pop at={5.8} x={160} y={470} center={false} from="bottom">
      <Card style={{ width: 1080, padding: "32px 38px", display: "flex", flexDirection: "column", gap: 20 }}>
        <div style={{ fontSize: 22, fontWeight: 650, letterSpacing: "0.14em", color: B.muted }}>THIRD-PARTY INSPECTION</div>
        <div style={{ display: "flex", gap: 40 }}>
          <RevealRow at={7.9} text="Quantity" size={38} />
          <RevealRow at={8.6} text="Quality" size={38} />
          <RevealRow at={9.4} text="Packaging" size={38} />
        </div>
      </Card>
    </Pop>
    <Pop at={10.4} x={1500} y={760} from="right"><Chip size={32}>{ic(<path d="M12 3 L14.6 8.8 L21 9.5 L16.2 13.8 L17.6 20 L12 16.8 L6.4 20 L7.8 13.8 L3 9.5 L9.4 8.8 Z" />, 40, "#C9921C")} vs. your golden sample</Chip></Pop>
    <Pop at={11.8} x={1500} y={340} from="right"><PillMark at={11.8} text="Then pay the 70%" glow size={38} /></Pop>
  </SceneH>
);

/* ======================= H07 GO AND SEE ======================= */
export const H07: React.FC = () => (
  <SceneH from={0.25} to={12.8}>
    <HeadBlock at={0.3} eyebrow="CHECK 7 / 7" words={["Go", "and", { w: "see.", hl: true }]} size={96} y={120} />
    <div style={{ position: "absolute", left: 160, top: 340, display: "flex", gap: 24 }}>
      <Pop at={1.9} x={0} y={0} inline><Chip dark size={34}>{I6.video} Video call · good</Chip></Pop>
      <Pop at={3.6} x={0} y={0} inline><Chip size={34}>{I.globe} Visit · better</Chip></Pop>
    </div>
    <div style={{ position: "absolute", left: 160, top: 470, display: "flex", gap: 30 }}>
      <Pop at={5.1} x={0} y={0} inline>
        <Card style={{ width: 760, padding: "34px 38px", display: "flex", flexDirection: "column", gap: 16 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 18 }}><Flag h={56} /><div style={{ fontSize: 50, fontWeight: 600, letterSpacing: "-0.03em" }}>Canton Fair</div></div>
          <div style={{ fontSize: 28, fontWeight: 500, color: B.muted }}>Guangzhou, China</div>
          <div style={{ display: "flex", gap: 14, marginTop: 6 }}>
            <Pop at={7.3} x={0} y={0} inline><Chip dark={false} size={26}>{I.calendar} Twice a year</Chip></Pop>
            <Pop at={8.2} x={0} y={0} inline><Chip size={26}>{I6.factory} Thousands of suppliers</Chip></Pop>
          </div>
        </Card>
      </Pop>
      <Pop at={10.5} x={0} y={0} inline>
        <Card dark style={{ width: 520, padding: "34px 38px", display: "flex", flexDirection: "column", gap: 16, border: `2px solid ${B.red}` }}>
          <div style={{ display: "flex", alignItems: "center", gap: 18 }}><IconBox bg="rgba(217,30,67,0.16)">{I.passport}</IconBox><div style={{ fontSize: 46, fontWeight: 600, letterSpacing: "-0.03em" }}>China visa</div></div>
          <div style={{ fontSize: 28, fontWeight: 500, color: "#AEB9CD" }}>needed to go</div>
        </Card>
      </Pop>
    </div>
  </SceneH>
);

/* ======================= H08 WHERE LUMINOS HELPS ======================= */
const Help: React.FC<{ at: number; flag: React.ReactNode; title: string; sub: string }> = ({ at, flag, title, sub }) => (
  <Pop at={at} x={0} y={0} inline from="left">
    <Card style={{ width: 960, padding: "24px 32px", display: "flex", alignItems: "center", gap: 26 }}>
      {flag}
      <div><div style={{ fontSize: 38, fontWeight: 600, letterSpacing: "-0.025em" }}>{title}</div><div style={{ fontSize: 25, fontWeight: 500, color: B.muted, marginTop: 4 }}>{sub}</div></div>
    </Card>
  </Pop>
);
export const H08: React.FC = () => {
  const { t } = useT();
  return (
    <SceneH from={0.25} to={21.6}>
      <HeadBlock at={0.3} eyebrow="WHERE LUMINOS HELPS" words={["A", "real", "company", { w: "behind", hl: true }, { w: "you.", hl: true }]} size={80} y={110} />
      <div style={{ position: "absolute", left: 160, top: 300, display: "flex", flexDirection: "column", gap: 20 }}>
        <Help at={2.4} flag={<HKFlag h={60} />} title="Hong Kong company + business account" sub="pay suppliers from a company account, several currencies" />
        <Help at={9.7} flag={<Flag h={60} />} title="China visa" sub="visit factories and the Canton Fair" />
        <Help at={15.5} flag={<Flag h={60} />} title="Company in mainland China" sub="if you want to be on the ground" />
      </div>
      <Pop at={17.8} x={1500} y={520} from="right">
        <MediaFrame w={480} h={600} label="Luminos team · Guangzhou">
          <Clip src="yt/staff_book.mp4" start={0} at={17.8} zoom={[1.02, 1.08]} dur={4} />
        </MediaFrame>
      </Pop>
      <div style={{ position: "absolute", left: 160, top: 840, opacity: prog(t, 20.0, 20.4) }}><Small color="#AEB9CD" style={{ fontSize: 28 }}>Right next to your suppliers.</Small></div>
    </SceneH>
  );
};

/* ======================= H09 CTA ======================= */
export const H09_END = 11.5;
export const H09: React.FC = () => {
  const { t } = useT();
  return (
    <SceneH from={0.25} to={H09_END} last>
      <AbsoluteFill>
        <Pop at={0.3} x={960} y={230} from="scale"><LogoLockup h={140} /></Pop>
        <div style={{ position: "absolute", top: 350, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
          <KHead at={0.4} size={84} align="center" words={["Buy", "from", "China", "with", "a", { w: "real company", hl: true }, "behind", "you."]} />
        </div>
        <div style={{ position: "absolute", top: 560, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 30 }}>
          <Pop at={3.8} x={0} y={0} inline from="bottom">
            <div style={{ display: "inline-flex", alignItems: "center", gap: 16, background: B.red, color: B.white, padding: "26px 40px", borderRadius: 12, fontFamily: F, fontSize: 40, fontWeight: 600, boxShadow: "0 20px 50px rgba(211,9,50,0.5)" }}>WhatsApp +852 6645 5426 <Arrow s={34} /></div>
          </Pop>
          <Pop at={5.6} x={0} y={0} inline from="bottom">
            <div style={{ display: "inline-flex", alignItems: "center", gap: 16, background: B.white, color: B.ink, padding: "26px 40px", borderRadius: 12, fontFamily: F, fontSize: 40, fontWeight: 600 }}>luminoscorp.com <Arrow s={34} c={B.ink} /></div>
          </Pop>
        </div>
        <div style={{ position: "absolute", top: 730, left: 0, right: 0, textAlign: "center", fontFamily: F, fontSize: 30, color: "#AEB9CD", fontWeight: 500, opacity: prog(t, 8.4, 8.9) }}>We'll tell you exactly what fits your project.</div>
      </AbsoluteFill>
    </SceneH>
  );
};
