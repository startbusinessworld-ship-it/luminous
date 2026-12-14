import React from "react";
import { AbsoluteFill, interpolate } from "remotion";
import { B, Card, Check, clamp, Cross, EASE, Eyebrow, F, Flag, KHead, prog, Small, useSpr, useT } from "./brand";

const Box: React.FC<{ s?: number }> = ({ s = 70 }) => (
  <svg width={s} height={s} viewBox="0 0 40 40">
    <path d="M20 4 L36 12 L36 30 L20 38 L4 30 L4 12 Z" fill="#C79A63" />
    <path d="M20 4 L36 12 L20 20 L4 12 Z" fill="#E2BC86" />
    <path d="M20 20 L20 38 L4 30 L4 12 Z" fill="#B3854F" />
    <path d="M12 8 L28 16 L28 22" stroke="#F3DDB7" strokeWidth={3} fill="none" />
  </svg>
);

/** 0 - 2.55 s: who Nassim is. China -> his customers route. */
export const SceneSells: React.FC = () => {
  const { t } = useT();
  const route = prog(t, 0.9, 2.2);
  // arc from China node (left) to phone node (right)
  const P = (u: number) => {
    const x0 = 210, y0 = 1250, x1 = 870, y1 = 1250, cx = 540, cy = 860;
    const x = (1 - u) * (1 - u) * x0 + 2 * (1 - u) * u * cx + u * u * x1;
    const y = (1 - u) * (1 - u) * y0 + 2 * (1 - u) * u * cy + u * u * y1;
    return { x, y };
  };
  const n1 = useSpr(0.7, { damping: 13, stiffness: 190 });
  const n2 = useSpr(1.9, { damping: 13, stiffness: 190 });
  const pathD = "M210 1250 Q540 860 870 1250";
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 64, right: 64, top: 360 }}>
        <Eyebrow at={0.05}>SELLING WITH CHINA</Eyebrow>
        <div style={{ height: 40 }} />
        <KHead at={0.1} size={108} words={["You'd", "like", "to", "sell", "clothes", "you", "import", "from", { w: "China", hl: true, node: <Flag h={74} /> }]} />
      </div>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <linearGradient id="rt" x1="0" x2="1"><stop offset="0" stopColor={B.beam} /><stop offset="1" stopColor={B.blush} /></linearGradient>
        </defs>
        <path d={pathD} fill="none" stroke="rgba(255,255,255,0.14)" strokeWidth={4} strokeDasharray="4 14" strokeLinecap="round" />
        <path d={pathD} fill="none" stroke="url(#rt)" strokeWidth={6} strokeLinecap="round" pathLength={1} strokeDasharray={`${route} 1`} style={{ filter: "drop-shadow(0 0 10px rgba(239,56,108,0.8))" }} />
      </svg>
      {[0, 0.18, 0.36].map((d, i) => {
        const u = interpolate(t, [1.05 + d, 2.25 + d], [0, 1], clamp);
        if (u <= 0 || u >= 1) return null;
        const { x, y } = P(u);
        return (
          <div key={i} style={{ position: "absolute", left: x - 48, top: y - 96, transform: `rotate(${(u - 0.5) * 30}deg)` }}>
            <Box s={96} />
          </div>
        );
      })}
      <div style={{ position: "absolute", left: 210, top: 1250, transform: `translate(-50%,-50%) scale(${n1 * 1.45})` }}>
        <Card dark style={{ padding: "22px 26px", display: "flex", flexDirection: "column", alignItems: "center", gap: 12 }}>
          <Flag h={56} />
          <Small color={B.mutedDark}>SUPPLIERS</Small>
        </Card>
      </div>
      <div style={{ position: "absolute", left: 870, top: 1250, transform: `translate(-50%,-50%) scale(${n2 * 1.45})` }}>
        <Card dark style={{ padding: "22px 26px", display: "flex", flexDirection: "column", alignItems: "center", gap: 12 }}>
          <svg width={56} height={56} viewBox="0 0 24 24"><circle cx={12} cy={8} r={4} fill="#fff" /><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7" fill="#fff" /></svg>
          <Small color={B.mutedDark}>CUSTOMERS</Small>
        </Card>
      </div>
    </AbsoluteFill>
  );
};

