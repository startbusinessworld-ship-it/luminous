import React from "react";
import { hlSpan, ReelSpec } from "../v6/spec";
import { WORDS8 } from "./words8";

const h = (w: string, node?: React.ReactNode) => ({ w, hl: true, node });
const ok = "✓";
const luminos = (extra?: { text: string; at: string }) => ({
  k: "std" as const, from: "Luminos", head: [h("Luminos"), "sets", "it", "up,", h("remotely.")], items: [
    { k: "list" as const, y: 760, items: [
      { text: "Your Hong Kong company", at: "Luminos+0.4" },
      extra ?? { text: "Yearly filings handled", at: "filings." },
    ] },
  ],
});

export const SPECS8: Omit<ReelSpec, "words">[] = [
  /* N01 · Limited liability */
  {
    id: "n01-liability",
    scenes: [
      { k: "std", from: "", eyebrow: "LIMITED LIABILITY", headSize: 92, head: ["Business", "debts.", "Your", h("savings?")], items: [
        { k: "notif", at: "owes", y: 800, icon: "alert", label: "SUPPLIER · OVERDUE", text: "Unpaid invoice. Who pays?", labelColor: "#59667B" },
        { k: "pill", at: "savings", y: 1080, text: "Your savings on the line?", icon: "cross" },
      ] },
      { k: "std", from: "When", danger: true, head: ["Your", "name", "=", h("your"), h("business.")], items: [
        { k: "nodes", y: 800, nodes: [
          { label: "You", sub: "PERSONAL", icon: "home", at: "trade" },
          { label: "Business", sub: "SAME PERSON", icon: "shop", at: "name," },
        ] },
        { k: "pill", at: "wall", y: 1230, text: "No wall between the two", icon: "cross" },
      ] },
      { k: "std", from: "A", head: ["A", h("limited"), h("company.")], items: [
        { k: "cert", at: "limited", y: 740, title: "CERTIFICATE OF INCORPORATION", big: "YOUR BRAND\nLIMITED", sub: "Hong Kong · Companies Registry" },
      ] },
      { k: "std", from: "It's", head: ["A", h("separate"), h("legal"), h("person.")], items: [
        { k: "list", y: 760, items: [
          { text: "It signs the contracts", at: "signs" },
          { text: "It holds the account", at: "holds" },
          { text: "It carries the debts", at: "carries" },
        ] },
      ] },
      { k: "statement", from: "Your", eyebrow: "LIMITED LIABILITY", lead: ["Your", "liability:"], big: [h("limited.")], bigAt: "limited", sub: "To what you put into the company.", subAt: "put" },
      luminos(),
      { k: "cta", from: "luminoscorp.com,", line: <>Build behind<br />{hlSpan("a real company.")}</> },
    ],
  },
  /* N02 · Co-founders */
  {
    id: "n02-cofounders",
    scenes: [
      { k: "std", from: "", eyebrow: "CO-FOUNDERS", head: ["Two", "founders.", h("One"), h("company.")], items: [
        { k: "nodes", y: 820, nodes: [
          { label: "You", sub: "FRANCE", icon: "fr", at: "France," },
          { label: "Partner", sub: "CANADA", icon: "ca", at: "Canada." },
        ] },
        { k: "pill", at: "open", y: 1230, text: "Where do you open it?" },
      ] },
      { k: "std", from: "In#2", head: ["In", h("Hong"), h("Kong."), "Both", "shareholders."], items: [
        { k: "nodes", y: 740, nodes: [
          { label: "You", sub: "FRANCE", icon: "fr", at: "In" },
          { label: "Partner", sub: "CANADA", icon: "ca", at: "In+0.1" },
        ], hub: { at: "shareholders,", label: "YOUR CO. LTD", sub: "HONG KONG COMPANY" }, hubY: 1210 },
      ] },
      { k: "std", from: "One", headSize: 104, head: [h("100%"), "foreign", "ownership."], items: [
        { k: "pill", at: "foreign", y: 800, text: "Any nationality", icon: "check" },
        { k: "pill", at: "local", y: 960, text: "No local partner needed", red: true, icon: "check", boom: true },
      ] },
      { k: "std", from: "Split", head: ["Split", "the", "shares", "your", h("way.")], items: [
        { k: "rows", at: "Split", y: 700, title: "SHAREHOLDERS · YOUR CO. LIMITED", flag: "hk", rows: [
          { l: "You · France", r: "60%", at: "shares" },
          { l: "Partner · Canada", r: "40%", at: "agreed." },
        ] },
        { k: "pill", at: "director.", y: 1100, text: "One or both: director", icon: "check" },
      ] },
      { k: "std", from: "And", head: ["Both", "sign", h("remotely.")], items: [
        { k: "nodes", y: 800, nodes: [
          { label: "Signed", sub: "PARIS", icon: "sign", at: "sign" },
          { label: "Signed", sub: "TORONTO", icon: "sign", at: "remotely." },
        ] },
      ] },
      { k: "std", from: "Luminos", head: [h("Luminos"), "handles", "the", h("rest.")], items: [
        { k: "list", y: 720, items: [
          { text: "Documents prepared", at: "documents," },
          { text: "Company secretary provided", at: "secretary," },
          { text: "Yearly filings handled", at: "filings." },
        ] },
      ] },
      { k: "cta", from: "luminoscorp.com,", line: <>Start together,<br />{hlSpan("from anywhere.")}</> },
    ],
  },
  /* N03 · Content creators */
  {
    id: "n03-creators",
    scenes: [
      { k: "std", from: "", eyebrow: "CONTENT CREATORS", head: ["Brands", "want", "to", h("pay"), h("you.")], items: [
        { k: "notif", at: "brand", y: 760, icon: "chat", label: "BRAND · PARTNERSHIP", text: "Loved your video! Let's sponsor the next one.", labelColor: "#59667B" },
        { k: "notif", at: "contract,", y: 990, icon: "doc", label: "CONTRACT · DETAILS NEEDED", text: "Company name: ________", from: "bottom" },
      ] },
      { k: "std", from: "You", danger: true, head: ["No", "company?", h("Awkward.")], items: [
        { k: "big", at: "don't", y: 980, icon: "alert", size: 220 },
      ] },
      { k: "std", from: "With", head: ["Sign", "as", "a", h("business.")], items: [
        { k: "rows", at: "sign", y: 700, title: "INVOICE · YOUR STUDIO LIMITED", flag: "hk", rows: [
          { l: "Brand deal · sponsored video", r: "$ · €", at: "deals" },
          { l: "Paid into", r: "Business account", rc: "green", at: "paid" },
        ] },
        { k: "pill", at: "account.", y: 1080, text: "Signed as a company", red: true, icon: "check" },
      ] },
      { k: "std", from: "Your", head: ["All", "in", h("one"), h("place.")], items: [
        { k: "nodes", y: 760, nodes: [
          { label: "Channels", sub: "YOUTUBE · IG", icon: "phone", at: "channels," },
          { label: "Sponsors", sub: "BRAND DEALS", icon: "chat", at: "sponsors" },
          { label: "Affiliates", sub: "COMMISSIONS", icon: "link", at: "affiliate" },
        ], hub: { at: "one", label: "YOUR STUDIO LTD", sub: "HONG KONG COMPANY" }, hubY: 1210 },
      ] },
      { k: "zero", from: "if", title: ["If", "the", "work", "is", h("offshore")], zeroAt: "zero", noteAt: "conditions" },
      { k: "std", from: "Luminos", head: [h("Luminos"), "sets", "it", "up,", h("remotely.")], items: [
        { k: "list", y: 760, items: [{ text: "Your Hong Kong company", at: "Luminos+0.4" }, { text: "Set up 100% remotely", at: "remotely." }] },
      ] },
      { k: "cta", from: "luminoscorp.com,", line: <>Get paid like<br />{hlSpan("a business.")}</> },
    ],
  },
  /* N04 · SaaS and apps */
  {
    id: "n04-saas",
    scenes: [
      { k: "std", from: "", eyebrow: "SAAS & APPS", head: ["Users", "in", h("40"), h("countries.")], items: [
        { k: "nodes", y: 760, nodes: [
          { label: "USA", sub: "USERS", icon: "us", at: "users" },
          { label: "Europe", sub: "USERS", icon: "eu", at: "forty" },
          { label: "Japan", sub: "USERS", icon: "jp", at: "countries." },
        ] },
        { k: "notif", at: "Subscriptions", y: 1080, icon: "card", label: "SUBSCRIPTION · RENEWED", text: "Pro plan · monthly", labelColor: "#635BFF", from: "bottom" },
      ] },
      { k: "std", from: "You", headSize: 92, head: ["As", h("global"), "as", "your", h("product.")], items: [
        { k: "big", at: "global", y: 1000, icon: "globe", size: 240 },
      ] },
      { k: "std", from: "A#1", head: ["One", h("Hong"), h("Kong"), "company."], items: [
        { k: "list", y: 740, items: [
          { text: "Card payments with Stripe", at: "Stripe," },
          { text: "App store payouts", at: "payouts," },
          { text: "Pay tools & developers abroad", at: "abroad." },
        ] },
      ] },
      { k: "std", from: "Customers", head: ["Customers", h("everywhere.")], items: [
        { k: "chips", at: "account,", y: 720, title: "ONE BUSINESS ACCOUNT", chips: [
          { code: "USD", sym: "$", flag: "us", at: "several" },
          { code: "EUR", sym: "€", flag: "eu", at: "several+0.2" },
          { code: "GBP", sym: "£", flag: "uk", at: "currencies." },
        ] },
      ] },
      { k: "zero", from: "And", title: ["If", "the", "work", "is", h("offshore")], zeroAt: "offshore,", noteAt: "conditions" },
      luminos(),
      { k: "cta", from: "luminoscorp.com,", line: <>A company as global<br />as {hlSpan("your product.")}</> },
    ],
  },
  /* N05 · Sourcing agents */
  {
    id: "n05-sourcing",
    scenes: [
      { k: "std", from: "", eyebrow: "SOURCING AGENTS", head: ["You", "find", "the", h("factories.")], items: [
        { k: "nodes", y: 800, nodes: [
          { label: "Factory", sub: "CHINA", icon: "cn", at: "China." },
          { label: "Client", sub: "ABROAD", icon: "user", at: "clients" },
        ] },
        { k: "pill", at: "supplier.", y: 1230, text: "The right supplier", icon: "check" },
      ] },
      { k: "std", from: "But", danger: true, head: ["Your", h("commission?")], items: [
        { k: "notif", at: "commission", y: 760, icon: "alert", label: "COMMISSION · RECEIVED", text: "Landed in a personal account", labelColor: "#59667B" },
      ] },
      { k: "std", from: "With", head: ["Invoice", "as", "a", h("business.")], items: [
        { k: "rows", at: "invoice", y: 700, title: "INVOICE · YOUR SOURCING LIMITED", flag: "hk", rows: [
          { l: "Sourcing service", r: "Commission", at: "service" },
          { l: "Client pays your company", r: "$ · €", rc: "green", at: "pay" },
        ] },
      ] },
      { k: "std", from: "And", head: [h("Hong"), h("Kong"), "⇄", "Shenzhen"], items: [
        { k: "nodes", y: 800, nodes: [
          { label: "Hong Kong", sub: "YOUR COMPANY", icon: "hk", at: "Hong" },
          { label: "Shenzhen", sub: "YOUR FACTORIES", icon: "cn", at: "Shenzhen," },
        ] },
        { k: "pill", at: "next", y: 1230, text: "Right next door", red: true, icon: "check" },
      ] },
      luminos(),
      { k: "cta", from: "luminoscorp.com,", line: <>Turn your network<br />into {hlSpan("a business.")}</> },
    ],
  },
  /* N06 · Selling to Asia */
  {
    id: "n06-asia",
    scenes: [
      { k: "std", from: "", eyebrow: "SELL TO ASIA", head: ["Your", "next", "clients:", h("Asia.")], items: [
        { k: "pill", at: "Singapore,", y: 800, x: 300, text: "Singapore", icon: "sg" },
        { k: "pill", at: "Japan,", y: 800, x: 780, text: "Japan", icon: "jp" },
        { k: "pill", at: "Korea,", y: 960, x: 300, text: "Korea", icon: "kr" },
        { k: "pill", at: "China.", y: 960, x: 780, text: "China", icon: "cn" },
      ] },
      { k: "std", from: "They", head: ["A", "partner", "they", h("trust.")], items: [
        { k: "big", at: "trust,", y: 980, icon: "hk", size: 240 },
        { k: "pill", at: "close", y: 1230, text: "Close to them", red: true, icon: "check" },
      ] },
      { k: "std", from: "A#1", head: ["Your", h("Asian"), h("base.")], items: [
        { k: "list", y: 740, items: [
          { text: "An Asian address", at: "address," },
          { text: "A business account", at: "account," },
          { text: "A name clients recognise", at: "name" },
        ] },
      ] },
      { k: "std", from: "Hong#1", head: ["Why", h("Hong"), h("Kong?")], items: [
        { k: "list", y: 740, items: [
          { text: "International business hub", at: "hub," },
          { text: "English is official", at: "English" },
          { text: "Common law contracts", at: "common" },
        ] },
      ] },
      luminos(),
      { k: "cta", from: "luminoscorp.com,", line: <>Your door<br />to {hlSpan("Asia.")}</> },
    ],
  },
  /* N07 · Agencies with a remote team */
  {
    id: "n07-agency",
    scenes: [
      { k: "std", from: "", eyebrow: "AGENCY OWNERS", head: ["Your", "team,", h("everywhere.")], items: [
        { k: "nodes", y: 800, nodes: [
          { label: "Designer", sub: "PORTUGAL", icon: "pt", at: "Portugal." },
          { label: "Developer", sub: "VIETNAM", icon: "vn", at: "Vietnam." },
          { label: "Writer", sub: "MOROCCO", icon: "ma", at: "Morocco." },
        ] },
      ] },
      { k: "std", from: "Every", danger: true, head: ["Paid", "from", h("your"), h("pocket?")], items: [
        { k: "rows", at: "Every", y: 700, title: "PERSONAL ACCOUNT · OUTGOING", rows: [
          { l: "Transfer · Lisbon", r: "€", rc: "red", at: "pay" },
          { l: "Transfer · Hanoi", r: "$", rc: "red", at: "personal" },
          { l: "Transfer · Casablanca", r: "MAD", rc: "red", at: "account." },
        ] },
      ] },
      { k: "std", from: "With", head: ["Pay", "in", h("their"), h("currency.")], items: [
        { k: "chips", at: "contractors", y: 720, title: "MULTI-CURRENCY ACCOUNT · YOUR AGENCY LTD", chips: [
          { code: "EUR", sym: "€", flag: "pt", at: "their" },
          { code: "USD", sym: "$", flag: "vn", at: "currency," },
          { code: "MAD", sym: "DH", flag: "ma", at: "multi-currency" },
        ] },
      ] },
      { k: "std", from: "Clients", head: ["Clients", "in.", h("Team"), h("paid.")], items: [
        { k: "nodes", y: 740, nodes: [
          { label: "Clients", sub: "PAY THE COMPANY", icon: "user", at: "Clients" },
          { label: "Team", sub: "PAID BY THE COMPANY", icon: "globe", at: "team." },
        ], hub: { at: "pays", label: "YOUR AGENCY LTD", sub: "HONG KONG COMPANY" }, hubY: 1210 },
      ] },
      { k: "statement", from: "Clean", eyebrow: "YOUR AGENCY", lead: ["Clean", "books,"], big: ["clear", h("invoices.")], bigAt: "clear" },
      luminos(),
      { k: "cta", from: "luminoscorp.com,", line: <>Run your agency<br />{hlSpan("like an agency.")}</> },
    ],
  },
  /* N08 · Chinese name */
  {
    id: "n08-chinese-name",
    scenes: [
      { k: "std", from: "", eyebrow: "CHINESE NAME", head: ["Your", "brand,", "in", h("Chinese.")], items: [
        { k: "big", at: "Chinese-speaking", y: 960, icon: "cn", size: 230 },
        { k: "pill", at: "customers.", y: 1230, text: "Chinese-speaking customers", icon: "check" },
      ] },
      { k: "std", from: "In", head: ["English,", h("Chinese,"), "or", h("both.")], items: [
        { k: "cert", at: "registered", y: 720, title: "CERTIFICATE OF INCORPORATION", big: "YOUR BRAND\n你的品牌有限公司", sub: "Hong Kong · Companies Registry" },
      ] },
      { k: "std", from: "That's", head: [h("Luminos"), "=", h("徕米诺")], items: [
        { k: "pill", at: "Chinese", y: 900, text: "Our own Chinese name", red: true, icon: "cn", boom: true },
      ] },
      { k: "std", from: "A", head: ["Builds", "trust", h("instantly.")], items: [
        { k: "list", y: 740, items: [
          { text: "On your certificate", at: "certificate," },
          { text: "On your invoices", at: "invoices" },
          { text: "On your packaging", at: "packaging" },
        ] },
      ] },
      { k: "std", from: "Pick", head: ["Pick.", "Check.", h("File.")], items: [
        { k: "steps", y: 720, steps: [
          { text: "You pick your names", at: "Pick" },
          { text: "We check availability", at: "check" },
          { text: "We file", at: "file." },
        ] },
      ] },
      luminos(),
      { k: "cta", from: "luminoscorp.com,", line: <>Speak your<br />{hlSpan("customers' language.")}</> },
    ],
  },
  /* N09 · Is it legit? */
  {
    id: "n09-legit",
    scenes: [
      { k: "std", from: "", eyebrow: "MYTH BUSTER", head: ["“Sounds", h("shady.”")], items: [
        { k: "notif", at: "Hong", y: 780, icon: "chat", label: "COMMENT", text: "A Hong Kong company? Sounds shady…", labelColor: "#59667B" },
        { k: "pill", at: "check.", y: 1040, text: "Let's check", red: true, icon: "check" },
      ] },
      { k: "std", from: "Your", head: ["The", h("checklist.")], items: [
        { k: "list", y: 660, items: [
          { text: "Public Companies Registry", at: "public" },
          { text: "Registered office", at: "office," },
          { text: "Company secretary", at: "secretary," },
          { text: "Business registration", at: "registration." },
          { text: "Accounts audited yearly", at: "audited" },
        ] },
      ] },
      { k: "std", from: "Hong", head: [h("Top"), "financial", "centre."], items: [
        { k: "big", at: "financial", y: 980, icon: "hk", size: 240 },
        { k: "pill", at: "common", y: 1230, text: "Common law", icon: "check" },
      ] },
      { k: "statement", from: "That's", eyebrow: "MYTH BUSTED", lead: ["Not", "a", "shell."], big: ["A", h("real"), h("company.")], bigAt: "real" },
      { k: "std", from: "Luminos", head: [h("Luminos"), "keeps", "it", h("compliant.")], items: [
        { k: "list", y: 760, items: [{ text: "Set up properly", at: "properly," }, { text: "Compliant every year", at: "compliant" }] },
      ] },
      { k: "cta", from: "luminoscorp.com,", line: <>A real company,<br />{hlSpan("kept compliant.")}</> },
    ],
  },
  /* N10 · Side hustle */
  {
    id: "n10-side-hustle",
    scenes: [
      { k: "std", from: "", eyebrow: "SIDE HUSTLE", headSize: 92, head: ["Your", "side", "hustle", h("makes"), h("money.")], items: [
        { k: "notif", at: "clients", y: 800, icon: "card", label: "PAYMENT RECEIVED", text: "Client · monthly retainer", labelColor: "#1E8E5A" },
        { k: "notif", at: "month.", y: 1020, icon: "card", label: "PAYMENT RECEIVED", text: "New client · first order", labelColor: "#1E8E5A", from: "bottom" },
      ] },
      { k: "std", from: "Keeping", danger: true, head: ["Personal", "account?", h("Messy.")], items: [
        { k: "rows", at: "Keeping", y: 700, title: "PERSONAL ACCOUNT", rows: [
          { l: "Salary", r: "Job", at: "personal" },
          { l: "Client payment", r: "Side hustle", rc: "red", at: "account" },
          { l: "Groceries", r: "Personal", at: "messy" },
        ] },
      ] },
      { k: "std", from: "A", head: ["A", h("real"), h("business.")], items: [
        { k: "list", y: 740, items: [
          { text: "Its own name", at: "name," },
          { text: "Its own account", at: "account," },
          { text: "Its own invoices", at: "invoices." },
        ] },
      ] },
      { k: "std", from: "You", head: ["Keep", "your", h("job.")], items: [
        { k: "pill", at: "keep", y: 760, text: "Keep your job", icon: "check" },
        { k: "big", at: "sign", y: 990, icon: "sign", size: 200 },
        { k: "pill", at: "online.", y: 1220, text: "Sign everything online", red: true, icon: "check" },
      ] },
      { k: "std", from: "Luminos", head: ["We", "prepare.", "You", h("sign.")], items: [
        { k: "steps", y: 720, steps: [
          { text: "Luminos prepares the documents", at: "prepares" },
          { text: "You sign remotely", at: "sign" },
          { text: "We handle the yearly filings", at: "handle" },
        ] },
      ] },
      { k: "cta", from: "luminoscorp.com,", line: <>Your project deserves<br />{hlSpan("a company.")}</> },
    ],
  },
];

export const REELS8: ReelSpec[] = SPECS8.map((s) => ({ ...s, words: WORDS8[s.id] ?? [] }));
void ok;
