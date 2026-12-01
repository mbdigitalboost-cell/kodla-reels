import React, { createContext, useContext } from "react";
import type { Brand, Tone } from "./types";

const Ctx = createContext<Brand | null>(null);

export const BrandProvider: React.FC<{ brand: Brand; children: React.ReactNode }> = ({ brand, children }) => (
  <Ctx.Provider value={brand}>{children}</Ctx.Provider>
);

export const useBrand = (): Brand => {
  const b = useContext(Ctx);
  if (!b) throw new Error("BrandProvider yok");
  return b;
};

// Tona göre zemin / yazı / vurgu renkleri
export const usePalette = (tone: Tone) => {
  const b = useBrand();
  const c = b.colors;
  return tone === "dark"
    ? { bg: c.dark, bg2: c.dark2, text: c.textOnDark, sub: c.accent, hi: c.accent, primary: c.primary, card: "rgba(255,255,255,0.08)" }
    : { bg: c.light, bg2: c.light2, text: c.textOnLight, sub: c.muted, hi: c.primary, primary: c.primary, card: "#FFFFFF" };
};
