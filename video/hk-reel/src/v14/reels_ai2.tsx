import React from "react";
import { hlSpan, ReelSpec } from "./spec";
import { WORDS_AIA } from "./words_aia";
import { WORDS_AIB } from "./words_aib";
import { T_AI2 } from "./t_ai2";

/* Dec 21: 2 AI-presenter reels adapted from the best Instagram reels (Sep 20 "Hong Kong company", Sep 21 "HSBC account"). */
const h = (w: string) => ({ w, hl: true });
const A: Omit<ReelSpec, "words"> = {
  id: "aia",
  tail: 1.6,
  scenes: [
    { k: "media", from: "", src: "x/aia_1.mp4", t0: 0, clean: true, pops: [{ at: "Hong", text: "Hong Kong company", icon: "hk" }, { at: "Luminos", text: "Luminos helps you", icon: "check" }, { at: "travel.", text: "No need to travel", icon: "plane" }, { at: "online.", text: "100% online", icon: "globe" }] },
    { k: "std", from: "Here's", eyebrow: "HOW IT WORKS", head: ["100%", h("online.")], items: [
      { k: "notif", at: "passport", y: 760, icon: "doc", label: "STEP 1 · YOU SEND", text: "Passport + proof of address" },
    ] },
    { k: "std", from: "We", head: ["Registered", "in", h("days.")], items: [
      { k: "steps", y: 760, steps: [
        { text: "We prepare the documents", at: "prepare" },
        { text: "You sign online", at: "sign" },
        { text: "Company registered", at: "registered," },
      ] },
    ] },
    { k: "zero", from: "Profits", title: ["Profits", "made", h("abroad")], zeroAt: "zero", noteAt: "offshore" },
    { k: "media", from: "And", src: "x/aia_2.mp4", t0: T_AI2.aia[0], clean: true, pops: [{ at: "every", text: "Every year", icon: "calendar" }, { at: "Renewals,", text: "Renewals · filings · deadlines", icon: "check" }] },
    { k: "media", from: "Want", src: "x/aia_3.mp4", t0: T_AI2.aia[1], clean: true, pops: [{ at: "WhatsApp.", text: "WhatsApp +852 6645 5426", icon: "chat" }] },
    { k: "cta", from: "luminoscorp.com", url: "luminoscorp.com", wa: "WhatsApp", line: <>Your Hong Kong company.<br />{hlSpan("100% online.")}</> },
  ],
};
const Bs: Omit<ReelSpec, "words"> = {
  id: "aib",
  tail: 1.6,
  scenes: [
    { k: "media", from: "", src: "x/aib_1.mp4", t0: 0, clean: true, pops: [{ at: "HSBC", text: "HSBC account", icon: "bank" }, { at: "Hong", text: "Hong Kong", icon: "hk" }, { at: "weeks", text: "Weeks of guessing?", icon: "cross" }] },
    { k: "std", from: "First,", eyebrow: "STEP 1", head: ["First:", "a", h("Hong Kong"), "company."], items: [
      { k: "pill", at: "online.", y: 820, text: "Set up 100% online", icon: "check" },
    ] },
    { k: "std", from: "Then", eyebrow: "STEP 2", head: ["Then:", "your", h("bank"), h("file.")], items: [
      { k: "list", y: 760, items: [
        { text: "Business plan", at: "business" },
        { text: "Company documents", at: "documents," },
        { text: "Proof of activity", at: "proof" },
      ] },
    ] },
    { k: "std", from: "The", head: ["The", h("bank"), "decides."], items: [
      { k: "pill", at: "decision", y: 820, text: "Approval is the bank's decision", icon: "bank" },
    ] },
    { k: "media", from: "We", src: "x/aib_2.mp4", t0: T_AI2.aib[0], clean: true, pops: [{ at: "file", text: "Your bank file", icon: "folder" }, { at: "ready.", text: "Ready for the bank", icon: "check" }] },
    { k: "media", from: "Ready", src: "x/aib_3.mp4", t0: T_AI2.aib[1], clean: true, pops: [{ at: "Luminos", text: "WhatsApp +852 6645 5426", icon: "chat" }] },
    { k: "cta", from: "luminoscorp.com", url: "luminoscorp.com", wa: "WhatsApp", line: <>Your HSBC account file.<br />{hlSpan("Ready for the bank.")}</> },
  ],
};
export const REELS_AI2: ReelSpec[] = [{ ...A, freeze: null, words: WORDS_AIA }, { ...Bs, freeze: null, words: WORDS_AIB }];
