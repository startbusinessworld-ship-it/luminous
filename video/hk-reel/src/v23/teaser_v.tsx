/**
 * TR30-v / TR34-v (v2, the Mercedes version): the teaser in full-screen 9:16 for Instagram and TikTok (same voice, music and timing as TR30 / TR34).
 * TR34-v-fr / -es / -zh = the same film for the phone version of each site language.
 * Office shots are cut from the vertical originals (scripts/v33_vertical.py); the AI shots are framed on their subject, with slow pans.
 */
import React from "react";
import { AbsoluteFill, Audio, Img, interpolate, OffthreadVideo, Sequence, staticFile } from "remotion";
import { clamp, EASE_IO, F, Flag, HKFlag, LogoLockup, prog, useT } from "../v14/brand";
import { BEAT, BEATS, BLUE, BYE, COPY, DARK, FULL, HEY, Rich, SAY, SCENE, TLang, TR30_S, TR34_S } from "./teaser";

const X = 0.7;
/** Lines of COPY (teaser.tsx) broken into rows for the narrow frame. */
const ROWS: Record<Exclude<TLang, "en">, { lines: string[][]; go: string[]; end: string[] }> = {
  fr: {
    lines: [["Le monde fait des affaires", "à {hk}Hong Kong", "et en {cn}Chine."], ["Et maintenant,", "c’est votre tour."], ["Derrière chaque", "belle entreprise,"], ["il y a", "un cabinet sérieux,"], ["qui s’occupe", "des papiers."], ["Votre société à", "{hk}Hong Kong,"], ["ou en {cn}Chine."], ["Tout au même endroit.", "Chez Luminos."], ["Création, documents,", "déclarations annuelles.", "Tout est géré."], ["Et derrière tout ça,"], ["une vraie équipe."]],
    go: ["À vous", "de jouer."], end: ["Votre société à", "{hk}Hong Kong et en {cn}Chine"],
  },
  es: {
    lines: [["El mundo hace negocios", "en {hk}Hong Kong", "y en {cn}China."], ["Y ahora,", "es su turno."], ["Detrás de cada", "gran empresa,"], ["hay", "una firma seria,"], ["que se ocupa", "del papeleo."], ["Su empresa en", "{hk}Hong Kong,"], ["o en {cn}China."], ["Todo en un solo lugar.", "En Luminos."], ["Registro. Documentos.", "Trámites anuales.", "Todo resuelto."], ["Y detrás de todo,"], ["un equipo de verdad."]],
    go: ["El próximo paso", "es suyo."], end: ["Su empresa en", "{hk}Hong Kong y {cn}China"],
  },
  zh: {
    lines: [["全世界，都在", "{hk}香港和 {cn}中国内地", "做生意。"], ["现在，", "轮到您了。"], ["每一家成功的", "企业背后，"], ["都有一家", "可靠的事务所，"], ["为它打理文书。"], ["您的公司可以在", "{hk}香港，"], ["也可以在 {cn}内地。"], ["一站式服务，", "就在徕米诺。"], ["公司注册，文件办理，", "年度申报，全部办妥。"], ["这一切的背后，"], ["是一支真正的团队。"]],
    go: ["下一步，", "由您决定。"], end: ["您在 {hk}香港和", "{cn}中国内地的公司"],
  },
};
/** x = centre of the frame in the 1920 px wide source, at the start and end of the shot (vertical sources have none). */
type Shot = { a: number; b: number; src: string; from?: number; x?: [number, number]; z?: [number, number]; d?: number };
const SHOTS: Shot[] = [
  { a: 0, b: 3.9, src: "t_plane.mp4", from: 0, x: [1180, 1440] },
  { a: 3.9, b: 7.3, src: "t_man.mp4", from: 0.3, x: [850, 900] },
  { a: 7.3, b: 10.1, src: "t_shake.mp4", from: 0, x: [560, 1330] },
  { a: 10.1, b: 13.2, src: "tv_files.mp4", z: [1.0, 1.03] },
  { a: 13.2, b: 15.8, src: "t_hk.mp4", from: 0.3, x: [860, 920] },
  { a: 15.8, b: 18, src: "t_gz.mp4", from: 0.3, x: [500, 580] },
  { a: 18, b: 21.3, src: "tv_office.jpg", z: [1.0, 1.05] },
  { a: 21.3, b: 25.3, src: "docs" },
  { a: 25.3, b: 27, src: "tv_lina.mp4", z: [1.0, 1.03] },
  { a: 27, b: 28.4, src: "tv_ailoun.jpg", z: [1.0, 1.04], d: 0.4 },
  { a: 28.4, b: 30.3, src: "tv_girl.mp4", z: [1.0, 1.03], d: 0.4 },
];

