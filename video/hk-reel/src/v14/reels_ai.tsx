import React from "react";
import { hlSpan, ReelSpec, SceneSpec } from "./spec";
import { WORDS_AI } from "./words_ai";

/* Dec 21: test reel with an AI presenter (Seedance clips, own audio) + full motion design in between. */
const h = (w: string) => ({ w, hl: true });
const SPEC: Omit<ReelSpec, "words"> = {
  id: "ai01",
  tail: 1.6,
  scenes: [
    { k: "media", from: "", src: "x/ai1.mp4", t0: 0, clean: true },
    { k: "std", from: "Here's", eyebrow: "HOW IT WORKS", head: ["How", "it", h("works.")], items: [
      { k: "notif", at: "passport", y: 760, icon: "doc", label: "STEP 1 · 100% ONLINE", text: "Passport + proof of address" },
    ] },
    { k: "std", from: "We", head: ["Your", h("Hong Kong"), "company."], items: [
      { k: "rows", at: "register", y: 720, title: "COMPANIES REGISTRY", flag: "hk", rows: [
        { l: "Company registered", r: "✓", rc: "green", at: "company" },
        { l: "Often in a few days", r: "✓", rc: "green", at: "few" },
      ] },
    ] },
    { k: "std", from: "Then", head: ["Then,", "we", h("handle"), "the", "rest."], items: [
      { k: "list", y: 760, items: [
        { text: "Your bank account file", at: "bank" },
        { text: "Every yearly filing", at: "yearly" },
      ] },
    ] },
    { k: "media", from: "We#1", src: "x/ai2.mp4", t0: 21.57, clean: true },
    { k: "media", from: "Want", src: "x/ai3.mp4", t0: 27.65, clean: true },
    { k: "cta", from: "luminoscorp.com", url: "luminoscorp.com", wa: "WhatsApp", line: <>Your Hong Kong company.<br />{hlSpan("In a green box.")}</> },
  ],
};
export const REELS_AI: ReelSpec[] = [{ ...SPEC, freeze: null, words: WORDS_AI }];
