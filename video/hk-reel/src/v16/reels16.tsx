import React from "react";
import { hlSpan, ReelSpec, SceneSpec } from "../v14/spec";
import { WORDS16 } from "./words16";

/* Lots 2-3 (F13-F36), approved Dec 20 2026: full motion reels for the 11:30 slots Feb 2-25 2027.
   Same engine as lot F (src/v14). No real faces, no prices, China flag whenever China is named. */
const h = (w: string) => ({ w, hl: true });
const lum = (from: string, head: (string | { w: string; hl: boolean })[], items: { text: string; at: string }[]): SceneSpec => ({
  k: "std", from, head, items: [{ k: "list", y: 760, items }],
});
const cta = (line: React.ReactNode, wa = "HK."): SceneSpec => ({ k: "cta", from: "Comment", url: "Comment", wa, line });
const ctaWA = (line: React.ReactNode): SceneSpec => ({ k: "cta", from: "Message", url: "Message", wa: "WhatsApp", line });

export const SPECS16: Omit<ReelSpec, "words">[] = [
  /* F13 · Chinese New Year 2027 (air Feb 2) */
  {
    id: "f13-new-year",
    scenes: [
      { k: "std", from: "", eyebrow: "CHINESE NEW YEAR 2027", head: ["Your", "supplier", "is", "about", "to", h("disappear.")], items: [
        { k: "big", at: "Your-1", y: 840, icon: "cn", size: 200 },
        { k: "pill", at: "three", y: 1120, text: "For about three weeks", icon: "calendar", red: true, boom: true },
      ] },
      { k: "std", from: "Chinese", head: ["New", "Year:", h("February"), h("6.")], items: [
        { k: "tiles", y: 700, tiles: [
          { big: "6", label: "Feb · New Year's day", at: "February" },
          { big: "20", label: "Feb · Lantern Festival", at: "Lantern" },
        ] },
      ] },
      { k: "std", from: "Factories", danger: true, head: ["Factories", h("close.")], items: [
        { k: "nodes", y: 720, nodes: [
          { label: "Factories", sub: "CLOSED", icon: "factory", at: "Factories" },
          { label: "Workers", sub: "GO HOME", icon: "home", at: "workers" },
          { label: "Restart", sub: "AFTER FEB 20", icon: "calendar", at: "restart" },
        ] },
      ] },
      { k: "std", from: "Before", head: ["Before", "the", h("break.")], items: [
        { k: "list", y: 720, items: [
          { text: "Confirm your orders", at: "confirm" },
          { text: "Pay your deposits", at: "pay" },
          { text: "Get your goods shipped", at: "shipped." },
        ] },
      ] },
      { k: "std", from: "With", head: ["Pay", "suppliers", h("fast.")], items: [
        { k: "chips", at: "With", y: 720, title: "YOUR CO. LIMITED · MULTI-CURRENCY", chips: [
          { code: "USD", sym: "$", flag: "us", at: "dollars" },
          { code: "CNY", sym: "¥", flag: "cn", at: "yuan," },
        ] },
        { k: "pill", at: "fast.", y: 1100, text: "Before the factories close", icon: "check" },
      ] },
      cta(<>Order before the break.<br />{hlSpan("Pay as a company.")}</>),
    ],
  },
  /* F14 · Shareholder, director, secretary */
  {
    id: "f14-roles",
    scenes: [
      { k: "std", from: "", eyebrow: "HONG KONG COMPANY 101", head: [h("Three"), h("roles."), "Do", "you", "know", "them?"], items: [
        { k: "nodes", y: 760, nodes: [
          { label: "Shareholder", sub: "OWNS", icon: "user", at: "Three-1" },
          { label: "Director", sub: "RUNS", icon: "sign", at: "Three-1" },
          { label: "Secretary", sub: "COMPLIES", icon: "folder", at: "Three-1" },
        ] },
      ] },
      { k: "std", from: "The", head: ["Owns", "and", h("runs.")], items: [
        { k: "rows", at: "The", y: 700, title: "YOUR CO. LIMITED", flag: "hk", rows: [
          { l: "Shareholder", r: "Owns the company", at: "shareholder" },
          { l: "Director", r: "Runs it, signs for it", at: "director" },
        ] },
      ] },
      { k: "std", from: "You", head: ["You", "can", "be", h("both.")], items: [
        { k: "list", y: 720, items: [
          { text: "Alone", at: "alone," },
          { text: "Any nationality", at: "nationality," },
          { text: "18 or older", at: "eighteen" },
        ] },
      ] },
      { k: "std", from: "The", head: ["The", h("company"), h("secretary.")], items: [
        { k: "notif", at: "secretary,", y: 720, icon: "hk", label: "COMPANY SECRETARY", text: "Must be based in Hong Kong" },
        { k: "pill", at: "us.", y: 1000, text: "That's Luminos", icon: "check", boom: true },
      ] },
      { k: "std", from: "You", head: ["You", "+", h("Luminos")], items: [
        { k: "split", y: 680, at: "own", left: { title: "YOU", rows: [{ text: "Own", at: "own" }, { text: "Run", at: "run," }] }, right: { title: "LUMINOS", at: "Luminos", rows: [{ text: "Keep it compliant", at: "compliant." }] } },
      ] },
      cta(<>You run the business.<br />{hlSpan("We keep it compliant.")}</>),
    ],
  },
  /* F15 · Company name rules */
  {
    id: "f15-name",
    scenes: [
      { k: "std", from: "", eyebrow: "BEFORE YOU PICK IT", head: ["Your", h("company"), h("name:"), "3", "rules."], items: [
        { k: "notif", at: "Your-1", y: 780, icon: "doc", label: "COMPANY NAME", text: "Your Brand Limited" },
      ] },
      { k: "std", from: "One:", head: ["Rule", h("one.")], items: [
        { k: "cert", at: "One:", y: 700, title: "ENGLISH NAME", big: "Your Brand\nLimited", sub: "Ends with \u201cLimited\u201d", seal: "Limited." },
      ] },
      { k: "std", from: "Two:", head: ["Rule", h("two.")], items: [
        { k: "rows", at: "Two:", y: 720, title: "NAME OPTIONS", flag: "hk", rows: [
          { l: "English", r: "Your Brand Limited", at: "Two:" },
          { l: "Chinese", r: "\u2026\u6709\u9650\u516c\u53f8", at: "Chinese" },
          { l: "Or", r: "Both", rc: "green", at: "both." },
        ] },
      ] },
      { k: "std", from: "Three:", danger: true, head: ["Rule", h("three.")], items: [
        { k: "notif", at: "same", y: 720, icon: "alert", label: "NAME SEARCH", text: "Already registered? Not allowed" },
        { k: "pill", at: "check", y: 1000, text: "We check before we file", icon: "check" },
        { k: "pill", at: "accepted", y: 1140, text: "Accepted the first time", icon: "check", boom: true },
      ] },
      { k: "std", from: "Then", head: ["Your", "name,", h("everywhere.")], items: [
        { k: "list", y: 720, items: [
          { text: "Certificate", at: "certificate," },
          { text: "Invoices", at: "invoices" },
          { text: "Bank account", at: "bank" },
        ] },
      ] },
      cta(<>Pick a name.<br />{hlSpan("We check it.")}</>),
    ],
  },
  /* F16 · Annual audit */
  {
    id: "f16-audit",
    scenes: [
      { k: "std", from: "", eyebrow: "NOBODY TELLS YOU THIS", head: ["Hong", "Kong", "companies", "get", h("audited.")], items: [
        { k: "big", at: "Nobody-1", y: 860, icon: "doc", size: 200 },
      ] },
      { k: "std", from: "Every", head: ["Every", h("year.")], items: [
        { k: "rows", at: "Every", y: 700, title: "EVERY HK LIMITED COMPANY", flag: "hk", rows: [
          { l: "Accounts", r: "Audited yearly", at: "audited" },
          { l: "By", r: "A HK accountant", at: "accountant." },
          { l: "Filed with", r: "Profits tax return", at: "profits" },
        ] },
      ] },
      { k: "statement", from: "And", eyebrow: "BUSINESS RECORDS", lead: ["Keep", "them", "for"], big: [h("7"), h("years.")], bigAt: "seven" },
      { k: "std", from: "It's", head: ["Not", "a", "problem.", h("A"), h("habit.")], items: [
        { k: "list", y: 720, items: [
          { text: "Every invoice", at: "invoice" },
          { text: "Every bank statement", at: "statement" },
          { text: "From day one", at: "day" },
        ] },
      ] },
      lum("Luminos", ["Never", "miss", "a", h("deadline.")], [{ text: "Reminders for each deadline", at: "reminds" }]),
      cta(<>Keep it clean.<br />{hlSpan("From day one.")}</>),
    ],
  },
  /* F17 · Latin America importers */
  {
    id: "f17-latam",
    scenes: [
      { k: "std", from: "", eyebrow: "LATIN AMERICA IMPORTERS", head: ["Importing", "from", h("China?")], items: [
        { k: "route", at: "Importing-1", y: 680, a: { label: "China", flag: "cn" }, b: [{ label: "Mexico", flag: "mx" }, { label: "Colombia", flag: "co" }, { label: "Brazil", flag: "br" }] },
      ] },
      { k: "std", from: "You", danger: true, head: ["Slow", "and", h("expensive.")], items: [
        { k: "notif", at: "factories", y: 720, icon: "factory", label: "SUPPLIER · CHINA", text: "Pay in USD from home" },
        { k: "pill", at: "slow", y: 1000, text: "Slow transfers", icon: "cross", red: true },
        { k: "pill", at: "expensive.", y: 1140, text: "High fees", icon: "cross", red: true, boom: true },
      ] },
      { k: "std", from: "A", head: ["Your", h("HK"), h("company.")], items: [
        { k: "nodes", y: 700, nodes: [
          { label: "Suppliers", sub: "CHINA", icon: "cn", at: "suppliers," },
          { label: "Your clients", sub: "LATAM", icon: "user", at: "clients'" },
        ], hub: { at: "multi-currency", label: "One account", sub: "USD · CNY" }, hubY: 1140 },
      ] },
      { k: "std", from: "You", head: ["Customs", "stays", h("local.")], items: [
        { k: "notif", at: "customs", y: 720, icon: "home", label: "AT HOME", text: "Your local business or broker" },
      ] },
      cta(<>Buy in China.<br />{hlSpan("Pay like a company.")}</>),
    ],
  },
  /* F18 · Mainland China vs Hong Kong company */
  {
    id: "f18-mainland",
    scenes: [
      { k: "std", from: "", eyebrow: "HONG KONG OR MAINLAND?", head: ["It", "depends", "on", h("one"), h("thing.")], items: [
        { k: "nodes", y: 760, nodes: [
          { label: "Hong Kong", sub: "COMPANY", icon: "hk", at: "Hong-1" },
          { label: "Mainland", sub: "COMPANY", icon: "cn", at: "Hong-1" },
        ] },
      ] },
      { k: "statement", from: "Where", eyebrow: "THE QUESTION", lead: ["Where", "are", "your"], big: [h("customers?")], bigAt: "customers?" },
      { k: "std", from: "If", head: ["Trade", h("internationally?")], items: [
        { k: "list", y: 700, items: [
          { text: "Buy from China", at: "buy" },
          { text: "Sell abroad", at: "abroad," },
        ] },
        { k: "pill", at: "enough.", y: 1000, text: "A Hong Kong company is usually enough", icon: "hk", size: 34 },
      ] },
      { k: "std", from: "If", head: ["Selling", h("in"), h("China?")], items: [
        { k: "rows", at: "If", y: 700, title: "YOU NEED A MAINLAND COMPANY", flag: "cn", rows: [
          { l: "Sell to", r: "Chinese customers", at: "customers," },
          { l: "Hire", r: "Staff in China", at: "hire" },
          { l: "Issue", r: "Fapiao invoices", at: "fapiao," },
        ] },
      ] },
      lum("Some", [h("Both?"), "We", "set", "up", "both."], [
        { text: "Hong Kong company", at: "both." },
        { text: "Mainland China company", at: "Luminos" },
      ]),
      ctaWA(<>HK or China?<br />{hlSpan("Ask us on WhatsApp.")}</>),
    ],
  },
  /* F19 · China business visa */
  {
    id: "f19-visa",
    scenes: [
      { k: "std", from: "", eyebrow: "BUSINESS TRIP TO CHINA", head: ["Check", "this", h("first.")], items: [
        { k: "big", at: "Flying-1", y: 820, icon: "cn", size: 200 },
        { k: "pill", at: "Flying-1", y: 1100, text: "Meeting suppliers?", icon: "plane" },
      ] },
      { k: "std", from: "Depending", head: ["Short", h("trip?")], items: [
        { k: "notif", at: "passport,", y: 720, icon: "doc", label: "DEPENDS ON YOUR PASSPORT", text: "It may be visa-free" },
      ] },
      { k: "std", from: "But", head: ["The", h("right"), h("visa.")], items: [
        { k: "list", y: 700, items: [
          { text: "You go often", at: "often," },
          { text: "You stay longer", at: "longer," },
          { text: "Not on the list", at: "list," },
        ] },
        { k: "pill", at: "invitation", y: 1080, text: "Usually with an invitation letter", icon: "doc", size: 34 },
      ] },
      { k: "std", from: "Our", head: ["Our", "team", "in", h("Guangzhou.")], items: [
        { k: "nodes", y: 740, nodes: [
          { label: "Luminos team", sub: "GUANGZHOU", icon: "cn", at: "team" },
          { label: "Your visa file", sub: "PREPARED", icon: "folder", at: "application." },
        ] },
      ] },
      ctaWA(<>Before you book.<br />{hlSpan("Ask us on WhatsApp.")}</>),
    ],
  },
  /* F20 · 3 signs you've outgrown freelancing */
  {
    id: "f20-outgrown",
    scenes: [
      { k: "std", from: "", eyebrow: "FREELANCERS", head: [h("3"), h("signs"), "to", "stop", "using", "your", "own", "name."], items: [] },
      { k: "statement", from: "One:", eyebrow: "SIGN 1", lead: ["A", "client", "asked", "for", "a"], big: [h("company"), h("invoice.")], bigAt: "invoice." },
      { k: "statement", from: "Two:", eyebrow: "SIGN 2", lead: ["Paid", "in", "2+", "currencies,"], big: [h("losing"), h("money.")], bigAt: "lose" },
      { k: "statement", from: "Three:", eyebrow: "SIGN 3", lead: ["You", "want", "to", "sell"], big: [h("more"), h("than"), h("time.")], bigAt: "product," },
      { k: "std", from: "If", head: ["Time", "for", "a", h("company.")], items: [
        { k: "quiz", y: 680, items: [
          { text: "Company invoice", at: "If" },
          { text: "Several currencies", at: "nodded" },
          { text: "Hire or sell products", at: "three" },
        ], scoreAt: "time" },
      ] },
      cta(<>3 out of 3?<br />{hlSpan("Open it remotely.")}</>),
    ],
  },
  /* F21 · Big clients want a supplier */
  {
    id: "f21-supplier",
    scenes: [
      { k: "std", from: "", eyebrow: "FREELANCERS", head: ["Why", "big", "clients", h("ghost"), h("you.")], items: [
        { k: "notif", at: "Why-1", y: 800, icon: "chat", label: "BIG CLIENT", text: "Seen \u2713\u2713 \u00b7 no reply", boom: true },
      ] },
      { k: "std", from: "Large", head: ["Supplier", h("onboarding.")], items: [
        { k: "rows", at: "Large", y: 680, title: "SUPPLIER ONBOARDING FORM", rows: [
          { l: "Company name", r: "Required", at: "name," },
          { l: "Registration certificate", r: "Required", at: "certificate," },
          { l: "Business address", r: "Required", at: "address" },
          { l: "Business bank account", r: "Required", at: "account." },
        ] },
      ] },
      { k: "std", from: "personal-0.3", danger: true, head: ["Personal", "name?", h("Stopped.")], items: [
        { k: "notif", at: "personal", y: 720, icon: "user", label: "APPLICATION", text: "Supplier: personal name" },
        { k: "pill", at: "stop", y: 1000, text: "Process stopped", icon: "cross", red: true, boom: true },
      ] },
      { k: "std", from: "Hong-0.3", head: ["All", h("four"), h("\u2713")], items: [
        { k: "rows", at: "Hong", y: 680, title: "SUPPLIER ONBOARDING · YOUR CO. LIMITED", flag: "hk", rows: [
          { l: "Company name", r: "\u2713", rc: "green", at: "gives" },
          { l: "Certificate", r: "\u2713", rc: "green", at: "all" },
          { l: "Address", r: "\u2713", rc: "green", at: "four," },
          { l: "Business account", r: "\u2713", rc: "green", at: "pass" },
        ] },
        { k: "pill", at: "business.", y: 1260, text: "Approved", icon: "check", boom: true },
      ] },
      cta(<>Be a supplier.<br />{hlSpan("Not a person.")}</>),
    ],
  },
  /* F22 · Glossary */
  {
    id: "f22-glossary",
    scenes: [
      { k: "std", from: "", eyebrow: "HONG KONG COMPANY 101", head: [h("5"), h("words"), "in", "30", "seconds."], items: [] },
      { k: "std", from: "C.I.:", head: [h("CI")], items: [
        { k: "flip", at: "C.I.:", flipAt: "birth", y: 700, tag: "CERTIFICATE OF INCORPORATION", front: "Certificate of incorporation", back: "Your company's birth certificate" },
      ] },
      { k: "std", from: "B.R.:", head: [h("BR")], items: [
        { k: "notif", at: "B.R.:", y: 720, icon: "calendar", label: "BUSINESS REGISTRATION", text: "Renewed every year" },
      ] },
      { k: "std", from: "N.A.R.", head: [h("NAR1")], items: [
        { k: "notif", at: "N.A.R.", y: 720, icon: "doc", label: "ANNUAL RETURN", text: "Filed every year" },
      ] },
      { k: "std", from: "S.C.R.:", head: [h("SCR")], items: [
        { k: "notif", at: "S.C.R.:", y: 720, icon: "user", label: "SIGNIFICANT CONTROLLERS REGISTER", text: "Who really owns the company" },
      ] },
      { k: "std", from: "And", head: ["Company", h("secretary")], items: [
        { k: "notif", at: "secretary:", y: 720, icon: "folder", label: "COMPANY SECRETARY", text: "Keeps it all in order" },
        { k: "pill", at: "Luminos.", y: 1000, text: "That's Luminos", icon: "check", boom: true },
      ] },
      cta(<>5 words.<br />{hlSpan("We handle all of them.")}</>),
    ],
  },
  /* F23 · POV day one */
  {
    id: "f23-pov",
    scenes: [
      { k: "std", from: "", eyebrow: "POV", head: ["You", "just", "got", "your", h("HK"), h("company.")], items: [
        { k: "big", at: "POV:-1", y: 860, icon: "hk", size: 200 },
      ] },
      { k: "std", from: "Morning:", head: [h("Morning.")], items: [
        { k: "notif", at: "certificate", y: 720, icon: "doc", label: "INBOX · 08:12", text: "Certificate of incorporation.pdf" },
      ] },
      { k: "std", from: "Lunch:", head: [h("Lunch.")], items: [
        { k: "rows", at: "invoice", y: 700, title: "INVOICE #001 · YOUR CO. LIMITED", flag: "hk", rows: [
          { l: "From", r: "Your Co. Limited", at: "company" },
          { l: "Status", r: "Sent", rc: "green", at: "it." },
        ] },
      ] },
      { k: "std", from: "Afternoon:", head: [h("Afternoon.")], items: [
        { k: "notif", at: "bank", y: 720, icon: "bank", label: "BANK APPLICATION", text: "Ready to go \u2713" },
      ] },
      { k: "std", from: "Evening:", head: [h("Evening.")], items: [
        { k: "notif", at: "bio", y: 720, icon: "phone", label: "EDIT PROFILE · BIO", text: "Founder @ Your Co. Limited", boom: true },
        { k: "pill", at: "remotely,", y: 1000, text: "All done remotely", icon: "check" },
      ] },
      cta(<>Your day one.<br />{hlSpan("From anywhere.")}</>),
    ],
  },
  /* F24 · Paying yourself */
  {
    id: "f24-pay-yourself",
    scenes: [
      { k: "std", from: "", eyebrow: "YOUR HK COMPANY MAKES MONEY", head: ["How", "do", "you", h("pay"), h("yourself?")], items: [
        { k: "big", at: "Your-1", y: 860, icon: "card", size: 200 },
      ] },
      { k: "std", from: "Three", head: ["Three", h("usual"), h("ways.")], items: [
        { k: "steps", y: 700, steps: [
          { text: "A salary", at: "salary," },
          { text: "A director's fee", at: "director's" },
          { text: "Dividends", at: "dividends." },
        ] },
      ] },
      { k: "std", from: "Hong", head: ["Dividends", "in", h("Hong"), h("Kong")], items: [
        { k: "bignum", at: "tax", y: 720, n: "0", text: "HK tax on dividends" },
      ] },
      { k: "std", from: "But", danger: true, head: ["Where", "you", h("live"), h("counts.")], items: [
        { k: "notif", at: "residence", y: 720, icon: "home", label: "YOUR COUNTRY OF RESIDENCE", text: "May tax what you receive" },
        { k: "pill", at: "adviser", y: 1000, text: "Ask a local tax adviser", icon: "check" },
      ] },
      { k: "std", from: "Keep", head: ["Pay", "yourself", h("properly.")], items: [
        { k: "split", y: 680, at: "company", left: { title: "COMPANY", rows: [{ text: "Company money", at: "company" }] }, right: { title: "YOU", at: "personal", rows: [{ text: "Personal money", at: "personal" }, { text: "Paid on paper", at: "paper," }] } },
      ] },
      cta(<>Your company pays you.<br />{hlSpan("Properly.")}</>),
    ],
  },
  /* F25 · Not for hiding money */
  {
    id: "f25-not-hiding",
    scenes: [
      { k: "std", from: "", eyebrow: "LET'S BE CLEAR", head: ["Not", "for", h("hiding"), h("money.")], items: [
        { k: "pill", at: "A-1", y: 820, text: "Not a hiding place", icon: "cross", red: true, boom: true },
      ] },
      { k: "std", from: "Hong", head: ["Hong", "Kong", h("shares"), h("information.")], items: [
        { k: "nodes", y: 720, nodes: [
          { label: "Hong Kong", sub: "SHARES", icon: "hk", at: "shares" },
          { label: "Other countries", sub: "RECEIVE", icon: "globe", at: "countries" },
        ] },
        { k: "pill", at: "CRS.", y: 1120, text: "International standard: CRS", icon: "shield" },
      ] },
      { k: "std", from: "Your", head: ["Fully", h("transparent.")], items: [
        { k: "list", y: 720, items: [
          { text: "Public register", at: "register," },
          { text: "Real address", at: "address" },
          { text: "Audited accounts", at: "audited" },
        ] },
      ] },
      { k: "std", from: "That's", head: ["That's", "why", "they", h("trust"), h("it.")], items: [
        { k: "nodes", y: 740, nodes: [
          { label: "Banks", sub: "TRUST", icon: "bank", at: "banks," },
          { label: "Clients", sub: "TRUST", icon: "user", at: "clients" },
          { label: "Platforms", sub: "TRUST", icon: "card", at: "platforms" },
        ] },
      ] },
      { k: "std", from: "Use", head: ["Grow", "a", h("real"), h("business.")], items: [
        { k: "pill", at: "declare", y: 760, text: "Declare what you must where you live", icon: "check", size: 34 },
        { k: "pill", at: "sleep", y: 900, text: "Sleep well", icon: "moon" },
      ] },
      cta(<>A real company.<br />{hlSpan("For a real business.")}</>),
    ],
  },
  /* F26 · If you don't renew */
  {
    id: "f26-renew",
    scenes: [
      { k: "std", from: "", eyebrow: "WHAT HAPPENS IF\u2026", head: ["You", h("forget"), "to", h("renew?")], items: [
        { k: "big", at: "What-1", y: 860, icon: "calendar", size: 200 },
      ] },
      { k: "std", from: "annual-0.3", danger: true, head: ["One", "thing", "after", h("another.")], items: [
        { k: "notif", at: "late,", y: 660, icon: "alert", label: "ANNUAL RETURN", text: "Late: the fee goes up" },
        { k: "notif", at: "expires,", y: 880, icon: "alert", label: "BUSINESS REGISTRATION", text: "Expired: penalties follow" },
        { k: "notif", at: "bank", y: 1100, icon: "bank", label: "YOUR BANK", text: "Starts asking questions" },
      ] },
      { k: "statement", from: "in-0.25", eyebrow: "IN THE END", lead: ["The", "Registrar", "can"], big: [h("strike"), h("it"), h("off.")], bigAt: "strike" },
      lum("Luminos", ["We", "track", h("every"), h("date.")], [
        { text: "Every renewal date tracked", at: "tracks" },
        { text: "Reminders well before", at: "reminds" },
      ]),
      cta(<>Never miss a renewal.<br />{hlSpan("We remind you.")}</>),
    ],
  },
  /* F27 · Private label */
  {
    id: "f27-private-label",
    scenes: [
      { k: "std", from: "", eyebrow: "PRIVATE LABEL", head: ["Your", h("own"), h("brand.")], items: [
        { k: "route", at: "Your-1", y: 680, a: { label: "Made in China", flag: "cn" }, b: [{ label: "Sold worldwide", flag: "globe" }] },
      ] },
      { k: "std", from: "Pick", head: ["How", "it", h("works.")], items: [
        { k: "steps", y: 700, steps: [
          { text: "Pick a product", at: "Pick" },
          { text: "Find a factory in China", at: "factory" },
          { text: "Put your logo on it", at: "logo" },
        ] },
        { k: "pill", at: "private", y: 1180, text: "That's private label", icon: "check", boom: true },
      ] },
      { k: "std", from: "Hong-0.3", head: ["Your", h("HK"), h("company.")], items: [
        { k: "nodes", y: 700, nodes: [
          { label: "Factory", sub: "CHINA", icon: "cn", at: "signs" },
          { label: "Customers", sub: "EVERYWHERE", icon: "globe", at: "sells" },
        ], hub: { at: "account.", label: "One account", sub: "USD · CNY" }, hubY: 1140 },
      ] },
      { k: "statement", from: "brand,-0.3", eyebrow: "PRIVATE LABEL", lead: ["Your", "brand,", "your", "company,"], big: [h("your"), h("margins.")], bigAt: "margins." },
      cta(<>Build your brand.<br />{hlSpan("As a company.")}</>),
    ],
  },
  /* F28 · Foshan furniture */
  {
    id: "f28-foshan",
    scenes: [
      { k: "std", from: "", eyebrow: "RESTAURANTS · HOTELS", head: ["Look", "at", h("Foshan.")], items: [
        { k: "big", at: "Opening-1", y: 820, icon: "cn", size: 200 },
        { k: "pill", at: "Opening-1", y: 1100, text: "Opening a restaurant or hotel?", icon: "home", size: 34 },
      ] },
      { k: "std", from: "Foshan,", head: ["A", h("furniture"), h("hub.")], items: [
        { k: "nodes", y: 720, nodes: [
          { label: "Foshan", sub: "FURNITURE", icon: "factory", at: "Foshan," },
          { label: "Guangzhou", sub: "NEXT DOOR", icon: "cn", at: "Guangzhou," },
        ] },
        { k: "pill", at: "biggest", y: 1120, text: "One of the biggest in the world", icon: "globe", size: 34 },
      ] },
      { k: "std", from: "Hotel", head: ["Who", h("sources"), h("there.")], items: [
        { k: "list", y: 720, items: [
          { text: "Hotel owners", at: "Hotel" },
          { text: "Restaurant owners", at: "restaurant" },
          { text: "Interior designers", at: "interior" },
        ] },
      ] },
      { k: "std", from: "Show", head: ["Show", "up", "as", "a", h("company.")], items: [
        { k: "rows", at: "Show", y: 700, title: "BUYER · YOUR CO. LIMITED", flag: "hk", rows: [
          { l: "Invoices", r: "Proper, in your name", at: "invoices," },
          { l: "Pay in", r: "USD · CNY", at: "dollars" },
          { l: "Team nearby", r: "Guangzhou", at: "team" },
        ] },
      ] },
      cta(<>Furnish it from Foshan.<br />{hlSpan("Buy as a company.")}</>),
    ],
  },
  /* F29 · Shenzhen electronics */
  {
    id: "f29-shenzhen",
    scenes: [
      { k: "std", from: "", eyebrow: "SELLING GADGETS?", head: [h("Shenzhen"), "is", "next", "to", "Hong", "Kong."], items: [
        { k: "nodes", y: 760, nodes: [
          { label: "Hong Kong", sub: "YOUR COMPANY", icon: "hk", at: "Selling-1" },
          { label: "Shenzhen", sub: "ELECTRONICS", icon: "cn", at: "Selling-1" },
        ] },
      ] },
      { k: "statement", from: "Shenzhen#1", eyebrow: "SHENZHEN, CHINA", lead: ["The", "world's"], big: [h("electronics"), h("workshop.")], bigAt: "electronics" },
      { k: "std", from: "Accessories,", head: ["What", "you", h("source.")], items: [
        { k: "list", y: 720, items: [
          { text: "Accessories", at: "Accessories," },
          { text: "Chargers", at: "chargers," },
          { text: "Smart devices", at: "smart" },
          { text: "Components", at: "components." },
        ] },
      ] },
      { k: "std", from: "A", head: ["Buy", "like", "a", h("business.")], items: [
        { k: "rows", at: "A", y: 700, title: "BUYER · YOUR CO. LIMITED", flag: "hk", rows: [
          { l: "Contracts", r: "Your company", at: "contracts," },
          { l: "Invoices", r: "In your company's name", at: "invoices" },
          { l: "Pay in", r: "USD · CNY", at: "dollars" },
        ] },
      ] },
      cta(<>Source in Shenzhen.<br />{hlSpan("Buy as a company.")}</>),
    ],
  },
  /* F30 · Factories back after Lantern Festival (air ~Feb 21) */
  {
    id: "f30-factories-back",
    scenes: [
      { k: "std", from: "", eyebrow: "AFTER CHINESE NEW YEAR", head: ["The", h("race"), h("starts"), "now."], items: [
        { k: "big", at: "Chinese-1", y: 840, icon: "cn", size: 200 },
      ] },
      { k: "std", from: "The#1", head: ["Factories", h("restart.")], items: [
        { k: "tiles", y: 700, tiles: [{ big: "20", label: "Feb · Lantern Festival", at: "Lantern" }] },
        { k: "nodes", y: 1000, nodes: [{ label: "Factories", sub: "BACK ON", icon: "factory", at: "restarting." }] },
      ] },
      { k: "std", from: "Everyone", head: ["First", "in", "line,", h("ships"), h("first.")], items: [
        { k: "steps", y: 700, steps: [
          { text: "Your order", at: "first" },
          { text: "Others' orders", at: "line" },
          { text: "Everyone else", at: "ships" },
        ] },
      ] },
      { k: "std", from: "Have", head: ["Be", h("ready.")], items: [
        { k: "list", y: 720, items: [
          { text: "Your company", at: "company," },
          { text: "Your account", at: "account" },
          { text: "Your deposits", at: "deposits" },
        ] },
      ] },
      { k: "std", from: "If", danger: true, head: ["Still", "in", "your", h("own"), h("name?")], items: [
        { k: "pill", at: "right", y: 820, text: "Right moment to change that", icon: "check", boom: true },
      ] },
      cta(<>Factories are back.<br />{hlSpan("Be first in line.")}</>),
    ],
  },
  /* F31 · Bank vs payment platform */
  {
    id: "f31-bank-platform",
    scenes: [
      { k: "std", from: "", eyebrow: "BUSINESS ACCOUNTS", head: [h("Bank"), "or", h("platform?")], items: [
        { k: "nodes", y: 760, nodes: [
          { label: "Bank", sub: "ACCOUNT", icon: "bank", at: "Bank-1" },
          { label: "Platform", sub: "PAYMENTS", icon: "card", at: "Bank-1" },
        ] },
      ] },
      { k: "std", from: "A", head: ["The", h("bank.")], items: [
        { k: "rows", at: "A", y: 700, title: "BANK", rows: [
          { l: "Deposits", r: "\u2713", rc: "green", at: "deposits" },
          { l: "Credit", r: "\u2713", rc: "green", at: "credit," },
          { l: "Opening", r: "Time + documents", rc: "red", at: "takes" },
        ] },
      ] },
      { k: "std", from: "payment-0.3", head: ["The", h("platform.")], items: [
        { k: "rows", at: "payment", y: 700, title: "PAYMENT PLATFORM", rows: [
          { l: "Opening", r: "Often faster", rc: "green", at: "faster" },
          { l: "Multi-currency", r: "\u2713", rc: "green", at: "multi-currency" },
          { l: "A bank?", r: "No", rc: "red", at: "not" },
        ] },
      ] },
      { k: "std", from: "Many", head: ["Many", "use", h("both.")], items: [
        { k: "nodes", y: 700, nodes: [
          { label: "Bank", sub: "ACCOUNT", icon: "bank", at: "both." },
          { label: "Platform", sub: "PAYMENTS", icon: "card", at: "both." },
        ], hub: { at: "both.+0.4", label: "Your company", sub: "ONE BUSINESS" }, hubY: 1140 },
      ] },
      { k: "std", from: "Either", head: ["A", h("clean"), h("application.")], items: [
        { k: "pill", at: "decides", y: 760, text: "Each provider decides on its own", icon: "shield", size: 34 },
        { k: "pill", at: "prepare", y: 900, text: "We prepare your file", icon: "check" },
      ] },
      cta(<>Bank or platform?<br />{hlSpan("Often both.")}</>),
    ],
  },
  /* F32 · Bringing in a partner later */
  {
    id: "f32-partner",
    scenes: [
      { k: "std", from: "", eyebrow: "STARTED ALONE?", head: ["Bring", "in", "a", h("partner"), h("later.")], items: [
        { k: "nodes", y: 760, nodes: [
          { label: "You", sub: "TODAY", icon: "user", at: "Started-1" },
          { label: "Partner", sub: "LATER", icon: "user", at: "partner" },
        ] },
      ] },
      { k: "std", from: "start-0.8", head: ["Start", h("with"), h("one.")], items: [
        { k: "rows", at: "start", y: 700, title: "YOUR CO. LIMITED", flag: "hk", rows: [
          { l: "Shareholder", r: "1 · You", at: "shareholder" },
          { l: "Director", r: "1 · You", at: "director." },
        ] },
      ] },
      { k: "std", from: "When", head: ["A", "partner", h("joins.")], items: [
        { k: "rows", at: "When", y: 700, title: "YOUR CO. LIMITED", flag: "hk", rows: [
          { l: "Shares", r: "Transferred or issued", rc: "green", at: "shares," },
          { l: "New director", r: "Optional", at: "director.#0" },
        ] },
      ] },
      { k: "std", from: "Stamp", head: ["The", h("paperwork.")], items: [
        { k: "list", y: 720, items: [
          { text: "Stamp duty on transfers", at: "Stamp" },
          { text: "Registers updated", at: "registers" },
          { text: "Handled by Luminos", at: "handle" },
        ] },
      ] },
      cta(<>Grow your team.<br />{hlSpan("We handle the paperwork.")}</>),
    ],
  },
  /* F33 · Hong Kong in five numbers */
  {
    id: "f33-numbers",
    scenes: [
      { k: "std", from: "", eyebrow: "HONG KONG", head: ["In", h("five"), h("numbers.")], items: [
        { k: "big", at: "Hong-1", y: 860, icon: "hk", size: 200 },
      ] },
      { k: "std", from: "Zero:", head: ["No", h("VAT.")], items: [{ k: "bignum", at: "Zero:", y: 720, n: "0", text: "VAT" }] },
      { k: "std", from: "Zero:", head: ["No", h("capital"), h("gains"), "tax."], items: [{ k: "bignum", at: "Zero:", y: 720, n: "0", text: "Tax on capital gains" }] },
      { k: "std", from: "Eight", head: ["First", h("HK$2M"), "of", "profit."], items: [
        { k: "tiles", y: 720, tiles: [{ big: "8.25%", label: "Profits tax", at: "Eight" }] },
      ] },
      { k: "std", from: "Nineteen", head: ["HKD", "pegged", "to", h("USD.")], items: [
        { k: "tiles", y: 720, tiles: [{ big: "1983", label: "HKD \u2194 USD peg", at: "Nineteen" }] },
      ] },
      { k: "std", from: "And", head: ["A", h("free"), h("port.")], items: [
        { k: "bignum", at: "zero", y: 720, n: "0", text: "Customs duty on most goods" },
        { k: "pill", at: "traders", y: 1160, text: "Built for international traders", icon: "globe", size: 34 },
      ] },
      cta(<>Five numbers.<br />{hlSpan("One smart base.")}</>),
    ],
  },
  /* F34 · 4 habits */
  {
    id: "f34-habits",
    scenes: [
      { k: "std", from: "", eyebrow: "FROM DAY ONE", head: [h("4"), h("habits"), "for", "a", "clean", "company."], items: [] },
      { k: "std", from: "One:", head: ["The", h("habits.")], items: [
        { k: "steps", y: 680, steps: [
          { text: "Never mix personal and business", at: "One:" },
          { text: "Number every invoice", at: "Two:" },
          { text: "Keep every receipt", at: "Three:" },
          { text: "Note why you paid", at: "Four:" },
        ] },
      ] },
      { k: "std", from: "Your", head: ["Everything", "gets", h("easier.")], items: [
        { k: "list", y: 720, items: [
          { text: "Faster audit", at: "audit" },
          { text: "More bank trust", at: "bank" },
          { text: "Easy filings", at: "filings" },
        ] },
      ] },
      cta(<>Start clean.<br />{hlSpan("Stay clean.")}</>),
    ],
  },
  /* F35 · WhatsApp FAQ */
  {
    id: "f35-whatsapp",
    scenes: [
      { k: "std", from: "", eyebrow: "ON WHATSAPP EVERY DAY", head: ["Your", h("questions.")], items: [
        { k: "chat", y: 640, msgs: [
          { me: true, text: "Can I change the company name later?", at: "Can" },
          { text: "Yes \u2713", at: "Yes." },
          { me: true, text: "Can my partner be a shareholder?", at: "Can#1" },
          { text: "Yes \u2713", at: "Yes.#1" },
          { me: true, text: "Director with a foreign passport only?", at: "Can#2" },
          { text: "Yes \u2713", at: "Yes.#2" },
          { me: true, text: "Can I close it if I stop?", at: "Can#3" },
          { text: "Yes, if no debts and no business left \u2713", at: "Yes," },
        ] },
      ] },
      cta(<>Got another one?<br />{hlSpan("Ask us.")}</>),
    ],
  },
  /* F36 · Picture February 2028 */
  {
    id: "f36-2028",
    scenes: [
      { k: "std", from: "", eyebrow: "ONE YEAR FROM NOW", head: ["Picture", h("yourself.")], items: [
        { k: "year", at: "Picture-1", flipAt: "February", y: 760, from: "2027", to: "2028" },
      ] },
      { k: "std", from: "Your", head: ["A", h("full"), h("year.")], items: [
        { k: "list", y: 700, items: [
          { text: "A year of invoices", at: "invoices." },
          { text: "Clients pay in their currency", at: "currency." },
          { text: "Suppliers know your name", at: "suppliers" },
        ] },
      ] },
      { k: "std", from: "And", head: ["It", "started", "with", h("one"), h("message.")], items: [
        { k: "chat", y: 760, msgs: [{ me: true, text: "Hi, I'd like a Hong Kong company \ud83d\udc4b", at: "message." }] },
      ] },
      { k: "statement", from: "The", eyebrow: "BEST TIME TO START", lead: ["Last", "year.", "Second", "best:"], big: [h("today.")], bigAt: "today." },
      cta(<>Start today.<br />{hlSpan("Comment HK.")}</>),
    ],
  },
];