const shots2 = (open: number): Shot[] => [
  ...SHOTS.slice(0, 2),
  { ...SHOTS[2], b: open },
  { a: open, b: 13.2, src: "tv_open.mp4", z: [1.0, 1.03], d: 0.4 },
  ...SHOTS.slice(4, 7),
  { a: 21.3, b: 25.6, src: "docs" },
  { ...SHOTS[8], a: 25.6, b: 27.2 },
  { ...SHOTS[9], a: 27.2, b: 28.5 },
  { ...SHOTS[10], a: 28.5, b: HEY },
];
/** Framing of the car scene: centre of the 9:16 window in the 1920 px wide clip, at the start and end of each shot of SCENE. */
const PAN: [number, number][] = [[1000, 1280], [1080, 1330], [400, 440]];

const Docs: React.FC<{ p: number; o: number; lang: TLang }> = ({ p, o, lang }) => (
  <AbsoluteFill style={{ opacity: o, background: "radial-gradient(ellipse 90% 70% at 50% 45%, #17202F 0%, #070A12 100%)", alignItems: "center", justifyContent: "center", gap: lang === "fr" || lang === "es" ? 310 : 210 }}>
    {([["t_doc_hk.jpg", COPY[lang].hk, HKFlag], ["t_doc_cn.jpg", COPY[lang].cn, Flag]] as const).map(([img, name, Fl]) => (
      <div key={img}>
        <div style={{ width: 820, height: 560, overflow: "hidden", borderRadius: 8, boxShadow: "0 30px 80px rgba(0,0,0,0.55)" }}>
          <Img src={staticFile(`tr/${img}`)} style={{ width: "100%", height: "100%", objectFit: "cover", filter: "brightness(0.86) contrast(1.04)", transform: `scale(${interpolate(p, [0, 1], [1, 1.035])})` }} />
        </div>
        <div style={{ marginTop: 22, display: "flex", justifyContent: "center", alignItems: "center", gap: 14, fontFamily: F, fontSize: 36, letterSpacing: "0.05em", color: "#E9E4DA" }}><Fl h={28} />{name}</div>
      </div>
    ))}
  </AbsoluteFill>
);

const ShotView: React.FC<Shot & { first: boolean; last: boolean; lang: TLang }> = ({ lang, a, b, src, from = 0, x, z = [1, 1.02], d = X, first, last }) => {
  const { t, fps } = useT();
  const end = b + (last ? 0 : X);
  if (t < a || t >= end) return null;
  const p = (t - a) / (end - a), o = (first ? 1 : prog(t, a, a + d, EASE_IO)) * (last ? 1 - prog(t, b - 0.8, b, EASE_IO) : 1);
  if (src === "docs") return <Docs p={p} o={o} lang={lang} />;
  const k = 1920 / 1080, zoom = interpolate(p, [0, 1], z);
  const style: React.CSSProperties = x
    ? { position: "absolute", top: 0, left: 540 - interpolate(EASE_IO(p), [0, 1], x) * k, width: 1920 * k, height: 1920, maxWidth: "none" }
    : { width: "100%", height: "100%", objectFit: "cover" };
  return (
    <AbsoluteFill style={{ overflow: "hidden", opacity: o }}>
      <AbsoluteFill style={{ transform: `scale(${zoom})` }}>
        {src.endsWith(".mp4") ? (
          <Sequence from={Math.round(a * fps)} durationInFrames={Math.ceil((end - a) * fps)} layout="none">
            <OffthreadVideo src={staticFile(`tr/${src}`)} startFrom={Math.round(from * fps)} muted style={style} />
          </Sequence>
        ) : <Img src={staticFile(`tr/${src}`)} style={style} />}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const END_BG_V = "radial-gradient(ellipse 80% 45% at 50% 50%, #101827 0%, #05070D 100%)";
const Row: React.FC<{ children: React.ReactNode }> = ({ children }) => <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 16, whiteSpace: "pre" }}>{children}</div>;

