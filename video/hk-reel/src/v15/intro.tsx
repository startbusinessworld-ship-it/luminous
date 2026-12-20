/** YouTube #1 "How to set up your Hong Kong company in 2027", test scene: the intro (0:00 to ~0:41). */
import React from "react";
import { AbsoluteFill, Audio, staticFile } from "remotion";
import { Arrow, B, Card, Check, Cross, EASE_IO, Eyebrow, F, Flag, HKFlag, hl, KHead, LogoLockup, prog, useSpr, useT } from "../v14/brand";
import { Bed, Captions16, Chrome, chunkWords, Clip, MediaFrame, Photo, Pop, SceneH, Sfx, Stage16 } from "./yt";
import { W_INTRO } from "./words_intro";
import { T } from "./i18n5";
const TT = (x: React.ReactNode) => (typeof x === "string" ? T(x) : x);

const CH = chunkWords(W_INTRO);
export const INTRO_S = 41.5;

/* ---------- small icons ---------- */
const Ico: React.FC<{ children: React.ReactNode; bg?: string }> = ({ children, bg = "#FFF1F4" }) => (
  <div style={{ width: 92, height: 92, borderRadius: 26, background: bg, display: "grid", placeItems: "center" }}>{children}</div>
);
const Store = () => (
  <svg width={52} height={52} viewBox="0 0 24 24" fill="none" stroke={B.red} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><path d="M4 9 L5.5 4 H18.5 L20 9" /><path d="M4 9 H20 V20 H4 Z" /><path d="M9.5 20 V14 H14.5 V20" /></svg>
);
const Globe = () => (
  <svg width={52} height={52} viewBox="0 0 24 24" fill="none" stroke={B.red} strokeWidth={2}><circle cx={12} cy={12} r={9} /><path d="M3 12 H21 M12 3 C 8 7, 8 17, 12 21 M12 3 C 16 7, 16 17, 12 21" /></svg>
);
const Coins = () => (
  <svg width={52} height={52} viewBox="0 0 24 24" fill="none" stroke={B.red} strokeWidth={2}><ellipse cx={12} cy={6} rx={7} ry={3} /><path d="M5 6 V12 C5 13.7 8.1 15 12 15 S19 13.7 19 12 V6" /><path d="M5 12 V18 C5 19.7 8.1 21 12 21 S19 19.7 19 18 V12" /></svg>
);

const Tile: React.FC<{ icon: React.ReactNode; title: string; sub: React.ReactNode }> = ({ icon, title, sub }) => (
  <Card style={{ width: 380, height: 400, padding: "40px 36px", display: "flex", flexDirection: "column", gap: 26 }}>
    {icon}
    <div style={{ fontSize: 46, fontWeight: 600, letterSpacing: "-0.03em", lineHeight: 1.05 }}>{T(title)}</div>
    <div style={{ fontSize: 26, fontWeight: 500, color: B.muted, lineHeight: 1.3 }}>{TT(sub)}</div>
  </Card>
);

const Chip: React.FC<{ at: number; code: string; sym: string }> = ({ at, code, sym }) => {
  const s = useSpr(at, { damping: 12, stiffness: 200 });
  const { t } = useT();
  if (t < at - 0.05) return <span style={{ width: 96 }} />;
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 6, padding: "8px 14px", borderRadius: 999, background: B.night, color: B.white, fontSize: 22, fontWeight: 650, transform: `scale(${s})` }}>
      <span style={{ color: B.pink }}>{sym}</span>{code}
    </span>
  );
};

const Bubble: React.FC<{ text: React.ReactNode; who: string; right?: boolean }> = ({ text, who, right }) => (
  <div style={{ display: "flex", flexDirection: "column", alignItems: right ? "flex-end" : "flex-start", gap: 8, fontFamily: F }}>
    <div style={{ fontSize: 19, fontWeight: 650, letterSpacing: "0.1em", color: "#AEB9CD" }}>{T(who)}</div>
    <div style={{ background: right ? B.red : B.white, color: right ? B.white : B.ink, padding: "22px 30px", borderRadius: 28, borderTopLeftRadius: right ? 28 : 8, borderTopRightRadius: right ? 8 : 28, fontSize: 36, fontWeight: 550, letterSpacing: "-0.02em", boxShadow: "0 24px 60px rgba(0,0,0,0.4)", display: "flex", alignItems: "center", gap: 14 }}>{TT(text)}</div>
  </div>
);

