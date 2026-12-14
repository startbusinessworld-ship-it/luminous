import React from "react";
import { hlSpan, ReelSpec } from "./spec";
import { WORDS6 } from "./words6";

const h = (w: string, node?: React.ReactNode) => ({ w, hl: true, node });
const ok = "✓";

export const SPECS: Omit<ReelSpec, "words">[] = [
  /* 1 · Set up from abroad */
  {
    id: "r01-remote",
    scenes: [
      { k: "std", from: "", eyebrow: "COMPANY FORMATION", head: ["A", "company", "in", h("Hong"), h("Kong")], items: [
        { k: "big", at: "Hong", y: 1000, icon: "hk", size: 280 },
        { k: "pill", at: "live", y: 1300, text: "But you don't live there", icon: "cross" },
      ] },
      { k: "std", from: "Good", head: ["Good", "news:", "you", "don't", h("have"), h("to.")], items: [
        { k: "nodes", y: 820, nodes: [
          { label: "Paris", sub: "DIRECTOR", icon: "eu", at: "director" },
          { label: "Dubai", sub: "DIRECTOR", icon: "uae", at: "anywhere" },
          { label: "New York", sub: "DIRECTOR", icon: "us", at: "world." },
        ] },
        { k: "pill", at: "world.+0.4", y: 1240, text: "Director from anywhere", red: true, icon: "check" },
      ] },
      { k: "std", from: "Luminos", head: ["We", "prepare.", "You", "sign.", h("We"), h("file.")], items: [
        { k: "steps", y: 720, steps: [
          { text: "Incorporation documents prepared", at: "prepares" },
          { text: "You sign remotely", at: "sign" },
          { text: "Filed with the Companies Registry", at: "Companies" },
        ] },
      ] },
      { k: "std", from: "We#1", head: ["Included", "for", "the", h("first"), h("year.")], items: [
        { k: "rows", at: "provide", y: 700, title: "YOUR BRAND LIMITED · HONG KONG", flag: "hk", rows: [
          { l: "Registered address in Hong Kong", r: ok, at: "registered" },
          { l: "Company secretary", r: ok, at: "secretary" },
        ] },
      ] },
      { k: "std", from: "No", head: ["No", "flight.", "No", "office."], head2: { at: "real", words: ["A", h("real"), h("company.")] }, items: [
        { k: "cert", at: "real", y: 780, title: "CERTIFICATE OF INCORPORATION", big: "YOUR BRAND\nLIMITED", sub: "Hong Kong · Companies Registry" },
        { k: "pill", at: "home.", y: 1330, text: "Set up from home", red: true, icon: "check" },
      ] },
      { k: "cta", from: "luminoscorp.com,", line: <>Your Hong Kong company,<br />{hlSpan("set up from home.")}</> },
    ],
  },
  /* 2 · Buy in China, sell in Europe */
  {
    id: "r02-china-europe",
    scenes: [
      { k: "std", from: "", eyebrow: "IMPORT · EXPORT", head: ["Buy", "in", h("China"), "sell", "in", h("Europe.")], items: [
        { k: "nodes", y: 840, nodes: [
          { label: "Factory", sub: "CHINA", icon: "cn", at: "factory" },
          { label: "Buyers", sub: "EUROPE", icon: "eu", at: "Europe." },
        ] },
      ] },
      { k: "std", from: "Here's", head: ["One", h("Hong"), h("Kong"), "company", "in", "the", "middle."], items: [
        { k: "nodes", y: 760, nodes: [
          { label: "Factory", sub: "CHINA", icon: "cn", at: "Here's+0.2" },
          { label: "Buyer", sub: "EUROPE", icon: "eu", at: "Here's+0.4" },
        ], hub: { at: "Hong", label: "YOUR BRAND LTD", sub: "HONG KONG COMPANY" }, hubY: 1230 },
      ] },
      { k: "std", from: "Your", head: ["Pay", "the", "supplier", "in", h("dollars.")], items: [
        { k: "rows", at: "orders", y: 700, title: "PURCHASE ORDER · YOUR BRAND LIMITED", flag: "cn", rows: [
          { l: "Supplier · Shenzhen factory", r: "Ordered", at: "factory" },
          { l: "Payment to supplier", r: "−$12,000", rc: "red", at: "dollars." },
        ] },
        { k: "pill", at: "dollars.+0.4", y: 1130, text: "Paid in US dollars", icon: "us" },
      ] },
      { k: "std", from: "Then", head: ["Invoice", "the", "buyer", "in", h("euros.")], items: [
        { k: "rows", at: "invoices", y: 700, title: "INVOICE · YOUR BRAND LIMITED", flag: "eu", rows: [
          { l: "Buyer · Lyon, France", r: "€15,000", at: "buyer," },
          { l: "Payment received", r: "+€15,000", rc: "green", at: "euros." },
        ] },
      ] },
      { k: "statement", from: "Two", eyebrow: "THE STRUCTURE", lead: ["Two", "deals,"], big: ["one", h("company.")], bigAt: "one", sub: "Running the whole order.", subAt: "running" },
      { k: "std", from: "Luminos", head: [h("Luminos"), "sets", "it", "up,", h("remotely.")], items: [
        { k: "list", y: 760, items: [{ text: "Your Hong Kong company", at: "Hong" }, { text: "Set up 100% remotely", at: "remotely." }] },
      ] },
      { k: "cta", from: "luminoscorp.com,", line: <>Buy in China.<br />Sell in Europe.<br />{hlSpan("One company.")}</> },
    ],
  },
  /* 3 · Multi-currency */
  {
    id: "r03-currencies",
    scenes: [
      { k: "std", from: "", eyebrow: "MULTI-CURRENCY", head: ["Why", h("convert"), h("twice?")], danger: true, items: [
        { k: "rows", at: "Paid", y: 680, title: "WITHOUT A MULTI-CURRENCY ACCOUNT", rows: [
          { l: "US customer pays $5,000", r: "$ → €", rc: "red", at: "dollars," },
          { l: "Supplier invoice $5,000", r: "€ → $", rc: "red", at: "supplier" },
          { l: "Lost on conversions", r: "−€180", rc: "red", at: "twice?" },
        ] },
      ] },
      { k: "std", from: "With", head: ["One", "account,", h("several"), h("currencies.")], items: [
        { k: "chips", at: "multi-currency", y: 720, title: "MULTI-CURRENCY BUSINESS ACCOUNT", chips: [
          { code: "EUR", sym: "€", flag: "eu", at: "euros," },
          { code: "USD", sym: "$", flag: "us", at: "dollars" },
          { code: "GBP", sym: "£", flag: "uk", at: "pounds" },
        ] },
        { k: "pill", at: "transfer.", y: 1080, text: "Bank transfers in each currency", icon: "check" },
      ] },
      { k: "std", from: "Then", head: ["Dollars", "in.", h("Dollars"), h("out.")], items: [
        { k: "rows", at: "Then", y: 680, title: "USD BALANCE · YOUR BRAND LIMITED", flag: "us", rows: [
          { l: "US customer", r: "+$5,000", rc: "green", at: "customer" },
          { l: "Supplier payment", r: "−$5,000", at: "supplier" },
        ] },
        { k: "pill", at: "conversion.", y: 1080, text: "No double conversion", red: true, icon: "check", boom: true },
      ] },
      { k: "std", from: "Luminos", head: [h("Luminos"), "helps", "you", h("prepare.")], items: [
        { k: "list", y: 720, items: [{ text: "Your Hong Kong company", at: "Luminos+0.4" }, { text: "Account application prepared", at: "application." }] },
      ] },
      { k: "cta", from: "luminoscorp.com,", line: <>One company.<br />{hlSpan("Every currency")}<br />you work in.</> },
    ],
  },
  /* 4 · Offshore explained */
  {
    id: "r04-offshore",
    scenes: [
      { k: "std", from: "", eyebrow: "HONG KONG TAX", headSize: 120, head: [h("0%"), "tax", "in", "Hong", "Kong?"], items: [
        { k: "big", at: "Hong", y: 1020, icon: "hk", size: 260 },
        { k: "pill", at: "means.", y: 1320, text: "What it really means", icon: "check" },
      ] },
      { k: "std", from: "Hong#1", head: ["Only", "profits", h("from"), h("Hong"), h("Kong"), "are", "taxed."], items: [
        { k: "rows", at: "office", y: 720, title: "THE TAX OFFICE LOOKS AT", rows: [
          { l: "What your company did", r: "?", at: "did" },
          { l: "Where it did it", r: "?", at: "where." },
        ] },
      ] },
      { k: "std", from: "You", head: ["Built", "in", h("Dubai"), "for", "a", "client", "in", h("France")], items: [
        { k: "nodes", y: 800, nodes: [
          { label: "You build it", sub: "DUBAI", icon: "uae", at: "Dubai" },
          { label: "Your client", sub: "FRANCE", icon: "eu", at: "France?" },
        ] },
        { k: "pill", at: "work.", y: 1230, text: "Where was the work done?" },
      ] },
      { k: "std", from: "You#1", head: ["Bought", "in", h("China"), "sold", "in", h("Europe")], items: [
        { k: "nodes", y: 800, nodes: [
          { label: "Buy lamps", sub: "CHINA", icon: "cn", at: "lamps" },
          { label: "Sell them", sub: "EUROPE", icon: "eu", at: "Europe?" },
        ] },
        { k: "pill", at: "negotiated", y: 1230, text: "Where were the deals made?" },
      ] },
      { k: "zero", from: "If", title: ["If", "the", "profit", "is", h("offshore")], zeroAt: "exempt.", noteAt: "Filings" },
      { k: "cta", from: "luminoscorp.com,", line: <>Understand Hong Kong's<br />{hlSpan("territorial tax")}<br />before you start.</> },
    ],
  },
  /* 5 · Sell online in your company's name */
  {
    id: "r05-ecommerce",
    scenes: [
      { k: "std", from: "", eyebrow: "E-COMMERCE", head: ["Sell", "online", "in", "your", h("company's"), h("name.")], items: [
        { k: "big", at: "online,", y: 1030, icon: "shop", size: 200 },
        { k: "pill", at: "own.", y: 1300, text: "Not your own name", icon: "cross" },
      ] },
      { k: "std", from: "Picture", head: ["A", "customer", "buys", "for", h("€79.")], items: [
        { k: "rows", at: "customer", y: 680, title: "CHECKOUT · YOUR BRAND LIMITED", flag: "hk", big: { text: "€79.00" }, rows: [
          { l: "Pay by card", r: "✓ Paid", rc: "green", at: "card." },
        ] },
      ] },
      { k: "std", from: "Stripe", head: [h("Stripe"), "pays", "out", "to", "your", "company."], items: [
        { k: "rows", at: "Stripe", y: 680, title: "PAYOUT · HK BUSINESS ACCOUNT", flag: "hk", rows: [
          { l: "Sale", r: "€79.00", at: "proceeds," },
          { l: "Stripe fees", r: "− fees", rc: "red", at: "fees," },
          { l: "Paid out to YOUR BRAND LIMITED", r: "✓", rc: "green", at: "account." },
        ] },
      ] },
      { k: "std", from: "account.+0.3", head: ["All", "in", "your", h("company's"), h("name.")], items: [
        { k: "list", y: 720, items: [{ text: "Your store", at: "store," }, { text: "Your invoices", at: "invoices," }, { text: "Your payouts", at: "payouts:" }] },
        { k: "pill", at: "Hong", y: 1180, text: "YOUR BRAND LIMITED · Hong Kong", red: true, icon: "check" },
      ] },
      { k: "std", from: "Luminos", head: [h("Luminos"), "sets", "it", "up."], items: [
        { k: "list", y: 720, items: [{ text: "Hong Kong company set up", at: "sets" }, { text: "Help with your account application", at: "helps" }] },
      ] },
      { k: "cta", from: "luminoscorp.com,", line: <>Sell online<br />{hlSpan("in your company's name")}<br />from Hong Kong.</> },
    ],
  },
  /* 6 · Card payments without a store */
  {
    id: "r06-payment-links",
    scenes: [
      { k: "std", from: "", eyebrow: "PAYMENT LINKS", head: ["No", "online", h("store?")], head2: { at: "still", words: ["Take", h("cards"), "anyway."] }, items: [
        { k: "big", at: "card", y: 1080, icon: "card", size: 220 },
      ] },
      { k: "std", from: "You#1", head: ["Quote", "a", "website:", h("€1,200.")], items: [
        { k: "rows", at: "quote", y: 680, title: "QUOTE · WEBSITE DESIGN", rows: [
          { l: "Project total", r: "€1,200", at: "hundred" },
          { l: "30% deposit", r: "€360", at: "deposit," },
        ] },
        { k: "notif", at: "link", y: 1000, icon: "link", label: "STRIPE · PAYMENT LINK", text: "Deposit · €360 · Pay by card", labelColor: "#635BFF", from: "bottom" },
        { k: "pill", at: "email", y: 1300, text: "Sent by email or WhatsApp", icon: "chat" },
      ] },
      { k: "std", from: "Your", head: ["Your", "client", h("pays"), h("by"), h("card.")], items: [
        { k: "rows", at: "opens", y: 680, title: "PAYMENT LINK · YOUR BRAND LIMITED", flag: "hk", big: { text: "€360.00" }, rows: [
          { l: "Pay by card", r: "✓ Paid", rc: "green", at: "pays" },
        ] },
        { k: "pill", at: "That's", y: 1100, text: "That's it", red: true, icon: "check", boom: true },
      ] },
      { k: "std", from: "With", head: ["Apply", "for", h("Stripe"), "in", "your", "company's", "name."], items: [
        { k: "cert", at: "company", y: 740, title: "COMPANY DOCUMENTS", big: "YOUR BRAND\nLIMITED", sub: "Provided by Luminos", seal: "documents." },
      ] },
      { k: "cta", from: "luminoscorp.com,", line: <>Get paid by card,<br />{hlSpan("no store needed.")}</> },
    ],
  },
  /* 7 · Pay suppliers in their currency + team cards */
  {
    id: "r07-suppliers-cards",
    scenes: [
      { k: "std", from: "", eyebrow: "PAYING SUPPLIERS", head: ["Pay", "suppliers", "in", h("their"), h("currency.")], items: [
        { k: "notif", at: "supplier", y: 720, icon: "cn", label: "SUPPLIER · INVOICE #2208", text: "Payment due: 860 USD", labelColor: "#59667B" },
        { k: "pill", at: "Easy.", y: 1000, text: "Easy.", red: true, icon: "check" },
      ] },
      { k: "std", from: "With", head: ["One", h("multi-currency"), "account."], items: [
        { k: "rows", at: "Airwallex", y: 680, title: "AIRWALLEX · YOUR BRAND LIMITED", flag: "hk", rows: [
          { l: "Supplier transfer", r: "−860 USD", at: "invoice" },
          { l: "Paid from", r: "YOUR BRAND LTD", at: "company." },
        ] },
        { k: "pill", at: "dollars,", y: 1080, text: "Paid in US dollars", icon: "us" },
      ] },
      { k: "std", from: "Need", head: ["Cards", "for", "your", h("team.")], items: [
        { k: "rows", at: "Give", y: 680, title: "TEAM VISA CARDS", rows: [
          { l: "Visa ···· 0826 · physical", r: "Limit $2,000", at: "physical" },
          { l: "Visa ···· 4417 · virtual", r: "Limit $500", at: "virtual" },
          { l: "A limit on each card", r: ok, rc: "green", at: "limit" },
        ] },
      ] },
      { k: "std", from: "Luminos", head: [h("Luminos"), "helps", "you", "choose."], items: [
        { k: "list", y: 720, items: [{ text: "The right account for you", at: "choose" }, { text: "Application prepared", at: "prepare" }] },
      ] },
      { k: "cta", from: "luminoscorp.com,", line: <>Pay suppliers<br />{hlSpan("in their currency")}<br />from Hong Kong.</> },
    ],
  },
  /* 8 · UK client pays in pounds */
  {
    id: "r08-uk-pounds",
    scenes: [
      { k: "std", from: "", eyebrow: "CLIENTS IN THE UK", head: ["Your", "client", "is", "in", "the", h("UK.")], items: [
        { k: "big", at: "UK.", y: 900, icon: "uk", size: 220 },
        { k: "notif", at: "pounds,", y: 1120, icon: "user", label: "CLIENT · LONDON", text: "Can I pay in pounds, by bank transfer?", labelColor: "#59667B", from: "bottom" },
      ] },
      { k: "std", from: "With", head: [h("Wise"), h("Business:"), "local", "GBP", "details."], items: [
        { k: "rows", at: "Wise", y: 700, title: "WISE BUSINESS · YOUR BRAND LIMITED", flag: "uk", rows: [
          { l: "Local account details", r: "GBP · UK", at: "GBP" },
          { l: "Company", r: "Hong Kong", at: "details." },
        ] },
      ] },
      { k: "std", from: "details.+0.3", head: ["Invoice", "in", h("pounds.")], items: [
        { k: "rows", at: "invoice", y: 680, title: "INVOICE #1042 · YOUR BRAND LIMITED", flag: "uk", big: { text: "£2,000" }, rows: [
          { l: "Incoming UK transfer", r: "+£2,000", rc: "green", at: "pays" },
        ] },
        { k: "pill", at: "normal", y: 1100, text: "Like a normal UK transfer", icon: "check" },
      ] },
      { k: "std", from: "Then", head: ["Convert", "only", "what", "you", h("need.")], items: [
        { k: "rows", at: "convert", y: 680, title: "CONVERT", rows: [
          { l: "£800 → USD", r: "Next invoice", at: "need," },
          { l: "The rest stays in GBP", r: "£1,200", at: "invoice." },
        ] },
      ] },
      { k: "std", from: "Luminos", head: [h("Luminos"), "prepares", "it", "with", "you."], items: [
        { k: "list", y: 720, items: [{ text: "Your Hong Kong company", at: "Luminos+0.4" }, { text: "Account application prepared", at: "application." }] },
      ] },
      { k: "cta", from: "luminoscorp.com,", line: <>International clients,<br />{hlSpan("without the headache.")}</> },
    ],
  },
  /* 9 · Four steps */
  {
    id: "r09-four-steps",
    scenes: [
      { k: "std", from: "", eyebrow: "HOW IT WORKS", head: ["A", "Hong", "Kong", "company", "from", h("home?")], items: [
        { k: "big", at: "Hong", y: 1000, icon: "hk", size: 240 },
        { k: "pill", at: "Four", y: 1280, text: "4 steps", red: true, size: 56 },
      ] },
      { k: "std", from: "One", head: ["Four", h("steps.")], items: [
        { k: "steps", y: 620, steps: [
          { text: "Tell us about your business", at: "One" },
          { text: "Names, ID, proof of address", at: "Two" },
          { text: "We prepare, you sign, we file", at: "Three" },
          { text: "Download your documents", at: "Four" },
        ] },
      ] },
      { k: "std", from: "Then", head: ["Then,", "your", h("business"), h("account.")], items: [
        { k: "list", y: 720, items: [{ text: "Certificate & articles in your portal", at: "Then" }, { text: "Help with your business account", at: "account." }] },
      ] },
      { k: "cta", from: "luminoscorp.com,", line: <>Four steps.<br />{hlSpan("From home.")}</> },
    ],
  },
  /* 10 · Company kit */
  {
    id: "r10-company-kit",
    scenes: [
      { k: "std", from: "", eyebrow: "PROOF OF COMPANY", head: ["Proof", "of", "your", h("company?")], items: [
        { k: "notif", at: "distributor", y: 760, icon: "shop", label: "DISTRIBUTOR · NEW CONTRACT", text: "Please send proof of your company." },
        { k: "notif", at: "bank", y: 980, icon: "bank", label: "BANK · VERIFICATION", text: "Confirm your registered company name." },
        { k: "pill", at: "send?", y: 1240, text: "What do you send?" },
      ] },
      { k: "std", from: "Your#2", head: ["Your", h("company"), h("kit.")], items: [
        { k: "cert", at: "Certificate", y: 680, title: "CERTIFICATE OF INCORPORATION", big: "YOUR BRAND\nLIMITED", sub: "Issued by the Companies Registry", seal: "Registry." },
      ] },
      { k: "std", from: "Your#1", head: ["Every", h("document"), "you", "need."], items: [
        { k: "rows", at: "Articles", y: 680, title: "YOUR COMPANY KIT", flag: "hk", rows: [
          { l: "Certificate of Incorporation", r: ok, at: "Articles" },
          { l: "Articles of Association", r: ok, at: "Association," },
          { l: "Business Registration Certificate", r: ok, at: "Registration" },
        ] },
      ] },
      { k: "std", from: "Real", head: ["Real", "documents,", "a", h("real"), h("company.")], items: [
        { k: "notif", at: "Luminos", y: 720, icon: "folder", label: "CLIENT PORTAL", text: "All your company documents, in one place.", labelColor: "#1E8E5A" },
      ] },
      { k: "cta", from: "luminoscorp.com,", line: <>Real documents<br />for {hlSpan("a real company.")}</> },
    ],
  },
  /* 11 · Business account */
  {
    id: "r11-business-account",
    scenes: [
      { k: "std", from: "", eyebrow: "BUSINESS ACCOUNTS", head: ["A", h("business"), h("account"), "for", "your", "company?"], items: [
        { k: "big", at: "account", y: 1000, icon: "red", size: 200 },
        { k: "pill", at: "prepare", y: 1260, text: "Here's how we prepare it" },
      ] },
      { k: "std", from: "First,", head: ["Three", h("steps.")], items: [
        { k: "steps", y: 620, steps: [
          { text: "Who pays you, who you pay, which currencies", at: "First," },
          { text: "Gather the documents requested", at: "Second," },
          { text: "Choose an option, prepare the application", at: "Third," },
        ] },
      ] },
      { k: "std", from: "The#3", head: ["The", "provider", h("decides.")], items: [
        { k: "notif", at: "reviews", y: 700, icon: "bank", label: "PROVIDER · REVIEW", text: "Application under review", labelColor: "#59667B" },
        { k: "pill", at: "Prepared", y: 1000, text: "Prepared right, from the start", red: true, icon: "check", boom: true },
      ] },
      { k: "cta", from: "luminoscorp.com,", line: <>Your business account,<br />{hlSpan("prepared right.")}</> },
    ],
  },
  /* 12 · Do you need to travel? */
  {
    id: "r12-travel",
    scenes: [
      { k: "std", from: "", eyebrow: "FAQ", head: ["Fly", "to", h("Hong"), h("Kong?")], items: [
        { k: "big", at: "fly", y: 1000, icon: "plane", size: 220 },
      ] },
      { k: "statement", from: "No.", eyebrow: "COMPANY FORMATION", lead: ["No."], big: [h("100%"), h("remote.")], bigAt: "hundred", sub: "You sign online. We file.", subAt: "sign" },
      { k: "std", from: "you.+0.3", head: ["Business", "account:", "it", h("depends.")], items: [
        { k: "notif", at: "bank:", y: 700, icon: "bank", label: "SOME BANKS MAY ASK", text: "An interview or an in-person visit", labelColor: "#59667B" },
        { k: "pill", at: "expect", y: 1000, text: "We tell you what to expect", icon: "check" },
      ] },
      { k: "std", from: "Your", head: ["From", h("wherever"), h("you"), h("are.")], items: [
        { k: "nodes", y: 800, nodes: [
          { label: "Paris", sub: "FOUNDER", icon: "eu", at: "Your" },
          { label: "Dubai", sub: "FOUNDER", icon: "uae", at: "Hong" },
          { label: "New York", sub: "FOUNDER", icon: "us", at: "wherever" },
        ] },
      ] },
      { k: "cta", from: "luminoscorp.com,", line: <>Your Hong Kong company,<br />{hlSpan("no flight needed.")}</> },
    ],
  },
  /* 13 · Documents */
  {
    id: "r13-documents",
    scenes: [
      { k: "std", from: "", eyebrow: "DOCUMENTS", head: ["What", "do", "you", h("need?")], items: [
        { k: "big", at: "open", y: 980, icon: "doc", size: 200 },
        { k: "pill", at: "Less", y: 1250, text: "Less than you think", red: true, icon: "check" },
      ] },
      { k: "std", from: "A#1", head: ["Your", h("checklist.")], items: [
        { k: "rows", at: "valid", y: 620, title: "TO PREPARE", rows: [
          { l: "Valid ID", r: ok, at: "ID." },
          { l: "Recent proof of address", r: ok, at: "address." },
          { l: "Three company names", r: ok, at: "names" },
          { l: "Business & people involved", r: ok, at: "details" },
        ] },
      ] },
      { k: "std", from: "We", head: ["We", "confirm", "the", h("list.")], items: [
        { k: "notif", at: "Upload", y: 700, icon: "folder", label: "CLIENT PORTAL · UPLOAD", text: "ID, proof of address, names ✓", labelColor: "#1E8E5A" },
        { k: "pill", at: "take", y: 1000, text: "We take it from there", red: true, icon: "check" },
      ] },
      { k: "cta", from: "luminoscorp.com,", line: <>Four documents.<br />{hlSpan("One company.")}</> },
    ],
  },
  /* 14 · Every year */
  {
    id: "r14-every-year",
    scenes: [
      { k: "std", from: "", eyebrow: "EVERY YEAR", head: ["What", "happens", "every", h("year?")], items: [
        { k: "cert", at: "Your", y: 700, title: "CERTIFICATE OF INCORPORATION", big: "YOUR BRAND\nLIMITED", sub: "Hong Kong · Companies Registry" },
      ] },
      { k: "std", from: "There's", head: ["Every", h("year:")], items: [
        { k: "rows", at: "There's", y: 600, title: "TO RENEW EACH YEAR", flag: "hk", rows: [
          { l: "Annual return", r: "File", at: "return" },
          { l: "Business registration", r: "Renew", at: "registration" },
          { l: "Registered address", r: "Keep", at: "address" },
          { l: "Company secretary", r: "Keep", at: "secretary" },
        ] },
      ] },
      { k: "std", from: "With", head: [h("Luminos"), "handles", "the", h("renewals.")], items: [
        { k: "list", y: 720, items: [{ text: "Renewal filings handled", at: "handle" }, { text: "Tracked in your portal", at: "track" }] },
        { k: "pill", at: "Accounting", y: 1080, text: "Accounting & tax advice: scoped separately", size: 30 },
      ] },
      { k: "std", from: "You#1", head: ["You", "focus", "on", "your", h("business.")], items: [
        { k: "pill", at: "focus", y: 900, text: "We handle the renewals", red: true, icon: "check" },
      ] },
      { k: "cta", from: "luminoscorp.com,", line: <>Your company,<br />{hlSpan("kept up to date")}<br />every year.</> },
    ],
  },
  /* 15 · Mainland China */
  {
    id: "r15-mainland-china",
    scenes: [
      { k: "std", from: "", eyebrow: "MAINLAND CHINA", head: ["Your", "next", "chapter", "in", h("China?")], items: [
        { k: "big", at: "China?", y: 1020, icon: "cn", size: 260 },
      ] },
      { k: "std", from: "Opening", head: ["A", h("different"), h("project.")], items: [
        { k: "rows", at: "Opening", y: 620, title: "MAINLAND CHINA", flag: "cn", rows: [
          { l: "City", r: "Depends on activity", at: "city" },
          { l: "Structure", r: "Depends on activity", at: "structure" },
        ] },
      ] },
      { k: "std", from: "Tell", head: ["Tell", "us", "what", "you", "want", "to", h("build.")], items: [
        { k: "list", y: 720, items: [{ text: "What you want to build", at: "build," }, { text: "With whom", at: "whom," }, { text: "And where", at: "where." }] },
        { k: "pill", at: "quote.", y: 1110, text: "A tailored quote", red: true, icon: "check" },
      ] },
      { k: "std", from: "Hong", head: [h("Hong"), h("Kong"), "+", h("China.")], items: [
        { k: "nodes", y: 760, nodes: [
          { label: "Hong Kong", sub: "SELL TO THE WORLD", icon: "hk", at: "Hong" },
          { label: "Mainland", sub: "ON THE GROUND", icon: "cn", at: "Mainland" },
        ] },
      ] },
      { k: "cta", from: "luminoscorp.com,", line: <>Hong Kong and China,<br />{hlSpan("one team.")}</> },
    ],
  },
];

export const REELS6: ReelSpec[] = SPECS.map((s) => ({ ...s, words: WORDS6[s.id] ?? [] }));
