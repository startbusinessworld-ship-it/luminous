export const FPS = 30;
export const DURATION_S = 91.2;

// Sentence timings measured on the ElevenLabs voiceover (silence detection).
export const SEG: [number, number, string][] = [
  [0.0, 2.4, "Nassim sells clothes he imports from China."],
  [2.68, 4.94, "He resells them on Insta and on Snap."],
  [5.2, 6.38, "And it's working well."],
  [6.67, 8.99, "The problem is, he doesn't have a company."],
  [9.21, 11.5, "So everything goes through his personal accounts."],
  [11.73, 14.07, "And one day, his bank asks for proof."],
  [14.32, 15.79, "Where are these payments coming from?"],
  [16.0, 18.37, "Why are so many people sending him transfers?"],
  [18.59, 20.06, "And Nassim doesn't have any."],
  [20.35, 26.7, "And the issue is, money moving like that, with no company and no proof, can attract the attention of the tax office."],
  [26.92, 29.06, "And then he can get into real trouble."],
  [29.28, 31.77, "Not to mention, his bank can block his account."],
  [32.04, 33.96, "What he needs is a real structure."],
  [34.25, 36.35, "So Nassim sets up a Hong Kong company."],
  [36.57, 41.1, "A real company in Hong Kong, set up remotely, and we handle all the paperwork."],
  [41.4, 46.16, "He creates a simple Shopify store in his company's name, just to send payment links to his customers."],
  [46.35, 48.7, "And with it, they pay by card or Apple Pay."],
  [48.94, 50.99, "No more transfers to his personal account."],
  [51.25, 52.71, "He has a real structure."],
  [53.0, 54.19, "And his suppliers in China?"],
  [54.44, 58.07, "He pays them with his Hong Kong business account card, linked to his Alipay."],
  [58.33, 59.9, "His sales, his suppliers:"],
  [60.09, 62.04, "everything goes through his Hong Kong company."],
  [62.32, 63.75, "His business is clear."],
  [63.99, 68.64, "And since Nassim doesn't live in Hong Kong, and his company has no office and no staff there,"],
  [68.84, 71.77, "his company can pay 0% tax in Hong Kong."],
  [72.06, 74.06, "That's Hong Kong's territorial tax system."],
  [74.34, 76.7, "His personal tax depends on the country he lives in."],
  [77.0, 79.03, "And the filings to do every year in Hong Kong?"],
  [79.27, 80.15, "We take care of them."],
  [80.53, 82.98, "You too, you do everything on your personal account?"],
  [83.23, 84.78, "Switch to a real structure."],
  [85.0, 87.98, "Set up your Hong Kong company at luminoscorp.com."],
  [88.26, 90.7, "And if you have a question, message us on WhatsApp."],
];

export type Word = { s: number; e: number; w: string };

// Word timings: each sentence's span shared by word length.
export const WORDS: Word[] = SEG.flatMap(([s, e, txt]) => {
  const ws = txt.split(" ");
  const weights = ws.map((w) => w.length + 2);
  const tot = weights.reduce((a, b) => a + b, 0);
  let t = s;
  return ws.map((w, i) => {
    const d = ((e - s) * weights[i]) / tot;
    const r = { s: t, e: t + d, w };
    t += d;
    return r;
  });
});

export type Chunk = { s: number; e: number; words: Word[] };
export const CHUNKS: Chunk[] = (() => {
  const groups: Word[][] = [];
  for (const [s, e] of SEG) {
    const seg = WORDS.filter((w) => w.s >= s - 1e-6 && w.e <= e + 1e-6);
    let cur: Word[] = [];
    for (const w of seg) {
      cur.push(w);
      const chars = cur.reduce((a, x) => a + x.w.length, 0);
      if (cur.length === 3 || /[,.?:]$/.test(w.w) || chars > 15) {
        groups.push(cur);
        cur = [];
      }
    }
    if (cur.length) groups.push(cur);
  }
  return groups.map((g, i) => {
    const end = g[g.length - 1].e;
    const next = i + 1 < groups.length ? groups[i + 1][0].s : end + 0.6;
    return { s: g[0].s, e: Math.min(next, end + 0.4), words: g };
  });
})();

