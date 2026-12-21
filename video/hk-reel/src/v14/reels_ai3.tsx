import React from "react";
import { hlSpan, ReelSpec } from "./spec";
import { WORDS_AIC } from "./words_aic";
import { WORDS_AID } from "./words_aid";
import { WORDS_AIE } from "./words_aie";
import { T_AI3 } from "./t_ai3";

/* Dec 21: 3 AI-presenter reels, presenter in the real Luminos office, one female voice throughout.
   Adapted from IG reels Deu9axgo50o (services), Dfk0yLGOOAm (0% / comment ZERO), DgfbCg5I50m (tax "POV"). */
const h = (w: string) => ({ w, hl: true });
const C: Omit<ReelSpec, "words"> = {
  id: "aic",
  tail: 1.6,
  scenes: [
    { k: "media", from: "", src: "x/aic_1.mp4", t0: 0, clean: true, pops: [{ at: "Want", text: "Open your company", icon: "doc" }, { at: "Hong", text: "Hong Kong", icon: "hk" }, { at: "mainland", text: "Mainland China", icon: "cn" }, { at: "Luminos", text: "Luminos", icon: "check" }, { at: "A#1", text: "From A to Z", icon: "check" }] },
    { k: "std", from: "Hong#1", eyebrow: "WHAT WE DO", head: ["Your", h("base"), "in", h("Asia.")], items: [
      { k: "list", y: 760, items: [
        { text: "Hong Kong company", at: "Hong" },
        { text: "Mainland China company", at: "Mainland" },
        { text: "Business bank accounts", at: "Business" },
        { text: "China visas", at: "visas." },
      ] },
    ] },
    { k: "std", from: "One", eyebrow: "ON THE GROUND", head: ["One", h("team."), "Two", "cities."], items: [
      { k: "pill", at: "Hong", y: 780, text: "Hong Kong", icon: "hk" },
      { k: "pill", at: "Guangzhou.", y: 900, text: "Guangzhou", icon: "cn" },
    ] },
    { k: "std", from: "And#1", head: ["No", "need", "to", h("travel.")], items: [
      { k: "pill", at: "online.", y: 820, text: "Everything done online", icon: "check" },
    ] },
    { k: "media", from: "Welcome", src: "x/aic_2.mp4", t0: T_AI3.aic[0], clean: true, pops: [{ at: "paperwork,", text: "We handle the paperwork", icon: "doc" }] },
    { k: "media", from: "Need", src: "x/aic_3.mp4", t0: T_AI3.aic[1], clean: true, pops: [{ at: "WhatsApp", text: "WhatsApp +852 6645 5426", icon: "chat" }] },
    { k: "cta", from: "luminoscorp.com", url: "luminoscorp.com", wa: "WhatsApp", line: <>Hong Kong & China companies.<br />{hlSpan("Done for you.")}</> },
  ],
};
const D: Omit<ReelSpec, "words"> = {
  id: "aid",
  tail: 1.6,
  scenes: [
    { k: "media", from: "", src: "x/aid_1.mp4", t0: 0, clean: true, pops: [{ at: "Why", text: "Why Hong Kong?", icon: "hk" }, { at: "One", text: "1 big reason", icon: "alert" }, { at: "explain.", text: "0% tax?", red: true }] },
    { k: "std", from: "Hong#1", eyebrow: "TERRITORIAL TAX", head: ["Only", h("local"), "profits", "are", "taxed."], items: [
      { k: "pill", at: "made", y: 820, text: "Profits made in Hong Kong", icon: "hk" },
    ] },
    { k: "zero", from: "Profits#1", title: ["Profits", "made", h("abroad")], zeroAt: "zero", noteAt: "offshore" },
    { k: "std", from: "You", eyebrow: "EVERY YEAR", head: ["Still", h("filed"), "every", "year."], items: [
      { k: "list", y: 780, items: [
        { text: "Tax returns filed", at: "file" },
        { text: "Handled by Luminos", at: "Luminos" },
      ] },
    ] },
    { k: "media", from: "Yes", src: "x/aid_2.mp4", t0: T_AI3.aid[0], clean: true, pops: [{ at: "zero", text: "0% legally", icon: "check" }, { at: "outside", text: "Business run outside HK", icon: "globe" }] },
    { k: "media", from: "Want", src: "x/aid_3.mp4", t0: T_AI3.aid[1], clean: true, pops: [{ at: "Comment", text: "Comment ZERO", icon: "chat", red: true }] },
    { k: "cta", from: "luminoscorp.com", url: "luminoscorp.com", wa: "WhatsApp", line: <>0% on offshore profits.<br />{hlSpan("If the conditions are met.")}</> },
  ],
};
const E: Omit<ReelSpec, "words"> = {
  id: "aie",
  tail: 1.6,
  scenes: [
    { k: "media", from: "", src: "x/aie_1.mp4", t0: 0, clean: true, pops: [{ at: "You", text: "Hong Kong company", icon: "hk" }, { at: "taxes?", text: "No more taxes?", icon: "cross" }, { at: "Not", text: "Not so fast", icon: "alert", red: true }] },
    { k: "std", from: "Every", eyebrow: "EVERY YEAR", head: ["4", h("obligations.")], items: [
      { k: "list", y: 720, items: [
        { text: "Audit", at: "audit," },
        { text: "Profits tax return", at: "profits" },
        { text: "Annual return", at: "annual" },
        { text: "Business registration renewal", at: "registration" },
      ] },
    ] },
    { k: "std", from: "Miss", danger: true, head: ["Miss", "one?", h("Penalties.")], items: [
      { k: "pill", at: "penalties.", y: 820, text: "Late filing = fines", icon: "cross", red: true },
    ] },
    { k: "std", from: "With", head: ["Every", h("deadline"), "handled."], items: [
      { k: "pill", at: "handled", y: 820, text: "Luminos files for you", icon: "check" },
    ] },
    { k: "media", from: "Done", src: "x/aie_2.mp4", t0: T_AI3.aie[0], clean: true, pops: [{ at: "Hong", text: "Hong Kong", icon: "hk" }] },
    { k: "media", from: "Do", src: "x/aie_3.mp4", t0: T_AI3.aie[1], clean: true, pops: [{ at: "WhatsApp.", text: "WhatsApp +852 6645 5426", icon: "chat" }] },
    { k: "cta", from: "luminoscorp.com", url: "luminoscorp.com", wa: "WhatsApp", line: <>Your Hong Kong company.<br />{hlSpan("Done the right way.")}</> },
  ],
};
export const REELS_AI3: ReelSpec[] = [
  { ...C, freeze: null, words: WORDS_AIC },
  { ...D, freeze: null, words: WORDS_AID },
  { ...E, freeze: null, words: WORDS_AIE },
];
