/**
 * Vertical reels (1080x1920) cut from the long YouTube videos: the 16:9 chapter scenes play in a framed
 * band, with a hook headline on top, big word-by-word captions below, and a short CTA at the end.
 * Same voice-over, same animation; for IG Reels, TikTok and YouTube Shorts.
 */
import React from "react";
import { AbsoluteFill, Audio, interpolate, Sequence, staticFile } from "remotion";
import { B, clamp, F, hl, KHead, LogoLockup, prog, Tok, useSpr, useT } from "../v14/brand";
import { Bed, chunkWords, Sfx, Stage16, Wd, YT_FPS } from "./yt";
import { LANG } from "./i18n5";
import "./i18n1";
import { C04, C05, C08 } from "./chapters";
import { D01, D02, D04 } from "./chapters2";
import { E02, E03, E04 } from "./chapters3";
import { F04, F05 } from "./chapters4";
import { G01, G02, G03 } from "./chapters5";
import { H00, H01, H05 } from "./chapters6";
import { K00, K01, K05, K06 } from "./chapters7";
import { M01, M02, M03, M04, M05 } from "./chapters8";
import { WORDS_YT1 } from "./words_yt1";
import { WORDS_YT2 } from "./words_yt2";
import { WORDS_YT3 } from "./words_yt3";
import { WORDS_YT4 } from "./words_yt4";
import { WORDS_YT5 } from "./words_yt5";
import { WORDS_YT6 } from "./words_yt6";
import { WORDS_YT7 } from "./words_yt7";
import { WORDS_YT8 } from "./words_yt8";

type Part = { id: string; C: React.FC; dur: number };
export type VSpec = { key: string; folder: string; words: Record<string, Wd[]>; eyebrow: string; hook: Tok[]; parts: Part[] };

const GAP = 0.35;
const CTA = 3.6;
const SC = 1080 / 1920;
const BOX_Y = 640;
const BOX_H = Math.round(1080 * SC);

const placed = (s: VSpec) => {
  let t = 0.5;
  return s.parts.map((p, i) => {
    const at = t;
    t += p.dur + (i < s.parts.length - 1 ? GAP : 0);
    return { ...p, at };
  });
};
export const vertLen = (s: VSpec) => {
  const pl = placed(s);
  const last = pl[pl.length - 1];
  return last.at + last.dur + CTA;
};

/* big centered captions, 2 lines max, active word in the brand gradient */
const CapsV: React.FC<{ raw: Wd[] }> = ({ raw }) => {
  const { t } = useT();
  const chunks = React.useMemo(() => chunkWords(raw, 4, 22), [raw]);
  const c = chunks.find((x) => t >= x.s && t < x.e);
  if (!c) return null;
  const p = prog(t, c.s, c.s + 0.18);
  return (
    <div style={{ position: "absolute", left: 70, right: 70, top: BOX_Y + BOX_H + 70, display: "flex", flexWrap: "wrap", justifyContent: "center", columnGap: 20, rowGap: 4, opacity: p, transform: `translateY(${(1 - p) * 14}px) scale(${0.96 + 0.04 * p})`, fontFamily: F }}>
      {c.words.map((w, i) => {
        const active = t >= w.s && t < w.e + 0.05;
        return (
          <span key={i} style={{ fontSize: 76, fontWeight: 650, letterSpacing: "-0.03em", lineHeight: 1.12, color: active ? undefined : B.white, textShadow: active ? undefined : "0 4px 24px rgba(0,0,0,0.5)", ...(active ? hl : {}) }}>
            {w.w}
          </span>
        );
      })}
    </div>
  );
};

/* the 16:9 scene, scaled into a framed band */
const Band: React.FC<{ children: React.ReactNode; out: number }> = ({ children, out }) => {
  const { t } = useT();
  const pin = prog(t, 0.2, 0.8);
  const po = prog(t, out, out + 0.4);
  return (
    <div style={{ position: "absolute", left: 0, top: BOX_Y, width: 1080, height: BOX_H, overflow: "hidden", borderTop: "2px solid rgba(255,255,255,0.14)", borderBottom: "2px solid rgba(255,255,255,0.14)", boxShadow: "0 30px 90px rgba(0,0,0,0.55), 0 0 60px rgba(211,9,50,0.16)", opacity: pin * (1 - po), transform: `scale(${0.94 + 0.06 * pin - 0.04 * po})` }}>
      <div style={{ position: "absolute", left: 0, top: 0, width: 1920, height: 1080, transform: `scale(${SC})`, transformOrigin: "0 0" }}>
        <Stage16 />
        {children}
      </div>
    </div>
  );
};

