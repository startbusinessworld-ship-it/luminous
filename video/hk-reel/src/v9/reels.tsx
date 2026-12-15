import React from "react";
import { hlSpan, ReelSpec, SceneSpec } from "../v6/spec";
import { WORDS9 } from "./words9";

const h = (w: string) => ({ w, hl: true });
const lum = (head: (string | { w: string; hl: boolean })[], items: { text: string; at: string }[]): SceneSpec => ({
  k: "std", from: "Luminos", head, items: [{ k: "list", y: 760, items }],
});
const myth = (n: number, from: string, tag: string, front: string, back: string, flipAt: string): SceneSpec => ({
  k: "std", from, head: ["Myth", h(`#${n}`)], items: [{ k: "flip", at: from, flipAt, y: 720, tag, front, back }],
});
const mistake = (n: string, from: string, text: string): SceneSpec => ({
  k: "std", from, head: ["Mistake", h(`#${n}`)], items: [{ k: "bignum", at: from.replace("#1", ""), y: 760, n, text }],
});

export const SPECS9: Omit<ReelSpec, "words">[] = [
  /* M01 · Myth or fact (quiz cards) */
  {
    id: "m01-myths", tail: 2.4,
    scenes: [
      { k: "std", from: "", eyebrow: "MYTH OR FACT?", head: ["4", "myths", "about", h("Hong"), h("Kong"), h("companies.")], items: [
        { k: "big", at: "Four-1", y: 980, icon: "alert", size: 230 },
      ] },
      myth(1, "Myth", "RESIDENCE", "You have to live in Hong Kong.", "Run it from anywhere.", "False,"),
      myth(2, "Myth", "DIRECTOR", "You need a local director.", "You can be the sole director.", "False,"),
      myth(3, "Myth", "TAX", "0% tax is automatic.", "It depends on where your profits are made.", "False,"),
      myth(4, "Myth", "PAPERWORK", "It's complicated.", "Not with Luminos.", "Not"),
      { k: "std", from: "We", head: ["We", "handle", h("it.")], items: [{ k: "list", y: 760, items: [
        { text: "Set up remotely", at: "remotely" },
        { text: "Every yearly filing", at: "filing." },
      ] }] },
      { k: "cta", from: "Link", url: "Link", wa: "bio.", line: <>Myths busted.<br />{hlSpan("Company built.")}</> },
    ],
  },
  /* M02 · Taxes HK doesn't have (struck-through list) */
  {
    id: "m02-no-tax",
    scenes: [
      { k: "std", from: "", eyebrow: "HONG KONG TAX", head: ["Taxes", "HK", h("doesn't"), h("have.")], items: [
        { k: "strikes", y: 740, items: [
          { text: "VAT", at: "Here-1", strikeAt: "VAT." },
          { text: "Sales tax", at: "sales-0.2", strikeAt: "tax." },
          { text: "Capital gains tax", at: "capital-0.2", strikeAt: "tax.#1" },
          { text: "Dividend withholding tax", at: "withholding-0.2", strikeAt: "dividends." },
        ] },
      ] },
      { k: "std", from: "What's", head: ["What's", h("left?")], items: [
        { k: "rows", at: "What's", y: 720, title: "HONG KONG", flag: "hk", rows: [
          { l: "Profits tax", r: "Simple", at: "simple" },
          { l: "Profits made outside HK", r: "May be exempt*", rc: "green", at: "outside" },
        ] },
        { k: "pill", at: "conditions", y: 1100, text: "*If the conditions are met", icon: "check" },
      ] },
      { k: "std", from: "That's", head: ["Founders", "from", h("everywhere.")], items: [
        { k: "nodes", y: 760, nodes: [
          { label: "France", sub: "FOUNDER", icon: "fr", at: "founders" },
          { label: "Morocco", sub: "FOUNDER", icon: "ma", at: "all" },
          { label: "Canada", sub: "FOUNDER", icon: "ca", at: "world" },
        ], hub: { at: "choose", label: "Hong Kong", sub: "THEY CHOOSE" }, hubY: 1180 },
      ] },
      lum(["Set", "up", h("remotely.")], [
        { text: "Your Hong Kong company", at: "company" },
        { text: "Compliant every year", at: "compliant" },
      ]),
      { k: "cta", from: "Message", url: "Message", wa: "WhatsApp.", line: <>Fewer taxes.<br />{hlSpan("Full compliance.")}</> },
    ],
  },
  /* M03 · 2027 countdown */
  {
    id: "m03-2027",
    scenes: [
      { k: "std", from: "", eyebrow: "NEW YEAR RESOLUTION", head: ["Your", h("2027"), "resolution?"], items: [
        { k: "year", at: "Your-1", flipAt: "resolution?", y: 760, from: "2026", to: "2027" },
      ] },
      { k: "std", from: "Stop", head: ["Stop", "selling", "as", "an", h("individual.")], items: [
        { k: "strikes", y: 780, items: [
          { text: "Personal account", at: "Stop", strikeAt: "Get" },
          { text: "Selling as “me”", at: "individual.", strikeAt: "Get+0.2" },
        ] },
        { k: "pill", at: "real", y: 1120, text: "Get a real company", red: true, icon: "check", boom: true },
      ] },
      { k: "std", from: "Imagine", head: ["Start", h("January"), "with:"], items: [
        { k: "list", y: 760, items: [
          { text: "A Hong Kong company", at: "Hong" },
          { text: "A business account", at: "business" },
          { text: "Clients who trust your invoices", at: "trust" },
        ] },
      ] },
      { k: "std", from: "You", head: ["No", "travel.", "No", h("office.")], items: [
        { k: "tiles", y: 760, tiles: [
          { big: "0", label: "trips to Hong Kong", at: "travel." },
          { big: "0", label: "office to rent", at: "office." },
        ] },
      ] },
      { k: "std", from: "Luminos", head: ["Luminos", "handles", h("everything.")], items: [
        { k: "steps", y: 740, steps: [
          { text: "Registration", at: "registration" },
          { text: "Yearly filings", at: "filings." },
          { text: "You: business owner", at: "owner." },
        ] },
      ] },
      { k: "cta", from: "Message", url: "Message", wa: "WhatsApp.", line: <>Start 2027<br />{hlSpan("as a business owner.")}</> },
    ],
  },
  /* M04 · Trading (route map) */
  {
    id: "m04-trading", tail: 2.4,
    scenes: [
      { k: "std", from: "", eyebrow: "TRADERS", head: ["Buy", "here.", h("Sell"), h("there.")], items: [
        { k: "route", at: "You-1", y: 760, a: { label: "Buy · China", flag: "cn" }, b: [{ label: "Sell · Europe", flag: "eu" }] },
      ] },
      { k: "std", from: "You're", danger: true, head: ["Money", "via", "your", h("personal"), h("account?")], items: [
        { k: "notif", at: "personal", y: 780, icon: "alert", label: "BANK · COMPLIANCE", text: "Why is trade money on a personal account?" },
        { k: "pill", at: "Bad", y: 1060, text: "Bad idea.", red: true, icon: "cross", boom: true },
      ] },
      { k: "std", from: "A#1", head: ["A", "HK", h("trading"), h("company.")], items: [
        { k: "route", at: "A", y: 700, a: { label: "Supplier", flag: "cn" }, b: [{ label: "Client · EU", flag: "eu" }, { label: "Client · US", flag: "us" }], hubAt: "middle:" },
      ] },
      { k: "std", from: "one", head: [h("One"), "clean", "structure."], items: [
        { k: "chips", at: "one", y: 760, title: "INVOICES IN SEVERAL CURRENCIES", chips: [
          { code: "USD", sym: "$", flag: "us", at: "invoices" },
          { code: "EUR", sym: "€", flag: "eu", at: "several" },
          { code: "CNY", sym: "¥", flag: "cn", at: "currencies," },
        ] },
        { k: "pill", at: "deal.", y: 1060, text: "One structure, every deal", icon: "check" },
      ] },
      { k: "statement", from: "It's", eyebrow: "BUILT FOR TRADE", lead: ["What", "Hong", "Kong", "was"], big: [h("built"), h("for.")], bigAt: "built" },
      lum(["Luminos", "sets", "it", h("up.")], [
        { text: "Your HK trading company", at: "Luminos+0.3" },
        { text: "Set up remotely", at: "remotely." },
      ]),
      { k: "cta", from: "Link", url: "Link", wa: "bio.", line: <>Trade like<br />{hlSpan("a real company.")}</> },
    ],
  },
  /* M05 · China to Africa (flight paths) */
  {
    id: "m05-africa",
    scenes: [
      { k: "std", from: "", eyebrow: "CHINA → AFRICA", head: ["Importing", "from", h("China?")], items: [
        { k: "route", at: "You-1", y: 760, a: { label: "China", flag: "cn" }, b: [{ label: "Morocco", flag: "ma" }, { label: "Senegal", flag: "sn" }, { label: "Côte d'Ivoire", flag: "ci" }] },
      ] },
      { k: "std", from: "Your", danger: true, head: ["Personal", h("transfer?")], items: [
        { k: "notif", at: "suppliers", y: 760, icon: "factory", label: "SUPPLIER · CHINA", text: "Please pay from a company account.", labelColor: "#59667B" },
        { k: "pill", at: "personal", y: 1020, text: "Not a personal transfer", icon: "cross" },
      ] },
      { k: "std", from: "With", head: ["Pay", "like", "a", h("business.")], items: [
        { k: "rows", at: "With", y: 720, title: "PAYMENT · YOUR CO. LIMITED", flag: "hk", rows: [
          { l: "From", r: "Your HK company", at: "pay" },
          { l: "Currency", r: "CNY ¥", at: "currency," },
          { l: "Status", r: "Paid ✓", rc: "green", at: "serious" },
        ] },
      ] },
      { k: "std", from: "Hong", head: [h("Next"), h("door"), "to", "China."], items: [
        { k: "nodes", y: 800, nodes: [
          { label: "Hong Kong", sub: "YOUR COMPANY", icon: "hk", at: "Hong" },
          { label: "Mainland", sub: "YOUR SUPPLIERS", icon: "cn", at: "mainland" },
        ] },
      ] },
      { k: "std", from: "Luminos", head: ["Opened", h("remotely,"), "from:"], items: [
        { k: "nodes", y: 780, nodes: [
          { label: "Casablanca", sub: "MOROCCO", icon: "ma", at: "Casablanca," },
          { label: "Dakar", sub: "SENEGAL", icon: "sn", at: "Dakar" },
          { label: "Abidjan", sub: "CÔTE D'IVOIRE", icon: "ci", at: "Abidjan." },
        ] },
      ] },
      { k: "cta", from: "Message", url: "Message", wa: "WhatsApp.", line: <>Import like<br />{hlSpan("a serious business.")}</> },
    ],
  },
  /* M06 · 5 mistakes (countdown) */
  {
    id: "m06-mistakes", tail: 2.4,
    scenes: [
      { k: "std", from: "", eyebrow: "COMPANY ABROAD", head: [h("5"), "mistakes", "to", "avoid."], items: [
        { k: "big", at: "Five-1", y: 980, icon: "alert", size: 230 },
      ] },
      mistake("5", "Five#1", "Personal account for business"),
      mistake("4", "Four:", "A country banks don't trust"),
      mistake("3", "Three:", "Thinking 0% tax is automatic"),
      mistake("2", "Two:", "Forgetting the yearly filings"),
      mistake("1", "One:", "Doing it alone"),
      lum(["Done", h("the"), h("right"), h("way.")], [
        { text: "Your Hong Kong company", at: "Hong" },
        { text: "Every filing, every year", at: "filing," },
      ]),
      { k: "cta", from: "Link", url: "Link", wa: "bio.", line: <>Skip the mistakes.<br />{hlSpan("Start right.")}</> },
    ],
  },
  /* M07 · Text from a friend (full chat) */
  {
    id: "m07-chat", tail: 2.6,
    scenes: [
      { k: "std", from: "", eyebrow: "WHATSAPP · A FRIEND", headSize: 76, head: ["Wait…", "you", "have", "a", h("company?")], items: [
        { k: "chat", y: 640, msgs: [
          { text: "Wait… you have a company in Hong Kong??", at: "Wait,-1" },
          { me: true, text: "Yes.", at: "Yes." },
          { text: "Without ever going there?", at: "Without" },
          { me: true, text: "Yep, all done remotely.", at: "Yep," },
          { text: "And the bank? The paperwork?", at: "bank," },
          { me: true, text: "Luminos handled it.", at: "Luminos" },
          { text: "And every year?", at: "every" },
          { me: true, text: "They do the filings for me.", at: "They" },
          { text: "Okay… send me the link", at: "Okay," },
        ] },
      ] },
      { k: "cta", from: "luminoscorp.com.", url: "luminoscorp.com.", wa: "luminoscorp.com.+0.7", line: <>Your turn.<br />{hlSpan("All done remotely.")}</> },
    ],
  },
  /* M08 · You're 20 (stat tiles) */
  {
    id: "m08-twenty", tail: 2.4,
    scenes: [
      { k: "std", from: "", eyebrow: "18+ · YOUNG FOUNDERS", head: ["You're", h("20."), "Own", "a", h("company.")], items: [
        { k: "pill", at: "later?", y: 900, text: "“A company is for later”", icon: "cross" },
      ] },
      { k: "std", from: "In", head: ["In", h("Hong"), h("Kong:")], items: [
        { k: "tiles", y: 720, tiles: [
          { big: "0", label: "minimum capital", at: "minimum" },
          { big: "0", label: "office needed", at: "office" },
          { big: "0", label: "travel", at: "travel." },
        ] },
      ] },
      { k: "std", from: "You", head: ["Just", h("you.")], items: [
        { k: "rows", at: "You", y: 720, title: "YOUR CO. LIMITED", flag: "hk", rows: [
          { l: "Shareholder", r: "You · 100%", at: "shareholder" },
          { l: "Director", r: "You", at: "director." },
        ] },
      ] },
      { k: "std", from: "Your", head: ["Side", "project", "→", h("real"), h("business.")], items: [
        { k: "cert", at: "becomes", y: 720, title: "CERTIFICATE OF INCORPORATION", big: "YOUR PROJECT\nLIMITED", sub: "Hong Kong · Companies Registry", seal: "invoices." },
      ] },
      { k: "std", from: "Luminos", head: ["Luminos", "sets", "it", "all", h("up.")], items: [
        { k: "steps", y: 740, steps: [
          { text: "Set up remotely", at: "remotely." },
          { text: "You start now", at: "Start" },
        ] },
      ] },
      { k: "cta", from: "Link", url: "Link", wa: "bio.", line: <>Start now.<br />{hlSpan("Not later.")}</> },
    ],
  },
  /* M09 · Without vs With (split screen) */
  {
    id: "m09-split",
    scenes: [
      { k: "std", from: "", eyebrow: "SAME WORK", head: ["Without", "vs", h("with.")], items: [
        { k: "split", y: 690, at: "Without-1", left: { title: "WITHOUT", rows: [
          { text: "Clients doubt you", at: "doubt" },
          { text: "Payments on your personal account", at: "payments" },
          { text: "Platforms ask questions", at: "platforms" },
        ] }, right: { title: "WITH A HK CO.", at: "With", rows: [
          { text: "Professional invoices", at: "professional" },
          { text: "A business account", at: "business" },
          { text: "Clients who trust you", at: "trust" },
        ] } },
      ] },
      { k: "statement", from: "Same", eyebrow: "SAME WORK", lead: ["Same", "work."], big: [h("Different"), h("image.")], bigAt: "Different" },
      lum(["Luminos", "sets", "it", h("up.")], [
        { text: "Set up remotely", at: "remotely" },
        { text: "Yearly filings handled", at: "filings." },
      ]),
      { k: "cta", from: "Message", url: "Message", wa: "WhatsApp.", line: <>Same work.<br />{hlSpan("Better image.")}</> },
    ],
  },
  /* M10 · Yes/no self-test */
  {
    id: "m10-test", tail: 2.4,
    scenes: [
      { k: "std", from: "", eyebrow: "QUICK TEST", head: ["3", "yeses?", h("You"), h("need"), h("this.")], items: [
        { k: "quiz", y: 700, scoreAt: "yeses?", items: [
          { text: "Clients abroad", at: "One:" },
          { text: "Paid in several currencies", at: "Two:" },
          { text: "Buying from Asia", at: "Three#1" },
          { text: "Run it from anywhere", at: "Four:" },
        ] },
      ] },
      lum(["Luminos", "handles", h("the"), h("rest.")], [
        { text: "Your Hong Kong company", at: "Hong" },
        { text: "Set up remotely", at: "remotely" },
        { text: "The rest, handled", at: "rest." },
      ]),
      { k: "cta", from: "Link", url: "Link", wa: "bio.", line: <>3 yeses?<br />{hlSpan("Let's set it up.")}</> },
    ],
  },
];

export const REELS9: ReelSpec[] = SPECS9.map((s) => ({ ...s, freeze: null, words: WORDS9[s.id] ?? [] }));