/* ---------- mix pass (user, Dec 20): real Luminos photos/videos in every reel ---------- */
type P = [string, string]; // [pill text, word ref]
const real = (from: string, src: string, head: (string | { w: string; hl: boolean })[], pills: P[], label?: string): SceneSpec => ({
  k: "real", from, src, video: src.endsWith(".mp4"), head, label,
  items: pills.map(([text, at], i) => ({ k: "pill", at, y: 900 + i * 125, text, icon: "check", size: 36 })),
});
const card = (from: string, src: string, head: (string | { w: string; hl: boolean })[], label: string, at: string, pill?: P): SceneSpec => ({
  k: "std", from, head, items: [
    { k: "media", at, y: 590, w: 780, h: 660, src, video: src.endsWith(".mp4"), label },
    ...(pill ? [{ k: "pill" as const, at: pill[1], y: 1290, text: pill[0], icon: "check", size: 36 }] : []),
  ],
});
const X = (n: string) => `x16/${n}`;
const MIX: Record<string, Record<number, SceneSpec>> = {
  "f13-new-year": {
    2: card("Factories", X("yiwu.jpg"), ["Factories", h("close.")], "CHINA", "Factories", ["Restart after Feb 20", "restart"]),
    3: real("Before", X("office_pan.mp4"), ["Before", "the", h("break.")], [["Confirm your orders", "confirm"], ["Pay your deposits", "pay"], ["Ship your goods", "shipped."]], "LUMINOS · GUANGZHOU"),
  },
  "f14-roles": {
    2: card("You", X("young_desk.jpg"), ["You", "can", "be", h("both.")], "SHAREHOLDER + DIRECTOR", "You", ["Any nationality · 18+", "nationality,"]),
    3: real("The", X("wall_present.mp4"), ["The", h("company"), h("secretary.")], [["Based in Hong Kong", "based"], ["That's us", "us."]], "LUMINOS TEAM"),
  },
  "f15-name": {
    3: card("Three:", X("docs_hand.jpg"), ["Rule", h("three.")], "NAME CHECK", "Three:", ["We check before we file", "check"]),
    4: real("Then", X("cert.jpg"), ["Your", "name,", h("everywhere.")], [["Certificate", "certificate,"], ["Invoices", "invoices"], ["Bank account", "bank"]], "YOUR CO. LIMITED"),
  },
  "f16-audit": {
    3: real("It's", X("papers.mp4"), ["Not", "a", "problem.", h("A"), h("habit.")], [["Every invoice", "invoice"], ["Every bank statement", "statement"], ["From day one", "day"]], "YOUR RECORDS"),
    4: card("Luminos", X("office_room.jpg"), ["Never", "miss", "a", h("deadline.")], "LUMINOS OFFICE", "Luminos", ["Reminders for each deadline", "reminds"]),
  },
  "f17-latam": {
    2: card("A", X("team_desks.jpg"), ["Your", h("HK"), h("company.")], "LUMINOS TEAM", "A", ["One account · USD · CNY", "multi-currency"]),
    3: real("You", X("hk_port.jpg"), ["Customs", "stays", h("local.")], [["Your local business or broker", "customs"]], "IMPORT"),
  },
  "f18-mainland": {
    3: real("If", X("cn_tax_hall.mp4"), ["Selling", h("in"), h("China?")], [["Chinese customers", "customers,"], ["Staff in China", "hire"], ["Fapiao invoices", "fapiao,"]], "GUANGZHOU TAX OFFICE"),
    4: card("Some", X("cn_licence.jpg"), [h("Both?"), "We", "set", "up", "both."], "MAINLAND BUSINESS LICENCE", "Some", ["Hong Kong + mainland China", "Luminos"]),
  },
  "f19-visa": {
    1: card("Depending", X("airport.jpg"), ["Short", h("trip?")], "ARRIVING IN CHINA", "Depending", ["It may be visa-free", "visa-free."]),
    3: real("Our", X("cn_visa.mp4"), ["Our", "team", "in", h("Guangzhou.")], [["Visa file prepared with you", "application."]], "LUMINOS · GUANGZHOU"),
  },
  "f20-outgrown": {
    1: card("One:", X("docs_hand.jpg"), ["Sign", h("1.")], "COMPANY INVOICE", "One:", ["A client asked for a company invoice", "invoice."]),
    3: real("Three:", X("team_desks.jpg"), ["Sign", h("3.")], [["Hire someone", "hire"], ["Sell products, not just time", "product,"]], "GROW"),
  },
  "f21-supplier": {
    3: real("Hong-0.3", X("kit.jpg"), ["All", h("four"), h("\u2713")], [["Name · certificate · address · account", "four,"], ["Approved", "business."]], "YOUR COMPANY KIT"),
  },
  "f22-glossary": {
    1: card("C.I.:", X("cert.jpg"), [h("CI")], "CERTIFICATE OF INCORPORATION", "C.I.:", ["Your company's birth certificate", "birth"]),
    5: real("And", X("wall_talk3.mp4"), ["Company", h("secretary")], [["Keeps it all in order", "order."], ["That's Luminos", "Luminos."]], "LUMINOS TEAM"),
  },
  "f23-pov": {
    1: card("Morning:", X("cert.jpg"), [h("Morning.")], "INBOX · 08:12", "Morning:", ["Certificate of incorporation", "certificate"]),
    3: real("Afternoon:", X("hsbc.jpg"), [h("Afternoon.")], [["Bank application ready", "bank"]], "BANKING"),
  },
  "f24-pay-yourself": {
    4: real("Keep", X("boss_desk.jpg"), ["Pay", "yourself", h("properly.")], [["Company money \u2260 personal money", "personal"], ["Paid on paper", "paper,"]], "LUMINOS OFFICE"),
  },
  "f25-not-hiding": {
    2: real("Your", X("office_board.jpg"), ["Fully", h("transparent.")], [["Public register", "register,"], ["Real address", "address"], ["Audited accounts", "audited"]], "A REAL COMPANY"),
    3: card("That's", X("reviews.jpg"), ["That's", "why", "they", h("trust"), h("it.")], "CLIENT REVIEWS", "That's", ["Banks · clients · platforms", "banks,"]),
  },
  "f26-renew": {
    3: real("Luminos", X("wall_close.mp4"), ["We", "track", h("every"), h("date.")], [["Every renewal date tracked", "tracks"], ["Reminders well before", "reminds"]], "LUMINOS"),
  },
  "f27-private-label": {
    2: real("Hong-0.3", X("wall_pan.mp4"), ["Your", h("HK"), h("company.")], [["Signs with the factory", "signs"], ["Sells everywhere", "sells"], ["One account", "account."]], "LUMINOS · OUR SERVICES"),
  },
  "f28-foshan": {
    1: card("Foshan,", X("gz_night.jpg"), ["A", h("furniture"), h("hub.")], "NEXT TO GUANGZHOU", "Foshan,", ["One of the biggest in the world", "biggest"]),
    3: real("Show", X("office_pan.mp4"), ["Show", "up", "as", "a", h("company.")], [["Proper invoices", "invoices,"], ["USD · CNY", "dollars"], ["Team nearby", "team"]], "LUMINOS · GUANGZHOU"),
  },
  "f29-shenzhen": {
    3: real("A", X("wall_present2.mp4"), ["Buy", "like", "a", h("business.")], [["Contracts", "contracts,"], ["Invoices in your company's name", "invoices"], ["USD · CNY", "dollars"]], "LUMINOS TEAM"),
  },
  "f30-factories-back": {
    3: real("Have", X("box_lift.mp4"), ["Be", h("ready.")], [["Your company", "company,"], ["Your account", "account"], ["Your deposits", "deposits"]], "YOUR COMPANY KIT"),
  },
  "f31-bank-platform": {
    1: card("A", X("hsbc.jpg"), ["The", h("bank.")], "BANK", "A", ["Deposits · credit", "credit,"]),
    4: real("Either", X("bank_wall.mp4"), ["A", h("clean"), h("application.")], [["Each provider decides", "decides"], ["We prepare your file", "prepare"]], "LUMINOS TEAM"),
  },
  "f32-partner": {
    3: real("Stamp", X("advisor.jpg"), ["The", h("paperwork.")], [["Stamp duty on transfers", "Stamp"], ["Registers updated", "registers"], ["Handled by Luminos", "handle"]], "LUMINOS"),
  },
  "f33-numbers": {
    5: real("And", X("hk_night.jpg"), ["A", h("free"), h("port.")], [["0 customs duty on most goods", "zero"], ["Built for international traders", "traders"]], "HONG KONG"),
  },
  "f34-habits": {
    2: real("Your", X("desk_staff.jpg"), ["Everything", "gets", h("easier.")], [["Faster audit", "audit"], ["More bank trust", "bank"], ["Easy filings", "filings"]], "LUMINOS OFFICE"),
  },
  "f36-2028": {
    1: real("Your", X("office_wide.mp4"), ["A", h("full"), h("year.")], [["A year of invoices", "invoices."], ["Clients pay in their currency", "currency."], ["Suppliers know your name", "suppliers"]], "ONE YEAR LATER"),
  },
};
const INSERT: Record<string, { before: number; sc: SceneSpec }> = {
  "f35-whatsapp": { before: 1, sc: real("Got", X("wall_talk2b.mp4"), ["Got", "another", h("one?")], [["Ask us on WhatsApp", "another"]], "LUMINOS TEAM") },
};
/* Mix pass 2 (user, Dec 20 21:38): more real footage, ALWAYS full screen, 1 real / 1 motion.
   Every odd scene (after the motion hook, before the CTA) becomes a full-screen real shot; its on-screen
   text is carried over as pills. Cards are no longer used. */
