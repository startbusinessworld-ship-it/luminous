/**
 * TR30: the quiet, high-end teaser (user feedback Dec 22: "plus subtil", razor-sharp pictures, thin type, nothing loud).
 * One line of light type at a time, slow moves, soft dissolves. No slams, flashes, shakes or stacked subtitles.
 * Pictures: public/tr/t_* (scripts/v30_prep.py), audio: scripts/v30_score.py.
 */
import React from "react";
import { AbsoluteFill, Audio, Img, interpolate, OffthreadVideo, Sequence, staticFile } from "remotion";
import { clamp, EASE_IO, F, Flag, HKFlag, LogoLockup, prog, useT } from "../v14/brand";

export const TR30_S = 36.5;
/** v2 (user, Dec 22): fade to black, a Mercedes scene (3 bars) that ends on the call to action, four quick shots on the "hey hey hey" of the music (1 bar), then the logo. Audio: scripts/v34_music.py. */
export const TR34_S = 40.5;
export const HEY = 30.056, BEAT = 0.577;
const X = 0.7; // X = dissolve, s

/** On-screen lines per site language; {hk} and {cn} are the small flags. `cut` = when the voice reaches "the paperwork".
 * "|" = a pause in v2: the line is split in two there. `v2` = [the kit opens, "there is a serious firm", "taking care of the paperwork"], s. */
export type TLang = "en" | "fr" | "es" | "zh";
type Copy = { audio: string; shot: number; cut: number; v2?: [number, number, number]; hk: string; cn: string; lines: string[]; end: string; go: string };
export const COPY: Record<TLang, Copy> = {
  en: {
    audio: "teaser_audio.wav", shot: 10.1, cut: 10.6, v2: [9.3, 9.65, 11.3], hk: "Hong Kong", cn: "China", end: "Your company in {hk}Hong Kong & {cn}China", go: "The next move is yours.",
    lines: ["The world does business in {hk}Hong Kong and {cn}China.", "And now, it’s your turn.", "Behind every great business,| there is a serious firm,", "taking care of the paperwork.", "Your company in {hk}Hong Kong,", "or in {cn}China.", "All in one place. At Luminos.", "Registration. Documents. Yearly filings. All handled.", "And behind it all,| a real team."],
  },
  fr: {
    audio: "teaser_audio_fr.wav", shot: 10.8, cut: 11.2, v2: [9.3, 9.65, 11], hk: "Hong Kong", cn: "Chine", end: "Votre société à {hk}Hong Kong et en {cn}Chine", go: "À vous de jouer.",
    lines: ["Le monde fait des affaires à {hk}Hong Kong et en {cn}Chine.", "Et maintenant, c’est votre tour.", "Derrière chaque belle entreprise,| il y a un cabinet sérieux,", "qui s’occupe des papiers.", "Votre société à {hk}Hong Kong,", "ou en {cn}Chine.", "Tout au même endroit. Chez Luminos.", "Création, documents, déclarations annuelles. Tout est géré.", "Et derrière tout ça,| une vraie équipe."],
  },
  es: {
    audio: "teaser_audio_es.wav", shot: 10.8, cut: 11.2, v2: [9.3, 9.65, 11.35], hk: "Hong Kong", cn: "China", end: "Su empresa en {hk}Hong Kong y {cn}China", go: "El próximo paso es suyo.",
    lines: ["El mundo hace negocios en {hk}Hong Kong y en {cn}China.", "Y ahora, es su turno.", "Detrás de cada gran empresa,| hay una firma seria,", "que se ocupa del papeleo.", "Su empresa en {hk}Hong Kong,", "o en {cn}China.", "Todo en un solo lugar. En Luminos.", "Registro. Documentos. Trámites anuales. Todo resuelto.", "Y detrás de todo,| un equipo de verdad."],
  },
  zh: {
    audio: "teaser_audio_zh.wav", shot: 11.0, cut: 11.5, v2: [9.3, 9.65, 11.7], hk: "香港", cn: "中国内地", end: "您在 {hk}香港和 {cn}中国内地的公司", go: "下一步，由您决定。",
    lines: ["全世界，都在 {hk}香港和 {cn}中国内地做生意。", "现在，轮到您了。", "每一家成功的企业背后，|都有一家可靠的事务所，", "为它打理文书。", "您的公司可以在 {hk}香港，", "也可以在 {cn}内地。", "一站式服务，就在徕米诺。", "公司注册，文件办理，年度申报，全部办妥。", "这一切的背后，|是一支真正的团队。"],
  },
};
/** Text with its flags; spaces next to a flag are kept (flex would drop them). */
export const Rich: React.FC<{ s: string; h: number }> = ({ s, h }) => (
  <>{s.split(/(\{hk\}|\{cn\})/).filter(Boolean).map((x, i) => x === "{hk}" ? <HKFlag key={i} h={h} /> : x === "{cn}" ? <Flag key={i} h={h} /> : <span key={i} style={{ whiteSpace: "pre" }}>{x}</span>)}</>
);

