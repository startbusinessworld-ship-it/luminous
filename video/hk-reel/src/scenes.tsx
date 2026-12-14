import React from "react";
import { AbsoluteFill, interpolate, spring } from "remotion";
import { C, Card, Check, Cross, FONT, Pill, Pop, TickRow, useSpringAt, useT } from "./ui";

const X = 700; // centre of the right-hand stage, beside the character

const Dm: React.FC<{ app: string; text: string; dot: string }> = ({ app, text, dot }) => (
  <Card pad={26} radius={28} style={{ minWidth: 300 }}>
    <div style={{ display: "flex", alignItems: "center", gap: 10, fontSize: 22, fontWeight: 700, color: C.grey }}>
      <span style={{ width: 14, height: 14, borderRadius: 7, background: dot }} />
      {app}
    </div>
    <div style={{ fontSize: 38, fontWeight: 800, marginTop: 6 }}>{text}</div>
  </Card>
);

/** Act 1: selling on social, boxes, it works. */
const Act1: React.FC = () => (
  <>
    <Pop at={2.9} out={6.5} x={X + 80} y={430} from="right"><Dm app="Insta" text="I'll take it!" dot="#E1306C" /></Pop>
    <Pop at={3.45} out={6.5} x={X - 10} y={600} from="right"><Dm app="Snap" text="Got it in L?" dot="#F0C814" /></Pop>
    <Pop at={4.0} out={6.5} x={X + 60} y={770} from="right"><Dm app="Insta" text="When do you ship?" dot="#E1306C" /></Pop>
    <Pop at={5.25} out={6.5} x={X} y={980}><Pill bg={C.green} icon={<Check size={44} color="#0E7A47" />}>Sales are rolling</Pill></Pop>
  </>
);

const Typing: React.FC<{ at: number }> = ({ at }) => {
  const { t } = useT();
  const blink = Math.floor((t - at) * 2.5) % 2 === 0;
  return <span style={{ display: "inline-block", width: 4, height: 44, background: blink ? C.ink : "transparent", marginLeft: 6, verticalAlign: "middle" }} />;
};

const Txn: React.FC<{ at: number; who: string; amt: string; out?: boolean }> = ({ at, who, amt, out }) => {
  const s = useSpringAt(at);
  return (
    <div
      style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        gap: 30,
        fontSize: 30,
        fontWeight: 600,
        padding: "10px 0",
        borderTop: "2px solid #EEF0F4",
        opacity: interpolate(s, [0, 0.3], [0, 1], { extrapolateRight: "clamp" }),
        transform: `translateY(${interpolate(s, [0, 1], [-20, 0])}px)`,
      }}
    >
      <span>{who}</span>
      <span style={{ color: out ? C.red : C.green, fontWeight: 800 }}>{amt}</span>
    </div>
  );
};