const ALT: Record<string, string[]> = {
  "f13-new-year": ["box_talk.mp4", "office_pan.mp4"],
  "f14-roles": ["young_desk.jpg", "wall_present.mp4"],
  "f15-name": ["cert.jpg", "sign.mp4"],
  "f16-audit": ["advisor.jpg", "papers.mp4"],
  "f17-latam": ["office_wide.mp4", "wall_pan.mp4"],
  "f18-mainland": ["wall_present2.mp4", "cn_tax_hall.mp4"],
  "f19-visa": ["office_view.mp4", "cn_visa.mp4"],
  "f20-outgrown": ["box_lift.mp4", "team_desks.jpg"],
  "f21-supplier": ["office_wide.mp4", "kit.jpg"],
  "f22-glossary": ["cert.jpg", "papers.mp4", "wall_talk3.mp4"],
  "f23-pov": ["kit.jpg", "bank_wall.mp4"],
  "f24-pay-yourself": ["boss_desk.jpg", "office_view.mp4"],
  "f25-not-hiding": ["office_board.jpg", "wall_close.mp4"],
  "f26-renew": ["office_room.jpg", "wall_close.mp4"],
  "f27-private-label": ["office_wide.mp4", "wall_pan.mp4"],
  "f28-foshan": ["cn_tax_street.mp4", "office_pan.mp4"],
  "f29-shenzhen": ["office_wide.mp4", "wall_present2.mp4"],
  "f30-factories-back": ["cn_tax_hall.mp4", "box_lift.mp4"],
  "f31-bank-platform": ["boss_desk.jpg", "wall_present.mp4"],
  "f32-partner": ["young_desk.jpg", "advisor.jpg"],
  "f33-numbers": ["wall_pan.mp4", "sign.mp4", "office_wide.mp4"],
  "f34-habits": ["papers.mp4"],
  "f36-2028": ["office_wide.mp4", "team_desks.jpg"],
};
const HOOK: Record<string, string> = {
  "f13-new-year": "cn_tax_street.mp4",
  "f14-roles": "bank_wall.mp4",
  "f15-name": "papers.mp4",
  "f16-audit": "office_pan.mp4",
  "f17-latam": "cn_tax_street.mp4",
  "f18-mainland": "cn_tax_street.mp4",
  "f19-visa": "cn_tax_hall.mp4",
  "f20-outgrown": "wall_talk3.mp4",
  "f21-supplier": "wall_present.mp4",
  "f22-glossary": "sign.mp4",
  "f23-pov": "box_lift.mp4",
  "f24-pay-yourself": "wall_talk2b.mp4",
  "f25-not-hiding": "office_pan.mp4",
  "f26-renew": "papers.mp4",
  "f27-private-label": "box_talk.mp4",
  "f28-foshan": "office_view.mp4",
  "f29-shenzhen": "cn_tax_hall.mp4",
  "f30-factories-back": "cn_tax_street.mp4",
  "f31-bank-platform": "bank_wall.mp4",
  "f32-partner": "wall_talk3.mp4",
  "f33-numbers": "office_view.mp4",
  "f34-habits": "box_talk.mp4",
  "f36-2028": "office_pan.mp4",
};
const EXTRA: Record<string, Record<number, string>> = { "f34-habits": { 2: "desk_staff.jpg" } };
const txt = (x: React.ReactNode) => (typeof x === "string" ? x : "");
const pillsOf = (sc: SceneSpec): P[] => {
  if (sc.k !== "std") return [];
  const out: P[] = [];
  for (const it of sc.items) {
    if (it.k === "list") it.items.forEach((x) => out.push([x.text, x.at]));
    else if (it.k === "steps") it.steps.forEach((x) => out.push([x.text, x.at]));
    else if (it.k === "rows") it.rows.forEach((x) => out.push([[txt(x.l), txt(x.r)].filter((v) => v && v !== "\u2713").join(" \u00b7 "), x.at]));
    else if (it.k === "nodes") it.nodes.forEach((x) => out.push([x.label, x.at]));
    else if (it.k === "notif") out.push([it.text, it.at]);
    else if (it.k === "pill") out.push([it.text, it.at]);
    else if (it.k === "tiles") it.tiles.forEach((x) => out.push([`${x.big} \u00b7 ${x.label}`, x.at]));
    else if (it.k === "bignum") out.push([`${it.n} \u00b7 ${it.text}`, it.at]);
    else if (it.k === "chips") it.chips.forEach((x) => out.push([x.code, x.at]));
    else if (it.k === "flip") out.push([it.back, it.flipAt]);
    else if (it.k === "quiz") it.items.forEach((x) => out.push([x.text, x.at]));
    else if (it.k === "cert") out.push([it.sub, it.at]);
    else if (it.k === "split") it.right.rows.forEach((x) => out.push([x.text, x.at]));
  }
  return out.slice(-3);
};
const toReal = (sc: SceneSpec, src: string, eyebrow?: string): SceneSpec => {
  if (sc.k === "std") return { ...real(sc.from, X(src), sc.head, pillsOf(sc), sc.eyebrow ?? eyebrow) };
  if (sc.k === "statement") return real(sc.from, X(src), [...sc.lead, ...sc.big], [], sc.eyebrow);
  if (sc.k === "real") return { ...sc, src: X(src), video: src.endsWith(".mp4") };
  return sc;
};
const mixed = (s: Omit<ReelSpec, "words">): Omit<ReelSpec, "words"> => {
  const base = s.scenes.map((sc, i) => (MIX[s.id]?.[i]?.k === "real" ? MIX[s.id][i] : sc));
  const srcs = ALT[s.id] ?? [];
  let k = 0;
  const scenes = s.scenes.map((orig, i) => {
    const sc = orig; // pills/heads come from the original motion scene
    if (i === 0 && HOOK[s.id] && sc.k === "std") {
      const p = pillsOf(sc).slice(0, 1);
      return { k: "real", hook: true, from: "", src: X(HOOK[s.id]), video: HOOK[s.id].endsWith(".mp4"), head: sc.head, label: sc.eyebrow, kb: [1.0, 1.06], items: p.map(([text, at]) => ({ k: "pill", at, y: 1110, text, icon: "check", size: 40 })) } as SceneSpec;
    }
    if (i === 0 || sc.k === "cta") return sc;
    if (EXTRA[s.id]?.[i]) return toReal(sc, EXTRA[s.id][i]);
    if (i % 2 === 1 && k < srcs.length) return toReal(sc, srcs[k++]);
    return sc;
  });
  void base;
  const ins = INSERT[s.id];
  if (ins) scenes.splice(ins.before, 0, ins.sc);
  return { ...s, scenes };
};

export const REELS16: ReelSpec[] = SPECS16.map(mixed).map((s) => ({ ...s, freeze: null, words: WORDS16[s.id] ?? [] }));
