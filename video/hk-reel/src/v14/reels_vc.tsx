import React from "react";
import { hlSpan, ReelSpec, SceneSpec } from "./spec";
import { WORDS_VC } from "./words_vc";

/* Dec 21: vertical reels cut from the long YouTube videos (same VO), rebuilt full-screen in the lot F style. */
const h = (w: string) => ({ w, hl: true });
const cta = (line: React.ReactNode): SceneSpec => ({ k: "cta", from: "Comment", url: "Comment", wa: "HK.", line });

export const SPECS_VC: Omit<ReelSpec, "words">[] = [
  /* vc14 · Stripe */
  {
    id: "vc14",
    scenes: [
      { k: "std", from: "", eyebrow: "SELL ONLINE · STRIPE", head: [h("Stripe"), "with", "a", "Hong Kong", "company?"], items: [
        { k: "pill", at: "apply", y: 820, text: "Apply as a Hong Kong business", icon: "hk" },
      ] },
      { k: "std", from: "Card", head: ["Get", "paid", h("worldwide.")], items: [
        { k: "rows", at: "Card", y: 720, title: "STRIPE · YOUR CO. LIMITED", flag: "hk", rows: [
          { l: "Card payments", r: "✓", rc: "green", at: "Card" },
          { l: "Apple Pay · Google Pay", r: "✓", rc: "green", at: "Apple" },
          { l: "Subscriptions", r: "✓", rc: "green", at: "subscriptions." },
        ] },
      ] },
      { k: "std", from: "But", head: ["Stripe", h("reviews"), "every", "application."], items: [
        { k: "list", y: 760, items: [
          { text: "Company documents", at: "documents," },
          { text: "A working website", at: "website," },
          { text: "A HK bank account in the company's name", at: "bank" },
        ] },
      ] },
      { k: "media", from: "If", src: "yt/wall1.mp4", head: ["Running", "it", "from", h("abroad?")], label: "The Luminos team", pill: { at: "read", text: "Read their requirements first" } },
      cta(<>Sell online.<br />{hlSpan("As a company.")}</>),
    ],
  },
  /* vc01 · documents */
  {
    id: "vc01",
    scenes: [
      { k: "std", from: "", eyebrow: "HONG KONG COMPANY", head: ["What", h("documents"), "do", "you", "need?"], items: [
        { k: "pill", at: "director", y: 840, text: "Each director & shareholder", icon: "user" },
      ] },
      { k: "std", from: "One:", head: ["1.", "Your", h("passport.")], items: [
        { k: "notif", at: "passport.", y: 760, icon: "doc", label: "PASSPORT", text: "Clear colour scan, all 4 corners visible" },
      ] },
      { k: "std", from: "Two:", head: ["2.", "Proof", "of", h("address.")], items: [
        { k: "notif", at: "address,", y: 760, icon: "home", label: "LESS THAN 3 MONTHS OLD", text: "Bank statement or utility bill" },
      ] },
      { k: "std", from: "Three:", head: ["3.", "About", "your", h("business.")], items: [
        { k: "list", y: 760, items: [
          { text: "What you sell", at: "sell," },
          { text: "Who you sell to", at: "to," },
          { text: "Where your suppliers are", at: "suppliers" },
        ] },
      ] },
      { k: "media", from: "And", src: "yt/staff_box.mp4", head: ["Then,", "three", h("choices.")], label: "The Luminos team", pill: { at: "name,", text: "Name · Shares · Director" } },
      { k: "std", from: "You", head: ["You", "can", "be", h("alone.")], items: [
        { k: "pill", at: "person", y: 800, text: "1 person: director + shareholder", icon: "check" },
        { k: "pill", at: "minimum", y: 960, text: "No minimum capital", icon: "check" },
      ] },
      { k: "media", from: "That's", src: "yt/staff_docs.mp4", head: [h("That's"), h("all.")], label: "The Luminos team", pill: { at: "missing", text: "Something missing? We tell you." } },
      cta(<>Your Hong Kong company.<br />{hlSpan("Documents ready.")}</>),
    ],
  },
  /* vc02 · how long */
  {
    id: "vc02",
    scenes: [
      { k: "std", from: "", eyebrow: "HONG KONG COMPANY", head: ["How", "long", "does", "it", h("take?")], items: [] },
      { k: "std", from: "The", head: ["The", "Registry:", h("about"), h("an"), h("hour.")], items: [
        { k: "bignum", at: "hour.", y: 820, n: "~1h", text: "Simple electronic application" },
      ] },
      { k: "std", from: "In", head: ["It", "depends", "on", h("your"), h("file.")], items: [
        { k: "steps", y: 760, steps: [
          { text: "Prepare the documents", at: "preparing" },
          { text: "Check them", at: "checking" },
          { text: "Sign", at: "signing." },
        ] },
      ] },
      { k: "media", from: "When", src: "yt/staff_box.mp4", start: 2, head: ["Often", "just", h("a"), h("few"), h("days.")], label: "The Luminos team", pill: { at: "Company", text: "“Company opened in five days.”" } },
      { k: "std", from: "We", head: ["Follow", "every", h("stage"), "live."], items: [
        { k: "pill", at: "portal.", y: 840, text: "In your client portal", icon: "check" },
      ] },
      { k: "std", from: "Just", head: ["The", h("bank"), h("account"), "is", "a", "separate", "step."], items: [
        { k: "pill", at: "bank.", y: 900, text: "Timeline decided by the bank", icon: "bank" },
      ] },
      cta(<>Open your company.<br />{hlSpan("In just a few days.")}</>),
    ],
  },
  /* vc03 · every year */
  {
    id: "vc03",
    scenes: [
      { k: "std", from: "", eyebrow: "AFTER YEAR ONE", head: ["And", "after", "the", "first", h("year?")], items: [] },
      { k: "std", from: "the", head: ["Your", h("yearly"), "obligations"], items: [
        { k: "list", y: 760, items: [
          { text: "Annual return", at: "annual" },
          { text: "Business registration renewal", at: "registration" },
          { text: "Accounts + audit", at: "audit," },
          { text: "Profits tax return", at: "profits" },
        ] },
      ] },
      { k: "media", from: "It", src: "yt/office_tour.mp4", start: 2, head: ["You're", h("not"), h("alone.")], label: "Luminos office · Guangzhou", pill: { at: "renews", text: "Renewal + every deadline handled" } },
      { k: "std", from: "No", head: ["No", "surprises.", h("No"), h("fines.")], items: [] },
      cta(<>Your company,<br />{hlSpan("renewed every year.")}</>),
    ],
  },
  /* vc04 · where 0% comes from */
  {
    id: "vc04",
    scenes: [
      { k: "std", from: "", eyebrow: "HONG KONG TAX", head: ["A", h("territorial"), "tax", "system."], items: [] },
      { k: "std", from: "That", head: ["One", "simple", h("rule.")], items: [
        { k: "nodes", y: 760, nodes: [
          { label: "From HK", sub: "TAXED", icon: "hk", at: "taxes" },
          { label: "From outside", sub: "OFFSHORE", icon: "globe", at: "outside" },
        ] },
        { k: "pill", at: "not", y: 1150, text: "Offshore profits: not taxed", icon: "check" },
      ] },
      { k: "zero", from: "That's", title: ["Where", "the", h("0%"), "comes", "from"], zeroAt: "0%", noteAt: "loophole." },
      { k: "std", from: "So", head: ["What's", h("true.")], items: [
        { k: "list", y: 760, items: [
          { text: "No VAT, no sales tax", at: "VAT," },
          { text: "No capital gains tax", at: "capital" },
          { text: "No withholding tax on dividends", at: "withholding" },
          { text: "0% on offshore profits*", at: "0%" },
        ] },
        { k: "pill", at: "if", y: 1220, text: "*If the offshore conditions are met", icon: "check", size: 32 },
      ] },
      { k: "media", from: "top-0.2", src: "yt/office_tour.mp4", start: 15, head: ["Stable.", h("International.")], label: "Luminos office · Guangzhou", pill: { at: "respected", text: "Respected worldwide" } },
      cta(<>Hong Kong.<br />{hlSpan("Clear rules.")}</>),
    ],
  },
  /* vc05 · 0% what's false */
  {
    id: "vc05",
    scenes: [
      { k: "std", from: "", eyebrow: "HONG KONG TAX", head: [h("0%"), "tax:", "what's", h("false.")], items: [] },
      { k: "std", from: "First:", danger: true, head: ["\"0%", "is", h("automatic.\"")], items: [
        { k: "pill", at: "isn't.", y: 720, text: "False", red: true, icon: "cross" },
        { k: "list", y: 880, items: [
          { text: "Declare your profits every year", at: "declare" },
          { text: "Claim offshore status", at: "claim" },
          { text: "The tax office can ask questions", at: "questions." },
        ] },
      ] },
      { k: "std", from: "Second:", danger: true, head: ["\"No", h("accounting"), "needed.\""], items: [
        { k: "pill", at: "Wrong.", y: 720, text: "Wrong", red: true, icon: "cross" },
        { k: "list", y: 880, items: [
          { text: "Books kept", at: "books," },
          { text: "Accounts audited every year", at: "audited" },
        ] },
      ] },
      { k: "std", from: "Third:", danger: true, head: ["Business", "in", "HK", "=", h("still"), h("0%?")], items: [
        { k: "pill", at: "No.", y: 720, text: "No: it's onshore", red: true, icon: "cross" },
        { k: "rows", at: "pay", y: 880, title: "PROFITS TAX · ONSHORE", flag: "hk", rows: [
          { l: "First HK$2M of profit", r: "8.25%", at: "8.25%" },
          { l: "Above", r: "16.5%", at: "16.5%" },
        ] },
      ] },
      { k: "media", from: "Still#1", src: "yt/wall1.mp4", head: ["Still", "one", "of", "the", h("lowest"), "in", "the", "world."], label: "The Luminos team" },
      cta(<>0%, done right.<br />{hlSpan("With Luminos.")}</>),
    ],
  },
  /* vc06 · what the bank asks */
  {
    id: "vc06",
    scenes: [
      { k: "std", from: "", eyebrow: "BUSINESS ACCOUNT", head: ["What", "the", h("bank"), h("asks")], items: [
        { k: "list", y: 700, items: [
          { text: "Who are you?", at: "Who" },
          { text: "What does your company really do?", at: "What" },
          { text: "Your clients and suppliers?", at: "clients," },
          { text: "Where does the money come from?", at: "money" },
          { text: "How much each month?", at: "month?" },
        ] },
      ] },
      { k: "media", from: "It's", src: "yt/wall2.mp4", head: ["Not", "personal.", h("The"), h("law.")], label: "The Luminos team", pill: { at: "know", text: "Every bank must know its clients" } },
      { k: "std", from: "So,", head: ["Prepare", "a", h("clean"), h("file.")], items: [
        { k: "list", y: 700, items: [
          { text: "Certificate, BR, articles", at: "certificate" },
          { text: "Passport + proof of address", at: "passport," },
          { text: "Business description + website", at: "description" },
        ] },
      ] },
      { k: "media", from: "And", src: "yt/staff_box.mp4", head: ["Show", h("real"), h("activity.")], label: "The Luminos team", pill: { at: "contract,", text: "Contract · Invoice · Order" } },
      cta(<>A clean file.<br />{hlSpan("A faster answer.")}</>),
    ],
  },
  /* vc07 · why banks reject */
  {
    id: "vc07",
    scenes: [
      { k: "std", from: "", eyebrow: "BUSINESS ACCOUNT", head: ["Why", "banks", h("reject"), "files"], items: [] },
      { k: "std", from: "A", danger: true, head: ["The", h("mistakes.")], items: [
        { k: "strikes", y: 700, items: [
          { text: "\"Trading\" with no details", at: "vague" },
          { text: "A plan that doesn't match", at: "plan" },
          { text: "No website, no contracts", at: "website," },
          { text: "Hiding a country or partner", at: "hiding" },
        ] },
      ] },
      { k: "media", from: "Banks", src: "yt/staff_docs.mp4", head: ["Banks", "reject", "files", "they", h("don't"), h("understand.")], label: "The Luminos team" },
      cta(<>Build a file<br />{hlSpan("the bank understands.")}</>),
    ],
  },
  /* vc08 · HK vs Dubai, UK, Singapore */
  {
    id: "vc08",
    scenes: [
      { k: "std", from: "", eyebrow: "HK · DUBAI · UK · SINGAPORE", head: ["Which", "company", "is", h("right"), h("for you?")], items: [
        { k: "rows", at: "Territorial", y: 760, title: "HONG KONG", flag: "hk", rows: [
          { l: "Offshore profits*", r: "0%", rc: "green", at: "0%," },
          { l: "Onshore, first HK$2M", r: "8.25%", at: "8.25%" },
          { l: "VAT / sales tax", r: "None", rc: "green", at: "VAT." },
          { l: "Local director", r: "Not needed", rc: "green", at: "local" },
        ] },
        { k: "pill", at: "met.", y: 1250, text: "*If the offshore conditions are met", icon: "check", size: 30 },
      ] },
      { k: "std", from: "So", head: ["Who", "should", h("choose"), h("what?")], items: [
        { k: "rows", at: "Dubai.", y: 720, title: "IT DEPENDS ON YOU", rows: [
          { l: "Moving to the Middle East", r: "Dubai", at: "Dubai." },
          { l: "Clients + team in the UK", r: "UK", at: "UK." },
          { l: "Big team inside Asia", r: "Singapore", at: "Singapore." },
        ] },
      ] },
      { k: "media", from: "And", src: "yt/office_tour.mp4", start: 20, head: ["Selling", "worldwide?", h("Hong"), h("Kong.")], label: "Luminos office · Guangzhou", pill: { at: "simplest", text: "Often the simplest choice" } },
      cta(<>The right company.<br />{hlSpan("For your business.")}</>),
    ],
  },
  /* vc09 · your base in Asia */
  {
    id: "vc09",
    scenes: [
      { k: "std", from: "", eyebrow: "LUMINOS · YOUR BASE IN ASIA", head: ["A", h("Hong"), h("Kong"), h("company.")], items: [
        { k: "list", y: 720, items: [
          { text: "Set up remotely", at: "remotely," },
          { text: "Invoice clients worldwide", at: "invoice" },
          { text: "Pay suppliers in China", at: "suppliers" },
          { text: "USD · EUR · CNY account", at: "dollars," },
          { text: "0% on offshore profits*", at: "0%," },
        ] },
      ] },
      { k: "media", from: "If", src: "yt5/tax-office-hall.mp4", head: ["A", "company", "in", h("mainland"), h("China.")], label: "Tax office · Guangzhou" },
      { k: "media", from: "We", src: "yt5/tax-office-street.mp4", head: ["Tax", "registration,", "audit,", h("renewal.")], label: "Luminos team · Guangzhou", pill: { at: "registration,", text: "Year after year" } },
      { k: "std", from: "And", head: [h("China"), h("visas.")], items: [
        { k: "list", y: 720, items: [
          { text: "Business visa", at: "business" },
          { text: "Tourist visa", at: "tourist" },
          { text: "Family visit", at: "family" },
          { text: "Documents checked with you", at: "check" },
        ] },
      ] },
      { k: "media", from: "Your", src: "yt5/visa-client-support.mp4", loop: 2.9, head: ["Followed", "on", h("WhatsApp.")], label: "Luminos team · Guangzhou" },
      cta(<>Your base<br />{hlSpan("in Asia.")}</>),
    ],
  },
  /* vc10 · Chinese supplier: check 1 */
  {
    id: "vc10",
    scenes: [
      { k: "std", from: "", eyebrow: "BUYING FROM CHINA", head: ["Found", "the", h("perfect"), h("supplier?")], items: [
        { k: "list", y: 720, items: [
          { text: "Great price", at: "price," },
          { text: "Fast replies", at: "fast" },
          { text: "Beautiful photos", at: "photos." },
        ] },
      ] },
      { k: "std", from: "But", danger: true, head: ["Check", h("before"), "you", "pay."], items: [
        { k: "bignum", at: "seven", y: 760, n: "7", text: "checks that can save your business" },
      ] },
      { k: "std", from: "Check", head: ["Is", "the", "company", h("real?")], items: [
        { k: "notif", at: "license,", y: 720, icon: "doc", label: "BUSINESS LICENSE · 营业执照", text: "18-character unified social credit code" },
        { k: "pill", at: "search", y: 1040, text: "Search it on the official register", icon: "check" },
      ] },
      { k: "media", from: "Make", src: "yt5/business-licence-v2.jpg", head: ["Three", "names,", h("one"), h("company.")], label: "Business licence · China", pill: { at: "contract,", text: "Licence = contract = bank account" } },
      cta(<>Buy from China.<br />{hlSpan("Safely.")}</>),
    ],
  },
  /* vc11 · pay a supplier safely */
  {
    id: "vc11",
    scenes: [
      { k: "std", from: "", eyebrow: "BUYING FROM CHINA", head: ["Pay", "your", "supplier", h("safely.")], items: [
        { k: "pill", at: "Never", y: 760, text: "Never 100% upfront", red: true, icon: "cross" },
        { k: "split", y: 920, at: "common", left: { title: "DEPOSIT", rows: [{ text: "30%", at: "30%" }] }, right: { title: "AFTER INSPECTION", at: "70%", rows: [{ text: "70%", at: "70%" }] } },
      ] },
      { k: "std", from: "Always", head: ["Pay", "the", h("company's"), "own", "account."], items: [
        { k: "pill", at: "never", y: 760, text: "Never a personal account", icon: "cross" },
      ] },
      { k: "std", from: "And", danger: true, head: ["\"Our", "bank", "details", h("changed\"?")], items: [
        { k: "notif", at: "email", y: 720, icon: "alert", label: "NEW EMAIL", text: "Our bank details have changed…", boom: true },
        { k: "pill", at: "Call", y: 1000, text: "Stop. Call your supplier first.", red: true, icon: "cross" },
      ] },
      { k: "media", from: "This", src: "yt/wall2.mp4", head: ["One", "of", "the", h("most"), h("common"), h("scams.")], label: "The Luminos team" },
      cta(<>Pay suppliers.<br />{hlSpan("Safely.")}</>),
    ],
  },
  /* vc12 · year one: mistake 1 */
  {
    id: "vc12",
    scenes: [
      { k: "media", from: "", src: "yt/staff_box.mp4", head: ["You've", "opened", "your", h("HK"), h("company.")], label: "The Luminos team" },
      { k: "std", from: "Now,", danger: true, head: ["Year", "one:", "where", "people", h("make"), h("mistakes.")], items: [
        { k: "bignum", at: "ten", y: 760, n: "10", text: "mistakes we see the most" },
      ] },
      { k: "std", from: "Mistake", danger: true, head: ["#1:", h("mixing"), "personal", "and", "business", "money."], items: [
        { k: "split", y: 760, at: "company", left: { title: "PERSONAL", rows: [{ text: "Your rent", at: "rent" }] }, right: { title: "COMPANY ACCOUNT", at: "company", rows: [{ text: "Business only", at: "only" }, { text: "Client payments", at: "client" }] } },
      ] },
      { k: "std", from: "makes", head: ["Messy", "accounts.", h("Weaker"), h("offshore"), h("claim.")], items: [
        { k: "pill", at: "harder", y: 820, text: "Much harder to defend", red: true, icon: "cross" },
      ] },
      cta(<>Year one,<br />{hlSpan("done right.")}</>),
    ],
  },
  /* vc13 · no tax ≠ no accounts */
  {
    id: "vc13",
    scenes: [
      { k: "std", from: "", eyebrow: "HONG KONG COMPANY · YEAR ONE", head: ["No", "tax", "≠", h("no"), h("accounts.")], items: [
        { k: "list", y: 760, items: [
          { text: "Proper accounts", at: "proper" },
          { text: "Audited every year", at: "audited" },
          { text: "By a Hong Kong auditor", at: "auditor." },
        ] },
      ] },
      { k: "media", from: "The", src: "yt/staff_book.mp4", head: ["The", h("audit"), "supports", "your", "tax", "return."], label: "The Luminos team" },
      { k: "std", from: "Mistake", danger: true, head: ["Ignoring", "your", h("first"), h("tax"), h("return.")], items: [
        { k: "notif", at: "sends", y: 720, icon: "calendar", label: "TAX OFFICE (IRD)", text: "Profits tax return: about 18 months after you start" },
        { k: "pill", at: "estimate", y: 1000, text: "No answer? They estimate your tax", red: true, icon: "cross" },
      ] },
      cta(<>Accounts, audit, tax return.<br />{hlSpan("Handled.")}</>),
    ],
  },
  /* vc15 · PayPal, Shopify, Amazon */
  {
    id: "vc15",
    scenes: [
      { k: "std", from: "", eyebrow: "SELL ONLINE · PAYPAL", head: [h("PayPal"), "with", "a", "Hong Kong", "company"], items: [
        { k: "list", y: 760, items: [
          { text: "Business account, exact company name", at: "Open" },
          { text: "Invoices or PayPal at checkout", at: "invoices," },
          { text: "Withdraw to your company account", at: "withdraw" },
        ] },
      ] },
      { k: "std", from: "Shopify.", head: [h("Shopify:"), "your", "store,", "your", "brand."], items: [
        { k: "pill", at: "seller", y: 760, text: "Your HK company = the seller", icon: "shop" },
        { k: "pill", at: "Connect", y: 920, text: "Connect a payment provider", icon: "card" },
      ] },
      { k: "std", from: "Amazon", head: [h("Amazon"), "and", "marketplaces."], items: [
        { k: "notif", at: "Expect", y: 760, icon: "shield", label: "VERIFICATION", text: "Identity + business checks" },
      ] },
      { k: "media", from: "so", src: "yt/staff_docs.mp4", head: [h("Clean"), "and", h("consistent"), "documents."], label: "The Luminos team" },
      cta(<>Sell everywhere.<br />{hlSpan("As a company.")}</>),
    ],
  },
];
export const REELS_VC: ReelSpec[] = SPECS_VC.map((s) => ({ ...s, freeze: null, words: WORDS_VC[s.id] ?? [] }));