const AppIcon: React.FC<{ app: "ig" | "snap"; s?: number }> = ({ app, s = 56 }) =>
  app === "ig" ? (
    <div style={{ width: s, height: s, borderRadius: s * 0.28, background: "linear-gradient(45deg,#FEDA75,#FA7E1E 30%,#D62976 60%,#962FBF 85%,#4F5BD5)", display: "grid", placeItems: "center" }}>
      <div style={{ width: s * 0.55, height: s * 0.55, borderRadius: s * 0.17, border: `${s * 0.07}px solid #fff`, display: "grid", placeItems: "center" }}>
        <div style={{ width: s * 0.2, height: s * 0.2, borderRadius: "50%", border: `${s * 0.06}px solid #fff` }} />
      </div>
    </div>
  ) : (
    <div style={{ width: s, height: s, borderRadius: s * 0.28, background: "#FFFC00", display: "grid", placeItems: "center" }}>
      <svg width={s * 0.62} height={s * 0.62} viewBox="0 0 24 24"><path d="M12 3c3.3 0 5.3 2.5 5.3 5.5v2.2l1.6-.5c.6 0 .8.7.3 1l-1.9 1c.4 1.6 1.9 3 3.6 3.5-.4.8-1.6 1.1-2.6 1.2-.2.6-.3 1.2-.9 1.2-.8 0-1.5-.4-2.6.1-1 .6-1.7 1.4-2.8 1.4s-1.8-.8-2.8-1.4c-1.1-.5-1.8-.1-2.6-.1-.6 0-.7-.6-.9-1.2-1-.1-2.2-.4-2.6-1.2 1.7-.5 3.2-1.9 3.6-3.5l-1.9-1c-.5-.3-.3-1 .3-1l1.6.5V8.5C6.7 5.5 8.7 3 12 3z" fill="#fff" stroke="#111" strokeWidth={1} /></svg>
    </div>
  );

const DMS = [
  { app: "ig" as const, name: "sarah.style", text: "I'll take the black one! 🖤", at: 2.95 },
  { app: "snap" as const, name: "yanis_k", text: "Got it in size L?", at: 3.3 },
  { app: "ig" as const, name: "lea.m", text: "When do you ship?", at: 3.65 },
  { app: "ig" as const, name: "omar.b", text: "Sending the payment now", at: 4.0 },
];