type Shot = { a: number; b: number; src: string; from?: number; z?: [number, number]; x?: [number, number]; d?: number };
const shots = (cut: number, v2: boolean, open: number): Shot[] => [
  { a: 0, b: 3.9, src: "t_plane.mp4", from: 0 },
  { a: 3.9, b: 7.3, src: "t_man.mp4", from: 0.3 },
  { a: 7.3, b: v2 ? open : cut, src: "t_shake.mp4", from: 0 },
  v2 ? { a: open, b: 13.2, src: "t_open.mp4", z: [1.0, 1.03], d: 0.4 } : { a: cut, b: 13.2, src: "t_files.mp4", z: [1.0, 1.04] },
  { a: 13.2, b: 15.8, src: "t_hk.mp4", from: 0.3 },
  { a: 15.8, b: 18, src: "t_gz.mp4", from: 0.3 },
  { a: 18, b: 21.3, src: "t_office.jpg", z: [1.02, 1.07] },
  { a: 21.3, b: v2 ? 25.6 : 25.3, src: "docs" },
  // the real team at work, one after the other (scripts/v30_team.py)
  { a: v2 ? 25.6 : 25.3, b: v2 ? 27.2 : 27, src: "t_lina.mp4", z: [1.0, 1.03] },
  { a: v2 ? 27.2 : 27, b: v2 ? 28.5 : 28.4, src: "t_ailoun.jpg", z: [1.0, 1.05], d: 0.4 },
  { a: v2 ? 28.5 : 28.4, b: v2 ? HEY : 30.3, src: "t_girl.mp4", z: [1.0, 1.03], d: 0.4 },
];

/** Real documents side by side: Hong Kong on the left, China on the right. */
const Docs: React.FC<{ p: number; o: number; c: Copy }> = ({ p, o, c }) => (
  <AbsoluteFill style={{ opacity: o, background: "radial-gradient(ellipse 80% 80% at 50% 45%, #17202F 0%, #070A12 100%)", flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 36 }}>
    {([["t_doc_hk.jpg", c.hk, HKFlag], ["t_doc_cn.jpg", c.cn, Flag]] as const).map(([img, name, Fl]) => (
      <div key={img}>
        <div style={{ width: 892, height: 738, overflow: "hidden", borderRadius: 6, boxShadow: "0 30px 80px rgba(0,0,0,0.55)" }}>
          <Img src={staticFile(`tr/${img}`)} style={{ width: "100%", height: "100%", objectFit: "cover", filter: "brightness(0.74) contrast(1.04)", transform: `scale(${interpolate(p, [0, 1], [1, 1.035])})` }} />
        </div>
        <div style={{ marginTop: 26, display: "flex", justifyContent: "center", alignItems: "center", gap: 14, fontFamily: F, fontSize: 30, fontWeight: 400, letterSpacing: "0.06em", color: "#E9E4DA" }}><Fl h={24} />{name}</div>
      </div>
    ))}
  </AbsoluteFill>
);

const ShotView: React.FC<Shot & { first: boolean; last: boolean; c: Copy }> = ({ c, a, b, src, from = 0, z = [1.0, 1.04], x = [0, 0], d = X, first, last }) => {
  const { t, fps } = useT();
  const end = b + (last ? 0 : X);
  if (t < a || t >= end) return null;
  const p = (t - a) / (end - a);
  const style: React.CSSProperties = { width: "100%", height: "100%", objectFit: "cover", transform: `scale(${interpolate(p, [0, 1], z)}) translateX(${interpolate(p, [0, 1], x)}px)` };
  const o = (first ? 1 : prog(t, a, a + d, EASE_IO)) * (last ? 1 - prog(t, b - 0.8, b, EASE_IO) : 1);
  if (src === "docs") return <Docs p={p} o={o} c={c} />;
  return (
    <AbsoluteFill style={{ overflow: "hidden", opacity: o }}>
      {src.endsWith(".mp4") ? (
        <Sequence from={Math.round(a * fps)} durationInFrames={Math.ceil((end - a) * fps)} layout="none">
          <OffthreadVideo src={staticFile(`tr/${src}`)} startFrom={Math.round(from * fps)} muted style={style} />
        </Sequence>
      ) : <Img src={staticFile(`tr/${src}`)} style={style} />}
    </AbsoluteFill>
  );
};