const Line: React.FC<{ a: number; b: number; rows: React.ReactNode[]; y?: number }> = ({ a, b, rows, y = 0 }) => {
  const { t } = useT();
  if (t < a || t >= b) return null;
  const i = prog(t, a, a + 0.7, EASE_IO), o = i * (1 - prog(t, b - 0.45, b, EASE_IO));
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", opacity: o, transform: `translateY(${y}px)`, background: "radial-gradient(ellipse 78% 22% at 50% 50%, rgba(4,6,12,0.66) 0%, rgba(4,6,12,0.38) 50%, rgba(4,6,12,0) 100%)" }}>
      <div style={{ fontFamily: F, fontSize: 66, lineHeight: 1.32, fontWeight: 400, letterSpacing: `${interpolate(t, [a, b], [0.004, 0.016], clamp)}em`, color: "#FBF7F0", filter: `blur(${(1 - i) * 5}px)`, textShadow: "0 1px 22px rgba(0,0,0,0.8), 0 0 4px rgba(0,0,0,0.4)" }}>{rows.map((r, k) => <Row key={k}>{r}</Row>)}</div>
    </AbsoluteFill>
  );
};

/** The car scene, the shade that turns blue and the call to action: same beats as Go in teaser.tsx, line on two rows. */
const GoV: React.FC<{ rows: string[] }> = ({ rows }) => {
  const { t, fps } = useT();
  const b = (t - HEY) / BEAT, f = t * fps, k = 1920 / 1080;
  if (b < 0 || b >= BEATS) return null;
  const edge = 100 - 150 * interpolate(b, [DARK, FULL], [0, 1], clamp), shade = `linear-gradient(90deg, transparent ${edge}%, #000 ${edge + 50}%)`;
  const len = rows.join("").length;
  let at = 0, n0 = 0;
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: "#000" }}>
      {SCENE.map(({ src, n, from = 0, speed = 1 }, i) => {
        const a = at; at += n;
        const f0 = Math.round((HEY + a * BEAT) * fps), f1 = Math.round((HEY + at * BEAT) * fps);
        if (f < f0 - 0.01 || f >= f1 - 0.01) return null;
        const p = i === 2 ? prog(b, a, DARK + 1, EASE_IO) : (f - f0) / (f1 - f0);
        return (
          <Sequence key={i} from={f0} durationInFrames={f1 - f0} layout="none">
            <OffthreadVideo src={staticFile(`tr/${src}`)} startFrom={Math.round(from * fps)} playbackRate={speed} muted style={{ position: "absolute", top: 0, left: 540 - interpolate(p, [0, 1], PAN[i]) * k, width: 1920 * k, height: 1920, maxWidth: "none" }} />
          </Sequence>
        );
      })}
      {b >= DARK ? (
        <AbsoluteFill style={{ background: "#000", maskImage: shade, WebkitMaskImage: shade }}>
          <AbsoluteFill style={{ background: END_BG_V, opacity: prog(b, BLUE, BLUE + 1.5, EASE_IO) }} />
        </AbsoluteFill>
      ) : null}
      {b >= SAY ? (
        <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", opacity: prog(b, SAY, SAY + 1, EASE_IO) }}>
          <div style={{ transform: `scale(${interpolate(b, [SAY, BYE + 0.6], [0.5, 1], { ...clamp, easing: (x) => 1 - (1 - x) ** 2 })})`, fontFamily: F, fontSize: 132, lineHeight: 1.2, fontWeight: 400, color: "#FBF7F0", textShadow: "0 1px 26px rgba(0,0,0,0.7)", whiteSpace: "pre", textAlign: "center" }}>
            {rows.map((r) => (
              <div key={r}>{[...r].map((c, i) => {
                const o = prog(b, BYE + (n0++ / len) * 0.6, BYE + (n0 / len) * 0.6 + 0.5, EASE_IO);
                return <span key={i} style={{ display: "inline-block", opacity: 1 - o, transform: `translateY(${-26 * o}px)`, filter: o > 0 ? `blur(${9 * o}px)` : undefined }}>{c}</span>;
              })}</div>
            ))}
          </div>
        </AbsoluteFill>
      ) : null}
    </AbsoluteFill>
  );
};

