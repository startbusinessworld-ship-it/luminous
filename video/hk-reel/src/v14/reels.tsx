import React from "react";
import { hlSpan, ReelSpec, SceneSpec } from "./spec";
import { WORDS14 } from "./words14";

/* Lot F (Dec 20): full motion-design reels for the 11:30 slots. No real faces, no prices. */
const h = (w: string) => ({ w, hl: true });
const lum = (head: (string | { w: string; hl: boolean })[], items: { text: string; at: string }[]): SceneSpec => ({
  k: "std", from: "Luminos", head, items: [{ k: "list", y: 760, items }],
});
const cta = (line: React.ReactNode, wa = "HK."): SceneSpec => ({ k: "cta", from: "Comment", url: "Comment", wa, line });
const IFMET = (at: string, y = 1170): any => ({ k: "pill", at, y, text: "*If conditions are met", icon: "check", size: 34 });

export const SPECS14: Omit<ReelSpec, "words">[] = [
  /* F01 · Amazon & marketplace sellers */
  {
    id: "f01-amazon",
    scenes: [
      { k: "std", from: "", eyebrow: "MARKETPLACE SELLERS", head: ["Selling", "on", h("Amazon?")], items: [
        { k: "nodes", y: 720, nodes: [
          { label: "Amazon", sub: "MARKETPLACE", icon: "shop", at: "Selling-1" },
          { label: "Etsy", sub: "MARKETPLACE", icon: "shop", at: "Selling-1" },
          { label: "eBay", sub: "MARKETPLACE", icon: "shop", at: "Selling-1" },
        ], hub: { at: "company.", label: "As a company", sub: "SELL" }, hubY: 1150 },
      ] },
      { k: "std", from: "You'd", head: ["Europe", "and", h("the"), h("US.")], items: [
        { k: "nodes", y: 760, nodes: [
          { label: "Europe", sub: "SELL TO", icon: "eu", at: "Europe," },
          { label: "USA", sub: "SELL TO", icon: "us", at: "US." },
        ] },
      ] },
      { k: "std", from: "But", danger: true, head: ["Under", "your", h("own"), h("name?")], items: [
        { k: "notif", at: "selling", y: 760, icon: "user", label: "SELLER ACCOUNT · INDIVIDUAL", text: "Seller: your own name" },
        { k: "pill", at: "name.", y: 1040, text: "Not a real business", icon: "cross" },
      ] },
      { k: "std", from: "With", head: ["Sell", "as", "a", h("real"), h("business.")], items: [
        { k: "rows", at: "With", y: 720, title: "SELLER ACCOUNT · YOUR CO. LIMITED", flag: "hk", rows: [
          { l: "Account type", r: "Business", rc: "green", at: "seller" },
          { l: "Paid in", r: "USD · EUR", at: "dollars" },
          { l: "Into", r: "One multi-currency account", at: "multi-currency" },
        ] },
      ] },
      { k: "std", from: "pay", head: ["Pay", "suppliers", "in", h("Asia.")], items: [
        { k: "nodes", y: 720, nodes: [
          { label: "Your HK co.", sub: "PAYS", icon: "hk", at: "pay" },
          { label: "Suppliers", sub: "CHINA", icon: "cn", at: "suppliers" },
        ] },
        { k: "pill", at: "Each", y: 1150, text: "Each marketplace checks your account", icon: "check", size: 34 },
      ] },
      lum(["Luminos", "sets", "it", h("up.")], [
        { text: "Set up remotely", at: "remotely" },
        { text: "Yearly filings handled", at: "filings." },
      ]),
      cta(<>Sell everywhere.<br />{hlSpan("As a company.")}</>),
    ],
  },
  /* F02 · Canton Fair */
  {
    id: "f02-canton",
    scenes: [
      { k: "std", from: "", eyebrow: "CANTON FAIR · GUANGZHOU", head: ["Going", "to", "the", h("Canton"), h("Fair?")], items: [
        { k: "big", at: "Going-1", y: 820, icon: "cn", size: 200 },
        { k: "pill", at: "Don't", y: 1120, text: "Don't show up as a tourist", icon: "cross", red: true, boom: true },
      ] },
      { k: "std", from: "Every", head: [h("Spring"), "and", h("autumn.")], items: [
        { k: "nodes", y: 720, nodes: [
          { label: "Buyers", sub: "WORLDWIDE", icon: "globe", at: "buyers" },
          { label: "Factories", sub: "THOUSANDS", icon: "factory", at: "thousands" },
        ] },
        { k: "pill", at: "Guangzhou.", y: 1120, text: "Guangzhou, China", icon: "cn" },
      ] },
      { k: "statement", from: "The", eyebrow: "AT THE FAIR", lead: ["Serious", "buyers", "get"], big: [h("the"), h("best"), h("prices.")], bigAt: "best" },
      { k: "std", from: "Show", head: ["Show", "up", "as", "a", h("company.")], items: [
        { k: "rows", at: "Show", y: 720, title: "BUYER · YOUR CO. LIMITED", flag: "hk", rows: [
          { l: "Badge & card", r: "Your company name", at: "badge" },
          { l: "Invoices", r: "In your company's name", at: "invoices" },
          { l: "Pay in", r: "USD · CNY", at: "dollars" },
        ] },
      ] },
      { k: "std", from: "Our", head: ["Our", "team", "is", h("in"), h("Guangzhou.")], items: [
        { k: "nodes", y: 760, nodes: [
          { label: "Luminos team", sub: "GUANGZHOU", icon: "cn", at: "team" },
          { label: "Canton Fair", sub: "CLOSE BY", icon: "calendar", at: "close" },
        ] },
      ] },
      cta(<>Next session?<br />{hlSpan("Go as a company.")}</>, "HK"),
    ],
  },
  /* F03 · Hong Kong vs Singapore */
  {
    id: "f03-singapore",
    scenes: [
      { k: "std", from: "", eyebrow: "HONEST COMPARISON", head: [h("Hong"), h("Kong"), "or", "Singapore?"], items: [
        { k: "nodes", y: 760, nodes: [
          { label: "Hong Kong", sub: "OPTION A", icon: "hk", at: "Hong-1" },
          { label: "Singapore", sub: "OPTION B", icon: "sg", at: "Hong-1" },
        ] },
        { k: "pill", at: "Both", y: 1150, text: "Both are great for Asia", icon: "check" },
      ] },
      { k: "std", from: "Singapore#1", head: ["Singapore"], items: [
        { k: "rows", at: "Singapore", y: 700, title: "SINGAPORE", flag: "sg", rows: [
          { l: "Corporate tax", r: "17%", at: "seventeen" },
          { l: "GST", r: "9%", at: "nine" },
          { l: "Resident local director", r: "Required", rc: "red", at: "director" },
        ] },
      ] },
      { k: "std", from: "Hong", head: [h("Hong"), h("Kong")], items: [
        { k: "rows", at: "Hong", y: 680, title: "HONG KONG", flag: "hk", rows: [
          { l: "First HK$2M of profit", r: "8.25%", at: "eight" },
          { l: "Profits earned abroad", r: "0%*", rc: "green", at: "zero" },
          { l: "VAT", r: "None", rc: "green", at: "VAT," },
          { l: "Local director", r: "Not needed", rc: "green", at: "local" },
        ] },
        IFMET("conditions", 1250),
      ] },
      { k: "statement", from: "You", eyebrow: "HONG KONG", lead: ["Run", "it"], big: [h("100%"), h("remotely.")], bigAt: "one" },
      cta(<>Asia, made simple.<br />{hlSpan("From anywhere.")}</>),
    ],
  },
  /* F04 · UK Ltd vs Hong Kong */
  {
    id: "f04-uk",
    scenes: [
      { k: "std", from: "", eyebrow: "UK VS HONG KONG", head: ["UK", "Ltd", "or", h("Hong"), h("Kong?")], items: [
        { k: "nodes", y: 780, nodes: [
          { label: "UK Ltd", sub: "OPTION A", icon: "uk", at: "UK-1" },
          { label: "Hong Kong", sub: "OPTION B", icon: "hk", at: "UK-1" },
        ] },
      ] },
      { k: "std", from: "A", head: ["The", h("UK")], items: [
        { k: "rows", at: "A", y: 720, title: "UNITED KINGDOM", flag: "uk", rows: [
          { l: "Opening", r: "Quick", rc: "green", at: "quick" },
          { l: "Corporation tax", r: "19–25%", rc: "red", at: "corporation" },
          { l: "VAT", r: "20%", rc: "red", at: "VAT" },
        ] },
      ] },
      { k: "std", from: "A", head: [h("Hong"), h("Kong")], items: [
        { k: "rows", at: "A", y: 720, title: "HONG KONG", flag: "hk", rows: [
          { l: "VAT", r: "None", rc: "green", at: "VAT," },
          { l: "First HK$2M of profit", r: "8.25%", at: "eight" },
          { l: "Profits earned abroad", r: "0%*", rc: "green", at: "zero" },
        ] },
        IFMET("conditions"),
      ] },
      { k: "statement", from: "it's", eyebrow: "HONG KONG", lead: ["Built", "for"], big: [h("trade"), h("with"), h("Asia.")], bigAt: "trade" },
      cta(<>Trade with Asia.<br />{hlSpan("From Hong Kong.")}</>),
    ],
  },
  /* F05 · Holding company */
  {
    id: "f05-holding",
    scenes: [
      { k: "std", from: "", eyebrow: "HOLDING COMPANY", head: ["Own", "several", h("businesses?")], items: [
        { k: "big", at: "Own-1", y: 820, icon: "folder", size: 200 },
        { k: "pill", at: "Put", y: 1120, text: "Put them under one roof", icon: "check", red: true, boom: true },
      ] },
      { k: "std", from: "Your", head: ["Each", "one", "on", h("its"), h("own.")], items: [
        { k: "nodes", y: 760, nodes: [
          { label: "Shop", sub: "BUSINESS 1", icon: "shop", at: "shop," },
          { label: "Agency", sub: "BUSINESS 2", icon: "user", at: "agency," },
          { label: "Shares", sub: "STARTUP", icon: "doc", at: "shares" },
        ] },
      ] },
      { k: "std", from: "A", head: ["One", h("holding"), "on", "top."], items: [
        { k: "nodes", y: 700, nodes: [
          { label: "Shop", sub: "OWNED", icon: "shop", at: "A" },
          { label: "Agency", sub: "OWNED", icon: "user", at: "A" },
          { label: "Shares", sub: "OWNED", icon: "doc", at: "A" },
        ], hub: { at: "holding", label: "HoldCo Ltd", sub: "OWNS THEM ALL" }, hubY: 1130 },
      ] },
      { k: "std", from: "Hong#1", head: ["No", "tax", h("on:")], items: [
        { k: "strikes", y: 700, items: [
          { text: "Capital gains", at: "capital-0.2", strikeAt: "gains," },
          { text: "Dividends paid out", at: "withholding-0.2", strikeAt: "dividends," },
        ] },
        { k: "pill", at: "abroad", y: 1030, text: "Foreign dividends: can be tax-free*", icon: "check", size: 34 },
        IFMET("conditions", 1150),
      ] },
      { k: "statement", from: "One", eyebrow: "STRUCTURE", lead: ["One", "company", "on", "top."], big: [h("Clear"), h("below.")], bigAt: "clear" },
      cta(<>Many businesses.<br />{hlSpan("One roof.")}</>),
    ],
  },
  /* F06 · Personal vs business money */
  {
    id: "f06-personal",
    scenes: [
      { k: "std", from: "", eyebrow: "PERSONAL ACCOUNT", head: ["Paid", "into", "your", h("personal"), h("account?")], items: [
        { k: "rows", at: "Still-1", y: 720, title: "PERSONAL ACCOUNT · STATEMENT", rows: [
          { l: "Client payment", r: "+ USD", rc: "green", at: "Client" },
          { l: "Supplier payment", r: "− CNY", rc: "red", at: "supplier" },
          { l: "Groceries", r: "− EUR", rc: "red", at: "groceries," },
        ] },
      ] },
      { k: "std", from: "bank-0.3", danger: true, head: ["Everyone", h("notices.")], items: [
        { k: "notif", at: "bank", y: 700, icon: "bank", label: "BANK · COMPLIANCE", text: "Why so many business payments here?" },
        { k: "notif", at: "accountant", y: 940, icon: "doc", label: "ACCOUNTANT", text: "I can't follow this account.", labelColor: "#59667B", from: "bottom" },
        { k: "pill", at: "clients", y: 1190, text: "Clients see your personal name", icon: "cross", size: 34 },
      ] },
      { k: "std", from: "A", head: ["Its", h("own"), h("identity.")], items: [
        { k: "rows", at: "A", y: 720, title: "YOUR CO. LIMITED · BUSINESS ACCOUNT", flag: "hk", rows: [
          { l: "Name", r: "Your company", at: "identity" },
          { l: "Currencies", r: "USD · EUR · CNY · HKD", at: "multi-currency" },
        ] },
      ] },
      { k: "std", from: "We", head: ["We", "prepare", "your", h("application.")], items: [
        { k: "steps", y: 760, steps: [
          { text: "We prepare your bank file", at: "prepare" },
          { text: "The bank makes its decision", at: "decision." },
        ] },
      ] },
      cta(<>Your business.<br />{hlSpan("Its own account.")}</>),
    ],
  },
  /* F07 · First year, month by month */
  {
    id: "f07-first-year",
    scenes: [
      { k: "std", from: "", eyebrow: "YEAR ONE", head: ["Your", h("first"), h("year,"), "step", "by", "step."], items: [
        { k: "big", at: "Your-1", y: 860, icon: "calendar", size: 220 },
      ] },
      { k: "std", from: "Day", head: [h("Day"), h("one")], items: [
        { k: "cert", at: "certificate", y: 720, title: "CERTIFICATE OF INCORPORATION", big: "YOUR COMPANY\nLIMITED", sub: "Hong Kong · Companies Registry", seal: "registration." },
      ] },
      { k: "std", from: "First", head: ["First", h("weeks")], items: [
        { k: "list", y: 760, items: [
          { text: "Company kit", at: "kit" },
          { text: "Bank application", at: "application." },
        ] },
      ] },
      { k: "std", from: "All", head: [h("All"), "year"], items: [
        { k: "list", y: 760, items: [
          { text: "You invoice", at: "invoice" },
          { text: "You keep your records", at: "records." },
        ] },
      ] },
      { k: "std", from: "On", head: ["Your", h("anniversary")], items: [
        { k: "list", y: 760, items: [
          { text: "Annual return", at: "annual" },
          { text: "Business registration renewal", at: "renewal." },
        ] },
      ] },
      { k: "std", from: "Around", head: ["Month", h("18")], items: [
        { k: "notif", at: "profits", y: 780, icon: "doc", label: "INLAND REVENUE DEPARTMENT", text: "Your first profits tax return" },
      ] },
      lum(["Luminos", h("reminds"), h("you.")], [
        { text: "Reminders on time", at: "reminds" },
        { text: "Yearly filings handled", at: "filings." },
      ]),
      cta(<>Year one,<br />{hlSpan("sorted.")}</>),
    ],
  },
  /* F08 · Not a Chinese company */
  {
    id: "f08-not-china",
    scenes: [
      { k: "std", from: "", eyebrow: "MYTH OR FACT?", head: ["Hong", "Kong", "≠", h("mainland"), h("China.")], items: [
        { k: "flip", at: "No,-1", flipAt: "not", y: 720, tag: "COMPANY", front: "A Hong Kong company is a Chinese company.", back: "Hong Kong has its own system." },
      ] },
      { k: "std", from: "Hong#1", head: ["Its", h("own"), "system."], items: [
        { k: "rows", at: "Hong", y: 700, title: "HONG KONG", flag: "hk", rows: [
          { l: "Legal system", r: "Common law", at: "legal" },
          { l: "Currency", r: "HKD", at: "currency," },
          { l: "Tax system", r: "Its own", at: "tax" },
          { l: "Money", r: "Moves freely", rc: "green", at: "freely," },
        ] },
      ] },
      { k: "std", from: "That's", head: ["Base", "for", h("Asia.")], items: [
        { k: "nodes", y: 760, nodes: [
          { label: "Hong Kong", sub: "YOUR BASE", icon: "hk", at: "Hong" },
          { label: "Mainland", sub: "CLOSE PARTNER", icon: "cn", at: "mainland" },
        ] },
      ] },
      cta(<>Hong Kong.<br />{hlSpan("Its own system.")}</>),
    ],
  },
  /* F09 · Digital nomads */
  {
    id: "f09-nomad",
    scenes: [
      { k: "std", from: "", eyebrow: "DIGITAL NOMADS", head: ["You", "move", "every", h("3"), h("months.")], items: [
        { k: "big", at: "You-1", y: 820, icon: "plane", size: 200 },
        { k: "pill", at: "Your", y: 1120, text: "Your company shouldn't", icon: "check", red: true, boom: true },
      ] },
      { k: "std", from: "Lisbon,", head: ["Work", "from", h("anywhere.")], items: [
        { k: "nodes", y: 760, nodes: [
          { label: "Lisbon", sub: "PORTUGAL", icon: "pt", at: "Lisbon," },
          { label: "Dubai", sub: "UAE", icon: "uae", at: "Dubai," },
          { label: "Marrakech", sub: "MOROCCO", icon: "ma", at: "Marrakech." },
        ] },
      ] },
      { k: "std", from: "A", head: ["Your", h("company"), "too."], items: [
        { k: "list", y: 720, items: [
          { text: "No need to live in HK", at: "need" },
          { text: "Everything online", at: "online," },
          { text: "Documents signed remotely", at: "signed" },
          { text: "Multi-currency account", at: "multi-currency" },
        ] },
      ] },
      { k: "std", from: "Your", head: ["Stable", "while", "you", h("travel.")], items: [
        { k: "route", at: "Your", y: 680, a: { label: "You · on the move", flag: "plane" }, b: [{ label: "Clients worldwide", flag: "globe" }], hubAt: "stable" },
        { k: "pill", at: "personal", y: 1310, text: "Personal tax: depends where you live", icon: "alert", size: 32 },
      ] },
      cta(<>Travel anywhere.<br />{hlSpan("Your company stays.")}</>),
    ],
  },
  /* F10 · Four currencies */
  {
    id: "f10-currencies",
    scenes: [
      { k: "std", from: "", eyebrow: "MULTI-CURRENCY", head: ["Euros", "in.", h("Yuan"), h("out.")], items: [
        { k: "notif", at: "Your-1", y: 720, icon: "user", label: "CLIENT", text: "Paying you in EUR €", labelColor: "#59667B" },
        { k: "notif", at: "supplier", y: 960, icon: "factory", label: "SUPPLIER · CHINA", text: "Please pay in CNY ¥", from: "bottom" },
      ] },
      { k: "std", from: "One", head: [h("4"), "currencies."], items: [
        { k: "chips", at: "One", y: 760, title: "WHO PAYS · WHO GETS PAID", chips: [
          { code: "USD", sym: "$", flag: "us", at: "dollars," },
          { code: "EUR", sym: "€", flag: "eu", at: "euros," },
          { code: "CNY", sym: "¥", flag: "cn", at: "yuan" },
          { code: "GBP", sym: "£", flag: "uk", at: "pounds." },
        ] },
      ] },
      { k: "std", from: "With", head: ["One", h("account."), "Every", "currency."], items: [
        { k: "nodes", y: 680, nodes: [
          { label: "Receive", sub: "USD · EUR", icon: "globe", at: "receive" },
          { label: "Pay", sub: "CNY · GBP", icon: "card", at: "pay" },
          { label: "Invoice", sub: "YOUR CO. NAME", icon: "doc", at: "invoices" },
        ], hub: { at: "place,", label: "Your HK company", sub: "ONE ACCOUNT" }, hubY: 1120 },
      ] },
      cta(<>Every currency.<br />{hlSpan("One company.")}</>),
    ],
  },
  /* F11 · Who does what */
  {
    id: "f11-who-does-what",
    scenes: [
      { k: "std", from: "", eyebrow: "WHO DOES WHAT", head: ["You", "run", "the", h("business.")], items: [
        { k: "big", at: "You-1", y: 820, icon: "shop", size: 200 },
        { k: "pill", at: "We", y: 1120, text: "We run the paperwork", icon: "check", red: true, boom: true },
      ] },
      { k: "std", from: "Every", head: ["Every", "HK", "company", h("needs:")], items: [
        { k: "list", y: 720, items: [
          { text: "A registered office in HK", at: "registered" },
          { text: "A company secretary", at: "secretary," },
          { text: "An annual return", at: "annual" },
          { text: "Yearly BR renewal", at: "renewal" },
        ] },
      ] },
      { k: "std", from: "You", head: ["You", "vs", h("Luminos.")], items: [
        { k: "split", y: 690, at: "You", left: { title: "YOU", rows: [
          { text: "Clients", at: "clients" },
          { text: "Sales", at: "sales." },
        ] }, right: { title: "LUMINOS", at: "Luminos", rows: [
          { text: "Registered address", at: "address" },
          { text: "Company secretary", at: "secretary," },
          { text: "Filings & reminders", at: "filings" },
        ] } },
      ] },
      cta(<>You sell.<br />{hlSpan("We file.")}</>),
    ],
  },
  /* F12 · Dubai vs Hong Kong */
  {
    id: "f12-dubai",
    scenes: [
      { k: "std", from: "", eyebrow: "DUBAI VS HONG KONG", head: ["Dubai", "or", h("Hong"), h("Kong?")], items: [
        { k: "nodes", y: 780, nodes: [
          { label: "Dubai", sub: "OPTION A", icon: "uae", at: "Dubai-1" },
          { label: "Hong Kong", sub: "OPTION B", icon: "hk", at: "Dubai-1" },
        ] },
        { k: "pill", at: "popular.", y: 1150, text: "Dubai is popular. But…", icon: "alert" },
      ] },
      { k: "std", from: "But", head: ["UAE", h("since"), h("2023")], items: [
        { k: "rows", at: "But", y: 720, title: "UNITED ARAB EMIRATES", flag: "uae", rows: [
          { l: "Corporate tax", r: "9% above a threshold", rc: "red", at: "corporate" },
          { l: "VAT", r: "5%", rc: "red", at: "VAT" },
          { l: "Free zones", r: "Conditions apply", at: "free" },
        ] },
      ] },
      { k: "std", from: "Hong", head: [h("Hong"), h("Kong")], items: [
        { k: "rows", at: "Hong", y: 720, title: "HONG KONG", flag: "hk", rows: [
          { l: "VAT", r: "None", rc: "green", at: "VAT," },
          { l: "First HK$2M of profit", r: "8.25%", at: "eight" },
          { l: "Profits earned abroad", r: "0%*", rc: "green", at: "zero" },
        ] },
        IFMET("conditions"),
      ] },
      { k: "std", from: "right", head: ["Next", "to", h("mainland"), h("China.")], items: [
        { k: "nodes", y: 760, nodes: [
          { label: "Hong Kong", sub: "YOUR COMPANY", icon: "hk", at: "right" },
          { label: "Factories", sub: "MAINLAND", icon: "cn", at: "factories" },
        ] },
      ] },
      cta(<>Next to the factories.<br />{hlSpan("Built for trade.")}</>),
    ],
  },
];

export const REELS14: ReelSpec[] = SPECS14.map((s) => ({ ...s, freeze: null, words: WORDS14[s.id] ?? [] }));