const Top: React.FC<{ s: VSpec; out: number }> = ({ s, out }) => {
  const { t } = useT();
  const po = prog(t, out, out + 0.4);
  return (
    <div style={{ position: "absolute", left: 60, right: 60, top: 200, display: "flex", flexDirection: "column", alignItems: "center", gap: 22, opacity: 1 - po }}>
      <div style={{ fontFamily: F, fontSize: 26, fontWeight: 650, letterSpacing: "0.16em", color: "#AEB9CD", display: "flex", alignItems: "center", gap: 14, opacity: prog(t, 0.1, 0.5) }}>
        <span style={{ width: 11, height: 11, borderRadius: 6, background: B.red, boxShadow: "0 0 14px rgba(211,9,50,0.8)" }} />
        {s.eyebrow}
      </div>
      <KHead at={0.15} size={74} align="center" words={s.hook} />
    </div>
  );
};

const CtaV: React.FC<{ at: number }> = ({ at }) => {
  const { t } = useT();
  const s1 = useSpr(at + 0.1);
  const s2 = useSpr(at + 0.45);
  const s3 = useSpr(at + 0.8);
  if (t < at) return null;
  const o = interpolate(t, [at, at + 0.3], [0, 1], clamp);
  return (
    <AbsoluteFill style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 46, opacity: o, fontFamily: F, paddingBottom: 120 }}>
      <div style={{ transform: `scale(${0.7 + 0.3 * s1})`, opacity: s1 }}><LogoLockup h={110} /></div>
      <div style={{ textAlign: "center", fontSize: 64, fontWeight: 600, letterSpacing: "-0.035em", lineHeight: 1.12, color: B.white, transform: `translateY(${(1 - s2) * 40}px)`, opacity: s2 }}>
        Full video on our<br /><span style={hl}>YouTube channel</span>
      </div>
      <div style={{ transform: `translateY(${(1 - s3) * 40}px)`, opacity: s3, display: "flex", flexDirection: "column", alignItems: "center", gap: 20 }}>
        <div style={{ padding: "22px 46px", borderRadius: 999, background: B.red, color: B.white, fontSize: 46, fontWeight: 650, letterSpacing: "-0.01em", boxShadow: "0 18px 50px rgba(211,9,50,0.45)" }}>Comment “HK”</div>
        <div style={{ fontSize: 38, fontWeight: 500, color: "#C9D2E3" }}>luminoscorp.com</div>
      </div>
    </AbsoluteFill>
  );
};

export const VertReel: React.FC<{ k: string }> = ({ k }) => {
  const s = VSPECS.find((x) => x.key === k)!;
  LANG.cur = "en";
  const pl = placed(s);
  const last = pl[pl.length - 1];
  const end = last.at + last.dur;
  const S = end + CTA;
  const f = (x: number) => Math.round(x * YT_FPS);
  return (
    <AbsoluteFill style={{ fontFamily: F, background: B.night }}>
      <Stage16 />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(12,20,37,0) 0%, rgba(12,20,37,0.35) 100%)" }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 96, display: "flex", justifyContent: "center", opacity: 1 }}>
        <LogoLockup h={64} />
      </div>
      <Top s={s} out={end - 0.1} />
      {pl.map((p, i) => (
        <Sequence key={p.id} from={f(p.at)} durationInFrames={f(p.dur + 0.4)}>
          <Band out={i === pl.length - 1 ? p.dur - 0.1 : p.dur + 1}>
            <p.C />
          </Band>
          <CapsV raw={s.words[p.id]} />
          <Audio src={staticFile(`${s.folder}/${p.id}.mp3`)} />
          {i > 0 && <Sfx at={0} src="sfx/whoosh.wav" vol={0.18} />}
        </Sequence>
      ))}
      <CtaV at={end} />
      <Sfx at={end + 0.05} src="sfx/pop.wav" vol={0.25} />
      <Bed src={`${s.folder}/music4.mp3`} dur={S} vol={0.08} voEnd={end} />
    </AbsoluteFill>
  );
};