/** One quiet line, fading in with a slight focus pull. */
const Line: React.FC<{ a: number; b: number; children: React.ReactNode; size?: number; shade?: number; d?: number }> = ({ a, b, children, size = 50, shade = 0.5, d = 0.8 }) => {
  const { t } = useT();
  if (t < a || t >= b) return null;
  const i = prog(t, a, a + d, EASE_IO), o = i * (1 - prog(t, b - Math.min(0.5, d), b, EASE_IO));
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", opacity: o, background: `radial-gradient(ellipse 52% 26% at 50% 50%, rgba(4,6,12,${shade}) 0%, rgba(4,6,12,${shade * 0.56}) 50%, rgba(4,6,12,0) 100%)` }}>
      <div style={{ display: "flex", alignItems: "center", gap: 18, fontFamily: F, fontSize: size, fontWeight: 350, letterSpacing: `${interpolate(t, [a, b], [0.012, 0.028], clamp)}em`, color: "#FBF7F0", filter: `blur(${(1 - i) * 5}px)`, textShadow: "0 1px 22px rgba(0,0,0,0.75), 0 0 3px rgba(0,0,0,0.35)", whiteSpace: "nowrap" }}>{children}</div>
    </AbsoluteFill>
  );
};

/** After the black: the arrival, cut on the beat of the song. n = length in beats, from = start in the clip (s), speed = playback rate.
 * t_k_car2 = the car at real speed (scripts/v37_car.py); its zoom keeps the garbled shop sign (top right) out of frame.
 * t_k_cabin (scripts/v36_cabin.py) = the push into the car as one take that eases to a stop: no second shot of the passenger. */
export const SCENE: { src: string; n: number; from?: number; speed?: number; z?: [number, number]; o?: string }[] = [
  { src: "t_k_car2.mp4", n: 3, z: [1.05, 1.17], o: "0% 100%" },
  { src: "t_k_glove.mp4", n: 1, from: 3.4, speed: 2 },
  { src: "t_k_cabin.mp4", n: 6, z: [1, 1] },
];
/** Beats: the clip itself darkens on the right; from DARK that shade keeps growing leftwards until FULL and turns into the blue of the end card (BLUE).
 * User: the passenger is gone by the middle of second 33, before he blinks. The line is written while the shade grows (SAY), leaves (BYE), then the logo (BEATS). */
export const DARK = 5, FULL = 6.05, BLUE = 5.3, SAY = 5.1, BYE = 7.9, BEATS = 9;
export const END_BG = "radial-gradient(ellipse 60% 60% at 50% 50%, #101827 0%, #05070D 100%)";
const Go: React.FC<{ text: string }> = ({ text }) => {
  const { t, fps } = useT();
  const b = (t - HEY) / BEAT, f = t * fps;
  if (b < 0 || b >= BEATS) return null;
  const edge = 100 - 150 * interpolate(b, [DARK, FULL], [0, 1], clamp), shade = `linear-gradient(90deg, transparent ${edge}%, #000 ${edge + 50}%)`;
  let at = 0;
  const chars = [...text];
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: "#000" }}>
      {SCENE.map(({ src, n, from = 0, speed = 1, z = [1.0, 1.04], o = "30% 40%" }, i) => {
        const a = at; at += n;
        const f0 = Math.round((HEY + a * BEAT) * fps), f1 = Math.round((HEY + at * BEAT) * fps);
        if (f < f0 - 0.01 || f >= f1 - 0.01) return null;
        return (
          <Sequence key={i} from={f0} durationInFrames={f1 - f0} layout="none">
            <OffthreadVideo src={staticFile(`tr/${src}`)} startFrom={Math.round(from * fps)} playbackRate={speed} muted style={{ width: "100%", height: "100%", objectFit: "cover", transformOrigin: o, transform: `scale(${interpolate((f - f0) / (f1 - f0), [0, 1], z)})` }} />
          </Sequence>
        );
      })}
      {b >= DARK ? (
        <AbsoluteFill style={{ background: "#000", maskImage: shade, WebkitMaskImage: shade }}>
          <AbsoluteFill style={{ background: END_BG, opacity: prog(b, BLUE, BLUE + 1.5, EASE_IO) }} />
        </AbsoluteFill>
      ) : null}
      {b >= SAY ? (
        <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", opacity: prog(b, SAY, SAY + 1, EASE_IO) }}>
          <div style={{ transform: `scale(${interpolate(b, [SAY, BYE + 0.6], [0.5, 1], { ...clamp, easing: (x) => 1 - (1 - x) ** 2 })})`, display: "flex", fontFamily: F, fontSize: 116, fontWeight: 400, letterSpacing: `${interpolate(b, [SAY, BEATS], [0.008, 0.02])}em`, color: "#FBF7F0", textShadow: "0 1px 26px rgba(0,0,0,0.7)", whiteSpace: "pre" }}>
            {chars.map((c, i) => {
              const o = prog(b, BYE + (i / chars.length) * 0.6, BYE + (i / chars.length) * 0.6 + 0.5, EASE_IO);
              return <span key={i} style={{ opacity: 1 - o, transform: `translateY(${-26 * o}px)`, filter: o > 0 ? `blur(${9 * o}px)` : undefined }}>{c}</span>;
            })}
          </div>
        </AbsoluteFill>
      ) : null}
    </AbsoluteFill>
  );
};