export const KEYWORDS = new Set([
  "china", "insta", "snap", "company", "proof", "bank", "payments", "transfers", "tax", "office", "trouble",
  "block", "structure", "hong", "kong", "remotely", "paperwork", "shopify", "card", "apple", "pay", "alipay",
  "clear", "0%", "territorial", "personal", "luminoscorp.com", "whatsapp", "filings", "account", "customers",
]);

// Headlines (top of screen). hl = words shown in brand red.
export const HEADS: { s: number; e: number; text: string; hl: string[] }[] = [
  { s: 0.0, e: 2.55, text: "Nassim sells clothes he imports from China", hl: ["China"] },
  { s: 2.55, e: 5.1, text: "He resells them on Insta and Snap", hl: ["Insta", "Snap"] },
  { s: 5.1, e: 6.55, text: "And it's working", hl: ["working"] },
  { s: 6.55, e: 11.62, text: "The problem: no company", hl: ["no", "company"] },
  { s: 11.62, e: 20.2, text: "His bank asks for proof", hl: ["proof"] },
  { s: 20.2, e: 26.8, text: "That can attract the tax office", hl: ["tax", "office"] },
  { s: 26.8, e: 29.17, text: "Real trouble ahead", hl: ["trouble"] },
  { s: 29.17, e: 31.95, text: "And his account gets blocked", hl: ["blocked"] },
  { s: 34.15, e: 41.3, text: "So Nassim sets up a Hong Kong company", hl: ["Hong", "Kong", "company"] },
  { s: 41.3, e: 48.82, text: "A Shopify store in his company's name", hl: ["Shopify"] },
  { s: 48.82, e: 52.9, text: "No more personal transfers", hl: ["No", "more"] },
  { s: 52.9, e: 58.2, text: "And his suppliers in China?", hl: ["China?"] },
  { s: 58.2, e: 63.88, text: "Everything goes through his HK company", hl: ["HK", "company"] },
  { s: 63.88, e: 71.9, text: "0% tax in Hong Kong*", hl: ["0%"] },
  { s: 71.9, e: 76.85, text: "Hong Kong's territorial tax system", hl: ["territorial"] },
  { s: 76.85, e: 80.4, text: "His yearly HK filings? That's us", hl: ["That's", "us"] },
  { s: 80.4, e: 83.1, text: "Everything on your personal account, like Nassim?", hl: ["personal", "account,"] },
];

export type Pose = "calm" | "worried" | "happy";
export const POSES: { s: number; pose: Pose }[] = [
  { s: 0, pose: "calm" },
  { s: 5.1, pose: "happy" },
  { s: 6.6, pose: "worried" },
  { s: 32.0, pose: "happy" },
  { s: 34.2, pose: "calm" },
  { s: 48.9, pose: "happy" },
  { s: 53.0, pose: "calm" },
  { s: 62.3, pose: "happy" },
  { s: 63.9, pose: "calm" },
  { s: 79.3, pose: "happy" },
  { s: 80.4, pose: "calm" },
  { s: 83.2, pose: "happy" },
];

// Background grade per act: [time, rgb, opacity, saturation]
export const GRADE: [number, [number, number, number], number, number][] = [
  [0, [255, 170, 90], 0.12, 1],
  [6.4, [255, 170, 90], 0.12, 1],
  [7.0, [140, 150, 175], 0.28, 0.45],
  [20.0, [140, 150, 175], 0.28, 0.45],
  [20.6, [220, 50, 70], 0.3, 0.6],
  [31.8, [220, 50, 70], 0.34, 0.6],
  [32.2, [40, 90, 210], 0.16, 1.05],
  [79.9, [40, 90, 210], 0.16, 1.05],
  [80.5, [255, 170, 90], 0.12, 1],
  [99, [255, 170, 90], 0.12, 1],
];

// Camera keyframes on the background: [time, scale, x, y]
export const CAMERA: [number, number, number, number][] = [
  [0, 1.18, 0, 0],
  [6.5, 1.1, -40, 0],
  [11.6, 1.22, 20, -40],
  [20.2, 1.3, 0, -60],
  [31.9, 1.4, 0, -80],
  [32.4, 1.08, 0, 0],
  [41.3, 1.14, -50, -20],
  [52.9, 1.12, 40, 0],
  [63.9, 1.2, 0, -40],
  [76.9, 1.12, -30, 0],
  [83.1, 1.25, 0, -50],
  [92, 1.3, 0, -60],
];