const H = (w: string): Tok => ({ w, hl: true });
export const VSPECS: VSpec[] = [
  { key: "V01", folder: "yt", words: WORDS_YT1, eyebrow: "HONG KONG COMPANY", hook: ["What", "documents", "do", "you", H("really"), H("need?")], parts: [{ id: "c04", C: C04, dur: 41.7 }] },
  { key: "V02", folder: "yt", words: WORDS_YT1, eyebrow: "HONG KONG COMPANY", hook: ["How", "long", "to", "open", "a", H("Hong Kong"), H("company?")], parts: [{ id: "c05", C: C05, dur: 34.8 }] },
  { key: "V03", folder: "yt", words: WORDS_YT1, eyebrow: "AFTER YEAR ONE", hook: ["What", "your", "company", "must", "do", H("every"), H("year")], parts: [{ id: "c08", C: C08, dur: 25.2 }] },
  { key: "V04", folder: "yt2", words: WORDS_YT2, eyebrow: "HONG KONG TAX", hook: ["Where", "Hong Kong's", H("0%"), H("tax"), "really", "comes", "from"], parts: [{ id: "d01", C: D01, dur: 21.5 }, { id: "d02", C: D02, dur: 21.3 }] },
  { key: "V05", folder: "yt2", words: WORDS_YT2, eyebrow: "HONG KONG TAX", hook: [H("0%"), "tax", "in", "Hong Kong:", "what's", H("false")], parts: [{ id: "d04", C: D04, dur: 36.4 }] },
  { key: "V06", folder: "yt3", words: WORDS_YT3, eyebrow: "BUSINESS ACCOUNT", hook: ["What", "the", "bank", "asks", H("non-residents")], parts: [{ id: "e02", C: E02, dur: 19.8 }, { id: "e03", C: E03, dur: 23.0 }] },
  { key: "V07", folder: "yt3", words: WORDS_YT3, eyebrow: "BUSINESS ACCOUNT", hook: ["Why", "banks", H("reject"), "your", "file"], parts: [{ id: "e04", C: E04, dur: 22.8 }] },
  { key: "V08", folder: "yt4", words: WORDS_YT4, eyebrow: "HK · DUBAI · UK · SINGAPORE", hook: ["Which", "company", "is", H("right"), H("for you?")], parts: [{ id: "f04", C: F04, dur: 23.5 }, { id: "f05", C: F05, dur: 20.5 }] },
  { key: "V09", folder: "yt5", words: WORDS_YT5, eyebrow: "LUMINOS · YOUR BASE IN ASIA", hook: [H("Hong Kong"), "company,", H("China"), "company", "or", H("visa?")], parts: [{ id: "g01", C: G01, dur: 19.6 }, { id: "g02", C: G02, dur: 16.4 }, { id: "g03", C: G03, dur: 16.0 }] },
  { key: "V10", folder: "yt6", words: WORDS_YT6, eyebrow: "BUYING FROM CHINA", hook: ["Check", "this", H("before"), "you", "pay", "a", "supplier"], parts: [{ id: "h00", C: H00, dur: 14.8 }, { id: "h01", C: H01, dur: 21.8 }] },
  { key: "V11", folder: "yt6", words: WORDS_YT6, eyebrow: "BUYING FROM CHINA", hook: ["How", "to", "pay", "a", "supplier", H("safely")], parts: [{ id: "h05", C: H05, dur: 22.6 }] },
  { key: "V12", folder: "yt7", words: WORDS_YT7, eyebrow: "HONG KONG COMPANY · YEAR ONE", hook: ["The", H("#1"), H("mistake"), "in", "your", "first", "year"], parts: [{ id: "k00", C: K00, dur: 13.8 }, { id: "k01", C: K01, dur: 17.6 }] },
  { key: "V13", folder: "yt7", words: WORDS_YT7, eyebrow: "HONG KONG COMPANY · YEAR ONE", hook: ["No", "tax", "≠", H("no"), H("accounts")], parts: [{ id: "k05", C: K05, dur: 16.0 }, { id: "k06", C: K06, dur: 16.2 }] },
  { key: "V14", folder: "yt8", words: WORDS_YT8, eyebrow: "SELL ONLINE", hook: [H("Stripe"), "with", "a", "Hong Kong", "company"], parts: [{ id: "m01", C: M01, dur: 14.3 }, { id: "m02", C: M02, dur: 23.6 }] },
  { key: "V15", folder: "yt8", words: WORDS_YT8, eyebrow: "SELL ONLINE", hook: [H("PayPal,"), H("Shopify,"), H("Amazon"), "with", "a", "HK", "company"], parts: [{ id: "m03", C: M03, dur: 15.1 }, { id: "m04", C: M04, dur: 10.2 }, { id: "m05", C: M05, dur: 12.5 }] },
];