/** Act 2 + 3: personal account, bank asks for proof, tax office, blocked. */
const Act2: React.FC = () => {
  const { t } = useT();
  const stamp = useSpringAt(29.6, { damping: 9, stiffness: 260, mass: 0.6 });
  const pulse = 1 + Math.max(0, Math.sin((t - 20.6) * 7)) * 0.06;
  return (
    <>
      <Pop at={6.75} out={11.55} x={X} y={470}>
        <Card pad={36}>
          <div style={{ fontSize: 24, fontWeight: 800, color: C.grey, letterSpacing: 2 }}>HIS COMPANY</div>
          <div style={{ fontSize: 44, fontWeight: 800, marginTop: 10, borderBottom: "4px dashed #C9CED8", minWidth: 380, paddingBottom: 6 }}>
            <Typing at={6.75} />
          </div>
        </Card>
      </Pop>
      <Pop at={9.3} out={31.95} x={X + 20} y={t < 11.6 ? 760 : 700} from="bottom">
        <Card pad={34} style={{ width: 520 }}>
          <div style={{ fontSize: 24, fontWeight: 800, color: C.navy, letterSpacing: 2, marginBottom: 8 }}>PERSONAL ACCOUNT</div>
          <Txn at={9.6} who="Sarah L." amt="+€120" />
          <Txn at={9.85} who="Yanis K." amt="+€85" />
          <Txn at={10.1} who="Supplier (China)" amt="−€900" out />
          <Txn at={10.35} who="Léa M." amt="+€60" />
          <Txn at={10.6} who="Omar B." amt="+€140" />
          {t > 29.5 && (
            <div
              style={{
                position: "absolute",
                left: 70,
                top: 120,
                border: `10px solid ${C.red}`,
                color: C.red,
                borderRadius: 18,
                padding: "8px 30px",
                fontSize: 84,
                fontWeight: 900,
                letterSpacing: 4,
                background: "rgba(255,255,255,0.85)",
                transform: `rotate(-12deg) scale(${interpolate(stamp, [0, 1], [2.2, 1])})`,
                opacity: interpolate(stamp, [0, 0.2], [0, 1], { extrapolateRight: "clamp" }),
              }}
            >
              BLOCKED
            </div>
          )}
        </Card>
      </Pop>
      <Pop at={11.75} out={31.95} x={X} y={410} from="top">
        <Card pad={28} style={{ width: 560, display: "flex", gap: 20, alignItems: "center" }}>
          <div style={{ width: 70, height: 70, borderRadius: 18, background: C.navy, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <svg width={44} height={44} viewBox="0 0 44 44"><path d="M4 16 L22 6 L40 16 Z M8 18 h4 v14 h-4z M20 18 h4 v14 h-4z M32 18 h4 v14 h-4z M4 34 h36 v4 h-36z" fill="#fff" /></svg>
          </div>
          <div>
            <div style={{ fontSize: 22, fontWeight: 800, color: C.red, letterSpacing: 1.5 }}>YOUR BANK · NOW</div>
            <div style={{ fontSize: 32, fontWeight: 800, lineHeight: 1.15 }}>Please justify these transactions</div>
          </div>
        </Card>
      </Pop>
      <Pop at={14.35} out={20.2} x={X - 60} y={1110}><Pill bg={C.white} color={C.ink} size={32}>Where is it coming from?</Pill></Pop>
      <Pop at={16.05} out={20.2} x={X + 20} y={1215}><Pill bg={C.white} color={C.ink} size={32}>Why so many transfers?</Pill></Pop>
      <Pop at={18.65} out={20.2} x={X} y={1320}><Pill bg={C.red} icon={<Cross size={42} />}>Proof? None</Pill></Pop>
      <Pop at={20.6} out={31.95} x={X} y={1160}>
        <div style={{ transform: `scale(${pulse})` }}>
          <Pill bg="#E67814" size={36} icon={<svg width={44} height={44} viewBox="0 0 44 44"><path d="M22 4 L42 40 H2 Z" fill="#fff" /><rect x={20} y={15} width={4} height={13} fill="#E67814" /><rect x={20} y={31} width={4} height={4} fill="#E67814" /></svg>}>
            Tax office alert
          </Pill>
        </div>
      </Pop>
      <Pop at={26.95} out={31.95} x={X} y={1270}><Pill bg={C.navy} size={32}>Real trouble</Pill></Pop>
    </>
  );
};

/** Act 4: the solution, kinetic word slam. */
const ActNeed: React.FC = () => {
  const { t, frame, fps } = useT();
  if (t < 31.98 || t > 34.3) return null;
  const words = ["A", "REAL", "STRUCTURE"];
  const ex = interpolate(t, [34.0, 34.25], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", paddingBottom: 300, opacity: 1 - ex, transform: `scale(${1 + ex * 0.4})` }}>
      {words.map((w, i) => {
        const s = spring({ frame: frame - Math.round((32.15 + i * 0.32) * fps), fps, config: { damping: 10, stiffness: 180 } });
        return (
          <div
            key={w}
            style={{
              fontFamily: FONT,
              fontWeight: 900,
              fontSize: i === 2 ? 150 : 120,
              letterSpacing: -4,
              lineHeight: 1,
              color: i === 2 ? C.white : C.navy,
              background: i === 2 ? C.red : "rgba(255,255,255,0.95)",
              padding: "10px 34px",
              borderRadius: 24,
              marginTop: 14,
              transform: `scale(${interpolate(s, [0, 1], [2.5, 1])}) rotate(${i === 2 ? -3 : 0}deg)`,
              opacity: interpolate(s, [0, 0.2], [0, 1], { extrapolateRight: "clamp" }),
              boxShadow: "0 30px 70px rgba(10,15,30,0.35)",
            }}
          >
            {w}
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

/** Act 5: Hong Kong company certificate. */
const ActCompany: React.FC = () => {
  const { t } = useT();
  const flip = useSpringAt(34.35, { damping: 14, stiffness: 120, mass: 0.8 });
  const seal = useSpringAt(35.4, { damping: 8, stiffness: 240, mass: 0.6 });
  if (t < 34.3 || t > 41.65) return null;
  const ex = interpolate(t, [41.3, 41.6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <>
      <div
        style={{
          position: "absolute",
          left: X - 290,
          top: 440,
          width: 580,
          transform: `perspective(1600px) rotateY(${interpolate(flip, [0, 1], [-90, 0])}deg) translateY(${-ex * 80}px)`,
          opacity: 1 - ex,
        }}
      >
        <Card pad={0} bg="#FCFAF3" style={{ position: "relative", height: 400 }}>
          <div style={{ position: "absolute", inset: 18, border: "3px solid #D2B477", borderRadius: 14 }} />
          <div style={{ position: "absolute", left: 54, top: 54, fontSize: 26, fontWeight: 800, color: C.grey, letterSpacing: 3, lineHeight: 1.3 }}>
            CERTIFICATE OF
            <br />
            INCORPORATION
          </div>
          <div style={{ position: "absolute", left: 54, top: 150, fontSize: 56, fontWeight: 900, color: C.navy, lineHeight: 1.05, letterSpacing: -1 }}>
            NASSIM WEAR
            <br />
            LIMITED
          </div>
          <div style={{ position: "absolute", left: 54, top: 300 }}>
            <Pill bg={C.red} size={26}>HONG KONG</Pill>
          </div>
          <div
            style={{
              position: "absolute",
              right: 40,
              bottom: 36,
              width: 110,
              height: 110,
              borderRadius: 55,
              background: `radial-gradient(circle, #F3D58A, ${C.gold})`,
              border: "6px solid #F6E2A8",
              transform: `scale(${seal}) rotate(${interpolate(seal, [0, 1], [-60, 0])}deg)`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Check size={56} color="#B8862E" />
          </div>
        </Card>
      </div>
      <Pop at={36.6} out={41.3} x={X} y={900}><Pill bg={C.green} icon={<Check size={44} color="#0E7A47" />}>100% remote</Pill></Pop>
      <Pop at={38.9} out={41.3} x={X} y={1010}><Pill bg={C.navy} size={32} icon={<Check size={42} />}>Paperwork: done by Luminos</Pill></Pop>
    </>
  );
};

const Store: React.FC = () => {
  const awning = useSpringAt(41.7, { damping: 10, stiffness: 160 });
  return (
    <div style={{ position: "relative", width: 520, height: 420 }}>
      <div style={{ position: "absolute", left: 30, right: 30, top: 110, bottom: 0, background: "#fff", borderRadius: 24, boxShadow: "0 24px 60px rgba(10,15,30,0.3)" }} />
      <div style={{ position: "absolute", left: 30, right: 30, top: 90, height: 74, display: "flex", transformOrigin: "top", transform: `scaleY(${awning})`, borderRadius: "16px 16px 0 0", overflow: "hidden" }}>
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} style={{ flex: 1, background: i % 2 ? "#fff" : C.red, borderRadius: "0 0 28px 28px" }} />
        ))}
      </div>
      <div style={{ position: "absolute", left: 90, right: 90, top: 16, height: 62, background: C.navy, borderRadius: 14, color: "#fff", fontFamily: FONT, fontWeight: 900, fontSize: 30, display: "flex", alignItems: "center", justifyContent: "center", letterSpacing: 1 }}>
        NASSIM WEAR LTD
      </div>
      <div style={{ position: "absolute", left: 70, top: 200, width: 220, height: 180, background: "#E1ECFA", borderRadius: 12 }}>
        <svg width={220} height={180} viewBox="0 0 220 180"><path d="M70 40 h80 l20 25 -18 12 v70 h-84 v-70 l-18 -12z" fill={C.red} /></svg>
      </div>
      <div style={{ position: "absolute", right: 70, top: 210, width: 120, height: 210, background: "#28468C", borderRadius: 10 }} />
    </div>
  );
};

const PaySheet: React.FC = () => {
  const { t } = useT();
  const tap = t > 47.6 ? interpolate(t, [47.6, 47.9], [1, 0.94], { extrapolateRight: "clamp" }) : 1;
  return (
    <Card pad={30} style={{ width: 460 }}>
      <div style={{ fontSize: 24, fontWeight: 800, color: C.grey, letterSpacing: 2 }}>CHECKOUT · NASSIM WEAR</div>
      <div style={{ fontSize: 44, fontWeight: 900, margin: "8px 0 18px" }}>€45.00</div>
      <div style={{ background: "#000", color: "#fff", borderRadius: 16, padding: "18px 0", textAlign: "center", fontSize: 32, fontWeight: 800, transform: `scale(${tap})` }}>
        Apple Pay
      </div>
      <div style={{ border: "3px solid #D8DCE4", borderRadius: 16, padding: "14px 0", textAlign: "center", fontSize: 30, fontWeight: 800, marginTop: 12 }}>
        Pay by card
      </div>
    </Card>
  );
};

const Sale: React.FC<{ amt: string }> = ({ amt }) => (
  <Pill bg={C.white} color={C.ink} size={32} icon={<Check size={42} />}>
    New sale <span style={{ color: C.green }}>{amt}</span>
  </Pill>
);

/** Act 6: store, payment links, sales. */
const ActStore: React.FC = () => (
  <>
    <Pop at={41.45} out={63.85} x={X + 40} y={430} from="right"><Store /></Pop>
    <Pop at={44.4} out={48.8} x={X + 40} y={900}><Pill bg={C.navy} size={30}>Payment link sent →</Pill></Pop>
    <Pop at={46.4} out={48.8} x={X + 40} y={1000} from="bottom"><PaySheet /></Pop>
    <Pop at={48.95} out={52.85} x={X + 40} y={900} from="right"><Sale amt="+€45" /></Pop>
    <Pop at={49.5} out={52.85} x={X + 40} y={1000} from="right"><Sale amt="+€120" /></Pop>
    <Pop at={50.05} out={52.85} x={X + 40} y={1100} from="right"><Sale amt="+€80" /></Pop>
    <Pop at={51.3} out={52.85} x={X + 40} y={1220}><Pill bg={C.green} icon={<Check size={44} color="#0E7A47" />}>Real structure</Pill></Pop>
  </>
);

const BizCard: React.FC = () => (
  <div style={{ width: 500, height: 310, borderRadius: 28, background: `linear-gradient(135deg, ${C.navy}, #26304A)`, boxShadow: "0 30px 70px rgba(10,15,30,0.4)", position: "relative", fontFamily: FONT, color: "#fff" }}>
    <div style={{ position: "absolute", left: 40, top: 60, width: 78, height: 58, borderRadius: 12, background: `linear-gradient(135deg, #F1D48A, ${C.gold})` }} />
    <div style={{ position: "absolute", left: 40, top: 170, fontSize: 30, fontWeight: 900, letterSpacing: 1 }}>NASSIM WEAR LIMITED</div>
    <div style={{ position: "absolute", left: 40, top: 214, fontSize: 21, fontWeight: 600, color: "#B9C1D4", letterSpacing: 2 }}>HK BUSINESS ACCOUNT</div>
    <div style={{ position: "absolute", right: 40, top: 46, fontSize: 26, fontWeight: 900, color: C.red, background: "#fff", padding: "4px 14px", borderRadius: 10 }}>HK</div>
  </div>
);

/** Act 7: suppliers paid from the HK account, everything through the company. */
const ActSuppliers: React.FC = () => {
  const { t } = useT();
  const line = interpolate(t, [56.4, 57.0], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <>
      <Pop at={53.05} out={58.2} x={X + 30} y={920} from="right"><Pill bg={C.white} color={C.ink} size={32}>Supplier · Guangzhou</Pill></Pop>
      <Pop at={54.5} out={58.2} x={X + 30} y={1010} from="bottom"><BizCard /></Pop>
      {t > 56.3 && t < 58.4 && (
        <div style={{ position: "absolute", left: X + 28, top: 1330, width: 6, height: 60 * line, background: "#1677FF", borderRadius: 3 }} />
      )}
      <Pop at={56.9} out={58.2} x={X + 30} y={1385}><Pill bg="#1677FF" size={30}>Linked to Alipay</Pill></Pop>
      <Pop at={58.4} out={63.85} x={X + 40} y={900} from="right">
        <Card pad={34} style={{ width: 470 }}>
          <div style={{ fontSize: 24, fontWeight: 800, color: C.navy, letterSpacing: 2, marginBottom: 16 }}>NASSIM WEAR LIMITED</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <TickRow at={58.5} text="Sales" />
            <TickRow at={59.2} text="Suppliers" />
            <TickRow at={60.6} text="One company" />
            <TickRow at={62.4} text="Clear books" />
          </div>
        </Card>
      </Pop>
    </>
  );
};

/** Act 8: tax. */
const ActTax: React.FC = () => {
  const { t } = useT();
  const zero = useSpringAt(68.9, { damping: 9, stiffness: 150 });
  const count = interpolate(t, [68.9, 70.0], [16.5, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const label = count >= 16.45 ? "16.5%" : `${Math.round(count)}%`;
  return (
    <>
      <Pop at={64.4} out={71.85} x={X} y={420} from="right">
        <Card pad={34} style={{ width: 520 }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
            <TickRow at={64.6} text="Lives in Hong Kong: no" size={32} />
            <TickRow at={66.25} text="Office in HK: none" size={32} />
            <TickRow at={67.65} text="Staff in HK: none" size={32} />
          </div>
        </Card>
      </Pop>
      {t > 68.85 && t < 77.1 && (
        <div
          style={{
            position: "absolute",
            left: X - 300,
            width: 600,
            top: 760,
            textAlign: "center",
            fontFamily: FONT,
            fontWeight: 900,
            fontSize: 250,
            letterSpacing: -10,
            color: C.red,
            WebkitTextStroke: "10px #fff",
            paintOrder: "stroke fill",
            textShadow: "0 30px 60px rgba(10,15,30,0.4)",
            transform: `scale(${interpolate(zero, [0, 1], [0.4, 1])})`,
            opacity: interpolate(t, [76.8, 77.1], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
          }}
        >
          {label}
        </div>
      )}
      <Pop at={69.3} out={76.85} x={X} y={1060}><Pill bg={C.navy} size={34}>profits tax in Hong Kong*</Pill></Pop>
      <Pop at={69.3} out={76.85} x={540} y={1300} w={980}>
        <div style={{ background: "rgba(10,15,30,0.72)", color: "#fff", borderRadius: 16, padding: "12px 22px", fontFamily: FONT, fontSize: 24, fontWeight: 600, lineHeight: 1.35, textAlign: "center" }}>
          *Offshore profits, once accepted by the Hong Kong tax office (IRD). Otherwise 8.25% on the first HK$2M of profits.
        </div>
      </Pop>
      <Pop at={72.1} out={76.85} x={X} y={420} from="top">
        <Card pad={32} style={{ width: 540 }}>
          <div style={{ fontSize: 24, fontWeight: 800, color: C.red, letterSpacing: 2 }}>TERRITORIAL SYSTEM</div>
          <div style={{ fontSize: 34, fontWeight: 800, marginTop: 8, lineHeight: 1.2 }}>Only profits made in Hong Kong are taxed there</div>
        </Card>
      </Pop>
      <Pop at={74.4} out={80.35} x={X} y={1180}><Pill bg={C.white} color={C.ink} size={30}>Personal tax: where you live</Pill></Pop>
    </>
  );
};

/** Act 9: yearly filings handled by Luminos. */
const ActFilings: React.FC = () => {
  const flap = useSpringAt(77.15, { damping: 12, stiffness: 120 });
  return (
    <>
      <Pop at={77.05} out={80.35} x={X} y={430} from="bottom">
        <div style={{ position: "relative", width: 420, height: 280 }}>
          <div style={{ position: "absolute", inset: 0, background: "#FBF7EC", borderRadius: 20, boxShadow: "0 24px 60px rgba(10,15,30,0.3)" }} />
          <svg width={420} height={280} style={{ position: "absolute", inset: 0 }}>
            <path d={`M0 0 L210 ${150 * flap} L420 0`} stroke="#D9C9A5" strokeWidth={6} fill="none" />
          </svg>
          <div style={{ position: "absolute", right: -20, bottom: -20 }}>
            <Pill bg={C.red} size={28}>Filed by Luminos</Pill>
          </div>
        </div>
      </Pop>
      <Pop at={77.5} out={80.35} x={X} y={810} from="right">
        <Card pad={32} style={{ width: 480 }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <TickRow at={77.6} text="Annual return" size={32} />
            <TickRow at={78.1} text="Company secretary" size={32} />
            <TickRow at={78.6} text="Registered address" size={32} />
          </div>
        </Card>
      </Pop>
    </>
  );
};

/** Final call to action. */
const EndCard: React.FC = () => {
  const { t, frame, fps } = useT();
  const s = spring({ frame: frame - Math.round(83.2 * fps), fps, config: { damping: 13, stiffness: 120 } });
  if (t < 83.15) return null;
  const url = "luminoscorp.com";
  const typed = Math.round(interpolate(t, [85.3, 86.6], [0, url.length], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  const pulse = 1 + Math.max(0, Math.sin((t - 86.8) * 5)) * 0.05 * (t > 86.8 ? 1 : 0);
  const wa = spring({ frame: frame - Math.round(88.3 * fps), fps, config: { damping: 11, stiffness: 160 } });
  return (
    <div style={{ position: "absolute", left: 80, right: 80, top: 330, transform: `translateY(${interpolate(s, [0, 1], [900, 0])}px)` }}>
      <Card pad={56} radius={48} style={{ textAlign: "center" }}>
        <div style={{ fontSize: 70, fontWeight: 900, letterSpacing: -2, lineHeight: 1.05 }}>Switch to a</div>
        <div style={{ fontSize: 76, fontWeight: 900, letterSpacing: -2, color: C.red, lineHeight: 1.1 }}>real structure</div>
        <div style={{ fontSize: 34, fontWeight: 700, color: C.grey, marginTop: 26 }}>Your Hong Kong company, 100% remote</div>
        <div style={{ fontSize: 74, fontWeight: 900, color: C.navy, marginTop: 30, letterSpacing: -1.5, minHeight: 90 }}>
          {url.slice(0, typed)}
          {typed < url.length && t > 85.2 && <span style={{ color: C.red }}>|</span>}
        </div>
        <div style={{ display: "inline-block", marginTop: 26, background: C.red, color: "#fff", borderRadius: 999, padding: "26px 56px", fontSize: 44, fontWeight: 900, transform: `scale(${pulse})`, boxShadow: "0 18px 40px rgba(200,16,46,0.45)" }}>
          Set up my HK company
        </div>
        <div style={{ marginTop: 34, display: "flex", justifyContent: "center", opacity: wa, transform: `translateY(${(1 - wa) * 30}px)` }}>
          <div style={{ display: "flex", alignItems: "center", gap: 18, background: "#ECF8F1", borderRadius: 999, padding: "16px 34px" }}>
            <div style={{ width: 58, height: 58, borderRadius: 29, background: "#25D366", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <svg width={32} height={32} viewBox="0 0 32 32"><path d="M16 4a12 12 0 0 0-10.4 18L4 28l6.2-1.6A12 12 0 1 0 16 4z" fill="#fff" /></svg>
            </div>
            <div style={{ textAlign: "left" }}>
              <div style={{ fontSize: 24, fontWeight: 700, color: C.grey }}>Questions? WhatsApp</div>
              <div style={{ fontSize: 40, fontWeight: 900 }}>+852 6645 5426</div>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
};

export const Scenes: React.FC = () => (
  <AbsoluteFill style={{ fontFamily: FONT }}>
    <Act1 />
    <Act2 />
    <ActNeed />
    <ActCompany />
    <ActStore />
    <ActSuppliers />
    <ActTax />
    <ActFilings />
    <EndCard />
  </AbsoluteFill>
);