const QCard: React.FC<{ n: string; q: string }> = ({ n, q }) => (
  <Card style={{ width: 640, padding: "34px 40px", display: "flex", alignItems: "center", gap: 28 }}>
    <div style={{ width: 76, height: 76, borderRadius: 22, background: B.red, color: B.white, display: "grid", placeItems: "center", fontSize: 44, fontWeight: 650, boxShadow: "0 12px 30px rgba(211,9,50,0.45)" }}>?</div>
    <div>
      <div style={{ fontSize: 19, fontWeight: 650, letterSpacing: "0.14em", color: B.muted }}>{T(n)}</div>
      <div style={{ fontSize: 44, fontWeight: 600, letterSpacing: "-0.03em", marginTop: 2 }}>{T(q)}</div>
    </div>
  </Card>
);

/* ---------- 7-step track ---------- */
const STEPS = ["Company name", "Shareholders", "Documents", "Address & secretary", "Incorporation", "Company kit", "Business account"];
const Track: React.FC<{ at: number; hiName: number; hiKit: number }> = ({ at, hiName, hiKit }) => {
  const { t } = useT();
  const line = prog(t, at, at + 2.6, EASE_IO);
  return (
    <div style={{ position: "absolute", left: 150, right: 150, top: 560, height: 220 }}>
      <div style={{ position: "absolute", left: 40, right: 40, top: 38, height: 4, background: "rgba(255,255,255,0.12)", borderRadius: 2 }} />
      <div style={{ position: "absolute", left: 40, top: 38, height: 4, width: `calc((100% - 80px) * ${line})`, background: `linear-gradient(90deg, ${B.red}, ${B.pink})`, borderRadius: 2, boxShadow: "0 0 16px rgba(211,9,50,0.8)" }} />
      {STEPS.map((s, i) => {
        const a = at + i * 0.36;
        const p = prog(t, a, a + 0.45);
        const hi = (i === 0 && t >= hiName) || (i === 5 && t >= hiKit);
        const hp = i === 0 ? prog(t, hiName, hiName + 0.3) : i === 5 ? prog(t, hiKit, hiKit + 0.3) : 0;
        return (
          <div key={i} style={{ position: "absolute", left: `calc(40px + (100% - 80px) * ${i / 6})`, top: 0, width: 230, transform: `translateX(-50%) translateY(${(1 - p) * 30}px) scale(${1 + hp * 0.12})`, opacity: p, display: "flex", flexDirection: "column", alignItems: "center", gap: 18, fontFamily: F }}>
            <div style={{ width: 80, height: 80, borderRadius: 40, background: hi ? B.red : "#1A2234", border: `2px solid ${hi ? B.red : "rgba(255,255,255,0.2)"}`, color: B.white, display: "grid", placeItems: "center", fontSize: 32, fontWeight: 650, boxShadow: hi ? "0 0 40px rgba(211,9,50,0.7)" : "none" }}>{i + 1}</div>
            <div style={{ fontSize: 26, fontWeight: 600, color: hi ? B.white : "#C9D2E3", textAlign: "center", lineHeight: 1.15 }}>{T(s)}</div>
          </div>
        );
      })}
    </div>
  );
};

const NoPill: React.FC<{ at: number; text: string }> = ({ at, text }) => {
  const { t } = useT();
  const st = prog(t, at + 0.35, at + 0.7);
  return (
    <div style={{ position: "relative", display: "inline-flex", alignItems: "center", gap: 16, padding: "20px 34px", borderRadius: 999, background: B.white, color: B.ink, fontFamily: F, fontSize: 40, fontWeight: 600, boxShadow: "0 24px 60px rgba(0,0,0,0.4)" }}>
      <Cross s={36} />{T(text)}
      <div style={{ position: "absolute", left: 24, right: 24, top: "50%", height: 5, background: B.red, borderRadius: 3, transformOrigin: "left", transform: `scaleX(${st}) rotate(-2deg)` }} />
    </div>
  );
};