export const TeaserV: React.FC<{ v2?: boolean; lang?: TLang }> = ({ v2 = false, lang = "en" }) => {
  const { t } = useT();
  const L = v2 ? HEY + BEATS * BEAT : 30.9, END = v2 ? TR34_S : TR30_S, [open, firm, cut] = COPY[lang].v2!, list = v2 ? shots2(open) : SHOTS;
  const tr = lang === "en" ? null : ROWS[lang];
  const say = (i: number, en: React.ReactNode[]) => tr ? tr.lines[i].map((x, k) => <Rich key={k} s={x} h={40} />) : en;
  const hk = <HKFlag h={40} />, cn = <Flag h={40} />;
  return (
    <AbsoluteFill style={{ background: "#05070D" }}>
      <Audio src={staticFile(v2 ? `tr/${COPY[lang].audio.replace("audio", "v2")}` : "tr/teaser_audio.wav")} />
      {list.map((s, i) => <ShotView key={i} {...s} lang={lang} first={i === 0} last={!v2 && i === list.length - 1} />)}
      <Line a={v2 ? 0.15 : 0.3} b={v2 ? 3.8 : 4.2} rows={say(0, ["The world does business", <>in {hk}Hong Kong</>, <>and {cn}China.</>])} />
      <Line a={v2 ? 4.2 : 4.6} b={7.2} y={330} rows={say(1, ["And now,", "it’s your turn."])} />
      {v2 ? <><Line a={7.6} b={firm - 0.05} y={330} rows={say(2, ["Behind every", "great business,"])} /><Line a={firm} b={cut - 0.05} y={-560} rows={say(3, ["there is", "a serious firm,"])} /></> : <Line a={7.6} b={10.55} y={330} rows={["Behind every great business,", "there is a serious firm,"]} />}
      <Line a={v2 ? cut : 10.6} b={13.2} y={v2 ? -560 : -330} rows={say(4, ["taking care", "of the paperwork."])} />
      <Line a={13.5} b={15.8} rows={say(5, ["Your company in", <>{hk}Hong Kong,</>])} />
      <Line a={15.9} b={18} rows={say(6, [<>or in {cn}China.</>])} />
      <Line a={18.3} b={21.3} rows={say(7, ["All in one place.", "At Luminos."])} />
      <Line a={lang !== "en" ? 21.15 : v2 ? 21.4 : 21.6} b={v2 ? 25.6 : 25.3} rows={say(8, ["Registration. Documents.", "Yearly filings. All handled."])} />
      {v2 ? <><Line a={26.05} b={27.25} y={330} rows={say(9, ["And behind it all,"])} /><Line a={27.4} b={29.5} y={330} rows={say(10, ["a real team."])} /></> : <Line a={25.6} b={30.1} y={330} rows={["And behind it all,", "a real team."]} />}
      {v2 && t > 28.9 && t < HEY ? <AbsoluteFill style={{ background: "#000", opacity: prog(t, 29.0, 29.85, EASE_IO) }} /> : null}
      {v2 ? <GoV rows={tr ? tr.go : ["The next move", "is yours."]} /> : null}
      {t >= L ? (
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", background: END_BG_V, opacity: (v2 ? 1 : prog(t, L, L + 1, EASE_IO)) * (1 - prog(t, END - 0.7, END - 0.05, EASE_IO)) }}>
          <div style={{ opacity: v2 ? prog(t, L, L + 0.7, EASE_IO) : 1, transform: `scale(${interpolate(t, [L, END], [0.98, 1.03])})` }}><LogoLockup h={210} /></div>
          <div style={{ marginTop: 70, fontFamily: F, fontSize: 46, lineHeight: 1.5, fontWeight: 350, letterSpacing: "0.04em", color: "#D9DEE8", opacity: prog(t, L + 1.1, L + 2, EASE_IO) }}>{tr ? tr.end.map((x) => <Row key={x}><Rich s={x} h={32} /></Row>) : <><Row>Your company in</Row><Row><HKFlag h={32} />Hong Kong & <Flag h={32} />China</Row></>}</div>
        </AbsoluteFill>
      ) : null}
    </AbsoluteFill>
  );
};