/** 2.55 - 5.1 s: selling on Insta and Snap. */
export const SceneSocial: React.FC = () => {
  const { t } = useT();
  const phone = useSpr(2.75, { damping: 18, stiffness: 120 });
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 64, right: 64, top: 360 }}>
        <KHead at={2.7} size={116} words={["On", { w: "Insta,", hl: true, node: <AppIcon app="ig" s={80} /> }, "on", { w: "Snap.", hl: true, node: <AppIcon app="snap" s={80} /> }]} />
      </div>
      <div style={{ position: "absolute", left: 540, top: 640, width: 560, transform: `translateX(-50%) translateY(${(1 - phone) * 300}px) rotate(${(1 - phone) * 6}deg)`, opacity: phone }}>
        <div style={{ background: "#0A0F1B", borderRadius: 64, padding: 18, boxShadow: "0 50px 120px rgba(0,0,0,0.55), 0 0 60px rgba(211,9,50,0.18)", border: "2px solid rgba(255,255,255,0.12)" }}>
          <div style={{ background: B.page, borderRadius: 48, height: 820, padding: "64px 24px", overflow: "hidden" }}>
            <div style={{ fontFamily: F, fontSize: 24, fontWeight: 650, letterSpacing: "0.12em", color: B.muted, marginBottom: 22, textAlign: "center" }}>MESSAGES</div>
            {DMS.map((d, i) => {
              const s = prog(t, d.at, d.at + 0.45);
              return (
                <div key={i} style={{ display: "flex", gap: 18, alignItems: "center", background: B.white, borderRadius: 24, padding: "20px 22px", marginBottom: 16, boxShadow: "0 8px 24px rgba(16,24,39,0.08)", transform: `translateY(${(1 - s) * -60}px) scale(${0.92 + 0.08 * s})`, opacity: s, fontFamily: F }}>
                  <AppIcon app={d.app} s={62} />
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 22, fontWeight: 650, color: B.muted }}>{d.name}</div>
                    <div style={{ fontSize: 31, fontWeight: 550, color: B.ink, letterSpacing: "-0.02em" }}>{d.text}</div>
                  </div>
                  <span style={{ width: 14, height: 14, borderRadius: 7, background: B.red }} />
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/** 5.1 - 6.55 s: it works. Sales counter + glowing chart. */
export const SceneWorks: React.FC = () => {
  const { t } = useT();
  const card = useSpr(5.15, { damping: 17, stiffness: 140 });
  const draw = prog(t, 5.35, 6.4);
  const amount = Math.round(interpolate(t, [5.35, 6.4], [0, 4280], { ...clamp, easing: EASE }));
  const pts = [[0, 300], [90, 270], [180, 280], [270, 210], [360, 190], [450, 120], [540, 130], [630, 60], [720, 20]];
  const d = pts.map((p, i) => `${i ? "L" : "M"}${p[0]} ${p[1]}`).join(" ");
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 64, right: 64, top: 360 }}>
        <KHead at={5.12} size={120} words={["And", "it's", { w: "working.", hl: true }]} />
      </div>
      <div style={{ position: "absolute", left: 90, right: 90, top: 640, transform: `translateY(${(1 - card) * 200}px)`, opacity: card }}>
        <Card style={{ padding: 46 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <Small>MONTHLY SALES</Small>
            <div style={{ display: "flex", alignItems: "center", gap: 8, background: B.greenSoft, color: B.green, borderRadius: 999, padding: "8px 18px", fontFamily: F, fontSize: 24, fontWeight: 700 }}>▲ 38%</div>
          </div>
          <div style={{ fontFamily: F, fontSize: 130, fontWeight: 550, letterSpacing: "-0.05em", color: B.ink, marginTop: 10 }}>€{amount.toLocaleString("en-US")}</div>
          <svg width={720} height={320} viewBox="0 0 720 320" style={{ marginTop: 18, overflow: "visible" }}>
            <defs>
              <linearGradient id="fill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="rgba(217,30,67,0.25)" /><stop offset="1" stopColor="rgba(217,30,67,0)" /></linearGradient>
            </defs>
            {[80, 160, 240].map((y) => <line key={y} x1={0} x2={720} y1={y} y2={y} stroke={B.line} strokeWidth={2} strokeDasharray="6 10" />)}
            <path d={`${d} L720 320 L0 320 Z`} fill="url(#fill)" style={{ clipPath: `inset(0 ${(1 - draw) * 100}% 0 0)` }} />
            <path d={d} fill="none" stroke={B.red} strokeWidth={8} strokeLinejoin="round" strokeLinecap="round" pathLength={1} strokeDasharray={`${draw} 1`} style={{ filter: "drop-shadow(0 6px 12px rgba(217,30,67,0.45))" }} />
          </svg>
          <div style={{ display: "flex", gap: 16, marginTop: 26 }}>
            {["Insta", "Snap", "Repeat buyers"].map((x, i) => (
              <div key={x} style={{ display: "flex", alignItems: "center", gap: 8, background: B.soft, borderRadius: 999, padding: "12px 22px", fontFamily: F, fontSize: 26, fontWeight: 550, color: B.ink, opacity: prog(t, 5.7 + i * 0.15, 6.0 + i * 0.15) }}>
                <Check s={26} /> {x}
              </div>
            ))}
          </div>
        </Card>
      </div>
    </AbsoluteFill>
  );
};

/** 6.55 - 9.2 s: the problem, no company. */
export const SceneProblem: React.FC = () => {
  const { t } = useT();
  const card = useSpr(4.85, { damping: 16, stiffness: 160 });
  const verdict = useSpr(7.95, { damping: 10, stiffness: 260, mass: 0.7 });
  const typingDots = Math.floor(t * 3) % 4;
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 64, right: 64, top: 360 }}>
        <Eyebrow at={4.65} color="#FF9CAA">THE PROBLEM</Eyebrow>
        <div style={{ height: 36 }} />
        <KHead at={4.7} size={116} words={["But", "you", "don't", "have", "a", { w: "company.", hl: true }]} />
      </div>
      <div style={{ position: "absolute", left: 90, right: 90, top: 760, transform: `translateY(${(1 - card) * 200}px)`, opacity: card }}>
        <Card style={{ padding: 46 }}>
          <Small>COMPANY REGISTRY · SEARCH</Small>
          <div style={{ marginTop: 22, border: `2px solid ${B.line}`, borderRadius: 18, padding: "24px 26px", fontFamily: F, fontSize: 40, fontWeight: 550, color: B.ink, display: "flex", justifyContent: "space-between" }}>
            <span>Your company{".".repeat(typingDots)}</span>
            <svg width={40} height={40} viewBox="0 0 24 24"><circle cx={10} cy={10} r={6.5} stroke={B.muted} strokeWidth={2.5} fill="none" /><path d="M15 15 L21 21" stroke={B.muted} strokeWidth={2.5} strokeLinecap="round" /></svg>
          </div>
          {["Company name", "Business registration", "Business bank account"].map((r, i) => {
            const s = prog(t, 5.3 + i * 0.25, 5.65 + i * 0.25);
            return (
              <div key={r} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "22px 4px", borderBottom: i < 2 ? `1.5px solid ${B.line}` : undefined, opacity: s, transform: `translateX(${(1 - s) * 40}px)`, fontFamily: F }}>
                <span style={{ fontSize: 34, fontWeight: 500, color: B.muted }}>{r}</span>
                <span style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 32, fontWeight: 650, color: B.red }}><Cross s={30} /> None</span>
              </div>
            );
          })}
        </Card>
        <div style={{ display: "flex", justifyContent: "center", marginTop: -40 }}>
          <div style={{ transform: `scale(${interpolate(verdict, [0, 1], [1.8, 1])}) rotate(-4deg)`, opacity: Math.min(1, verdict * 2.5), background: B.red, color: B.white, fontFamily: F, fontWeight: 650, fontSize: 38, letterSpacing: "0.01em", borderRadius: 16, padding: "20px 38px", boxShadow: "0 24px 60px rgba(211,9,50,0.55), 0 0 40px rgba(211,9,50,0.4)", display: "flex", alignItems: "center", gap: 16 }}>
            Everything goes to your personal account
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