export const YTIntro: React.FC<{ embedded?: boolean; dub?: boolean }> = ({ embedded, dub }) => {
  const { t } = useT();
  return (
    <AbsoluteFill style={{ fontFamily: F }}>
      {!embedded && <Stage16 />}

      {/* S1 hook */}
      <SceneH from={0} to={2.62} first>
        <div style={{ position: "absolute", left: 160, top: 330 }}>
          <Eyebrow at={0}>HONG KONG COMPANY · THE 2027 GUIDE</Eyebrow>
          <div style={{ height: 34 }} />
          <div style={{ width: 1500 }}>
            <KHead at={0.05} size={132} words={["You", "want", "to", "start", "an", { w: "international", hl: true }, { w: "business.", hl: true }]} />
          </div>
        </div>
      </SceneH>

      {/* S2 what you want to do */}
      <SceneH from={2.62} to={10.55}>
        <div style={{ position: "absolute", left: 160, top: 170 }}><Eyebrow at={2.7}>YOUR BUSINESS, WITHOUT BORDERS</Eyebrow></div>
        <Pop at={2.72} x={370} y={540}><Tile icon={<Ico><Store /></Ico>} title="Sell online" sub="Your store, open to every country" /></Pop>
        <Pop at={3.76} x={790} y={540}><Tile icon={<div style={{ display: "flex", alignItems: "center", gap: 16 }}><Ico><svg width={50} height={50} viewBox="0 0 24 24" fill="none" stroke={B.red} strokeWidth={2} strokeLinecap="round"><path d="M3 7 H15 V17 H3 Z M15 10 H19 L21 13 V17 H15" /><circle cx={7} cy={18} r={2} fill="#fff" /><circle cx={17} cy={18} r={2} fill="#fff" /></svg></Ico><Flag h={52} /></div>} title="Buy from China" sub="Suppliers in Guangzhou, Yiwu, Shenzhen" /></Pop>
        <Pop at={5.52} x={1210} y={540}><Tile icon={<Ico><Globe /></Ico>} title="Invoice the world" sub="Clients in Europe, Africa, the Gulf" /></Pop>
        <Pop at={7.84} x={1630} y={540}><Tile icon={<Ico><Coins /></Ico>} title="Get paid" sub={<div style={{ display: "flex", gap: 10, marginTop: 6 }}><Chip at={8.4} code="USD" sym="$" /><Chip at={9.08} code="EUR" sym="€" /><Chip at={9.76} code="CNY" sym="¥" /></div>} /></Pop>
      </SceneH>

      {/* S3 everyone says Hong Kong */}
      <SceneH from={10.55} to={15.4}>
        <Pop at={10.8} x={160} y={250} from="left" center={false}><Bubble who="A FRIEND" text="You should look at Hong Kong." /></Pop>
        <Pop at={11.5} x={260} y={440} from="left" center={false}><Bubble who="YOUR SUPPLIER" text={<>{T("Do you have a HK company?")} <Flag h={34} /></>} /></Pop>
        <Pop at={12.3} x={160} y={630} from="left" center={false}><Bubble who="A FORUM" text="Just open a company in Hong Kong!" /></Pop>
        <div style={{ position: "absolute", left: 1120, top: 330, width: 700 }}>
          <KHead at={13.3} size={104} words={["Open", "a", "company", "in", { w: "Hong", hl: true }, { w: "Kong.", hl: true, node: <HKFlag h={70} /> }]} />
        </div>
      </SceneH>

      {/* S4 questions */}
      <SceneH from={15.4} to={22.3}>
        <div style={{ position: "absolute", left: 160, top: 150 }}>
          <KHead at={15.45} size={86} words={["But", "how", "does", "it", { w: "actually", hl: true }, { w: "work?", hl: true }]} />
        </div>
        <Pop at={15.9} x={600} y={470}><QCard n="QUESTION 1" q="How does it work?" /></Pop>
        <Pop at={17.32} x={1320} y={470}><QCard n="QUESTION 2" q="What do you need?" /></Pop>
        <Pop at={18.32} x={600} y={700}><QCard n="QUESTION 3" q="How long does it take?" /></Pop>
        <Pop at={19.84} x={1320} y={700}><QCard n="QUESTION 4" q="What happens after?" /></Pop>
      </SceneH>

      {/* S5 step by step */}
      <SceneH from={22.3} to={28.1}>
        <div style={{ position: "absolute", left: 160, top: 190 }}>
          <Eyebrow at={22.35}>IN THIS VIDEO</Eyebrow>
          <div style={{ height: 26 }} />
          <KHead at={22.5} size={96} words={["The", "whole", "process,", { w: "step", hl: true }, { w: "by", hl: true }, { w: "step.", hl: true }]} />
        </div>
        <Track at={23.4} hiName={26.7} hiKit={27.6} />
      </SceneH>

      {/* S6 real kit footage + no jargon */}
      <SceneH from={28.1} to={32.95}>
        <Pop at={28.05} x={560} y={500} from="left">
          <MediaFrame w={520} h={880} label="A real Luminos company kit">
            <Clip src="yt/kit_open_v.mp4" start={0} at={27.8} dur={5.2} zoom={[1.0, 1.08]} />
          </MediaFrame>
        </Pop>
        <div style={{ position: "absolute", left: 960, top: 250, width: 820 }}>
          <KHead at={28.15} size={88} words={["Your", "company", "kit,", { w: "in", hl: true }, { w: "your", hl: true }, { w: "hands.", hl: true }]} />
        </div>
        <Pop at={30.64} x={960} y={600} from="right" center={false}><NoPill at={30.64} text="Jargon" /></Pop>
        <Pop at={31.6} x={1260} y={600} from="right" center={false}><NoPill at={31.6} text="Fake promises" /></Pop>
      </SceneH>

      {/* S7 2027 */}
      <SceneH from={32.95} to={35.5}>
        <AbsoluteFill style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", paddingBottom: 80 }}>
          <KHead at={32.95} size={84} align="center" words={["Just", "how", "it", "really", "works", "in"]} />
          <div style={{ fontSize: 300, fontWeight: 550, letterSpacing: "-0.06em", lineHeight: 1, marginTop: 10, transform: `scale(${0.7 + 0.3 * prog(t, 34.25, 34.8)})`, opacity: prog(t, 34.25, 34.5), ...hl }}>2027</div>
        </AbsoluteFill>
      </SceneH>

      {/* S8 Luminos + team */}
      <SceneH from={35.5} to={39.2}>
        <Pop at={35.6} x={590} y={500} from="left">
          <MediaFrame w={620} h={820} label="The Luminos team">
            <Photo src="yt/team.png" at={35.4} dur={4} />
          </MediaFrame>
        </Pop>
        <Pop at={36.4} x={1000} y={330} from="right" center={false}><LogoLockup h={150} /></Pop>
        <Pop at={36.9} x={1010} y={560} from="right" center={false}>
          <div style={{ fontSize: 40, fontWeight: 500, color: "#C9D2E3", letterSpacing: "-0.01em", maxWidth: 760, lineHeight: 1.3 }}>{T("Hong Kong company formation, done with you, remotely.")}</div>
        </Pop>
        <Pop at={37.36} x={1010} y={720} from="bottom" center={false}>
          <div style={{ display: "inline-flex", alignItems: "center", gap: 14, background: B.red, color: B.white, padding: "22px 36px", borderRadius: 10, fontSize: 40, fontWeight: 600, boxShadow: "0 20px 50px rgba(211,9,50,0.5)" }}>{T("Let's go")} <Arrow s={34} /></div>
        </Pop>
      </SceneH>

      {/* S9 chapter card */}
      <SceneH from={39.2} to={INTRO_S}>
        <AbsoluteFill style={{ display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 50 }}>
            <div style={{ fontSize: 230, fontWeight: 550, letterSpacing: "-0.06em", lineHeight: 1, ...hl }}>01</div>
            <div>
              <Eyebrow at={39.3}>CHAPTER 1</Eyebrow>
              <div style={{ height: 14 }} />
              <KHead at={39.4} size={110} words={["Why", { w: "Hong Kong?", hl: true }]} />
            </div>
          </div>
        </AbsoluteFill>
      </SceneH>

      {!embedded && <Chrome tag="HONG KONG COMPANY · 2027 GUIDE" />}
      {!dub && <Captions16 chunks={CH} />}

      {!dub && <Audio src={staticFile("yt/vo_intro.mp3")} />}
      {!embedded && <Bed src="yt/music4.mp3" dur={INTRO_S} vol={0.085} voEnd={38.3} />}
      {[2.62, 10.55, 15.4, 22.3, 28.1, 32.95, 35.5, 39.2].map((a) => <Sfx key={a} at={a - 0.25} src="sfx/whoosh.wav" vol={0.22} />)}
      {[2.72, 3.76, 5.52, 7.84, 15.9, 17.32, 18.32, 19.84, 30.64, 31.6].map((a) => <Sfx key={a} at={a} src="sfx/pop.wav" vol={0.25} />)}
      <Sfx at={34.25} src="sfx/boom.wav" vol={0.3} />
    </AbsoluteFill>
  );
};

/* unused import guard */
export const _keep = { Check };