export const Teaser: React.FC<{ lang?: TLang; v2?: boolean }> = ({ lang = "en", v2 = false }) => {
  const c = COPY[lang], [open, firm, cut] = v2 && c.v2 ? c.v2 : [c.cut - 1.2, c.cut - 1, c.cut];
  const rich = (x: string, i: number) => <Rich key={i} s={x} h={30} />;
  const l = c.lines.map((x, i) => rich(x.replace("|", ""), i)), half = (i: number, k: number) => rich(c.lines[i].split("|")[k].trim(), i);
  const SHOTS = shots(c.shot, v2, open);
  const { t } = useT();
  const L = v2 ? HEY + BEATS * BEAT : 30.9, END = v2 ? TR34_S : TR30_S, IN = v2 ? 0.45 : 1;
  return (
    <AbsoluteFill style={{ background: "#05070D" }}>
      <Audio src={staticFile(`tr/${v2 ? c.audio.replace("audio", "v2") : c.audio}`)} />
      {SHOTS.map((s, i) => <ShotView key={i} {...s} c={c} first={i === 0} last={!v2 && i === SHOTS.length - 1} />)}
      {t < (v2 ? HEY : 30.3) ? <AbsoluteFill style={{ background: "linear-gradient(0deg, rgba(4,6,12,0.4) 0%, rgba(4,6,12,0.1) 26%, rgba(4,6,12,0) 45%), radial-gradient(ellipse 80% 78% at 50% 48%, rgba(4,6,12,0) 60%, rgba(4,6,12,0.42) 100%)", opacity: v2 ? 1 : 1 - prog(t, 29.5, 30.3) }} /> : null}

      <Line a={v2 ? 0.2 : 0.7} b={v2 ? 3.8 : 4.2}>{l[0]}</Line>
      <Line a={v2 ? 4.2 : 4.6} b={7.2}>{l[1]}</Line>
      {v2 ? <><Line a={7.6} b={firm - 0.05} d={0.5}>{half(2, 0)}</Line><Line a={firm} b={cut - 0.05} d={0.4}>{half(2, 1)}</Line></> : <Line a={7.6} b={cut - 0.05}>{l[2]}</Line>}
      <Line a={cut} b={13.2} shade={0.66}>{l[3]}</Line>
      <Line a={13.5} b={15.8}>{l[4]}</Line>
      <Line a={15.9} b={18}>{l[5]}</Line>
      <Line a={18.3} b={lang === "en" ? 21.3 : 21.1}>{l[6]}</Line>
      <Line a={lang === "en" ? (v2 ? 21.4 : 21.6) : 21.15} b={v2 ? 25.6 : 25.4}>{l[7]}</Line>
      {v2 ? <><Line a={26.05} b={27.25} d={0.4}>{half(8, 0)}</Line><Line a={27.4} b={29.5} d={0.4}>{half(8, 1)}</Line></> : <Line a={25.6} b={30.1}>{l[8]}</Line>}
      {v2 && t > 28.9 && t < HEY ? <AbsoluteFill style={{ background: "#000", opacity: prog(t, 29.0, 29.85, EASE_IO) }} /> : null}
      {v2 ? <Go text={c.go} /> : null}

      {t >= L ? (
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", flexDirection: "column", background: END_BG, opacity: (v2 ? 1 : prog(t, L, L + IN, EASE_IO)) * (1 - prog(t, END - 0.7, END - 0.05, EASE_IO)) }}>
          <div style={{ opacity: v2 ? prog(t, L, L + 0.7, EASE_IO) : 1, transform: `scale(${interpolate(t, [L, END], [0.98, 1.03])})` }}><LogoLockup h={170} /></div>
          <div style={{ marginTop: 52, display: "flex", alignItems: "center", gap: 18, fontFamily: F, fontSize: 32, fontWeight: 350, letterSpacing: "0.08em", color: "#D9DEE8", opacity: prog(t, L + 1.1, L + 2.0, EASE_IO) }}><Rich s={c.end} h={24} /></div>
        </AbsoluteFill>
      ) : null}
    </AbsoluteFill>
  );
};
