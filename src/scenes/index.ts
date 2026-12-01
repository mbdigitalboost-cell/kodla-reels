import type React from "react";
import type { Tone } from "../brand/types";
import { HookBigText, HookQuestion, Statement } from "./hooks";
import { FeatureList, Gift, ProductHero, ProductZoom } from "./product";
import { BeforeAfter, Comparison, Stat, Testimonial } from "./proof";
import { CTA, PriceOffer, Steps, Urgency } from "./sales";
import { Collage, MediaFull, TextOnMedia } from "./media";

// Sahne kütüphanesi. tone = varsayılan zemin; media = altyazı medya üstünde (kutusuz, gölgeli)
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const SCENES: Record<string, { component: React.FC<any>; tone: Tone; media?: boolean }> = {
  HookBigText: { component: HookBigText, tone: "dark" },
  HookQuestion: { component: HookQuestion, tone: "dark" },
  Statement: { component: Statement, tone: "light" },
  ProductHero: { component: ProductHero, tone: "dark" },
  ProductZoom: { component: ProductZoom, tone: "light" },
  FeatureList: { component: FeatureList, tone: "light" },
  Gift: { component: Gift, tone: "light" },
  Stat: { component: Stat, tone: "dark" },
  Testimonial: { component: Testimonial, tone: "light" },
  Comparison: { component: Comparison, tone: "light" },
  BeforeAfter: { component: BeforeAfter, tone: "dark", media: true },
  PriceOffer: { component: PriceOffer, tone: "dark" },
  Urgency: { component: Urgency, tone: "dark" },
  Steps: { component: Steps, tone: "light" },
  CTA: { component: CTA, tone: "dark" },
  MediaFull: { component: MediaFull, tone: "dark", media: true },
  TextOnMedia: { component: TextOnMedia, tone: "dark", media: true },
  Collage: { component: Collage, tone: "dark", media: true },
};

export const defaultTone = (type: string): Tone => SCENES[type]?.tone ?? "dark";
