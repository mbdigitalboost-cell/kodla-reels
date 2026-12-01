import React from "react";
import { staticFile } from "remotion";
import manifest from "./fonts.manifest.json";

// @fontsource alt küme aralıkları (Türkçe için latin + latin-ext birlikte gerekli)
const RANGES: Record<string, string> = {
  latin:
    "U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+2000-206F, U+20AC, U+2122, U+2190-2193, U+2212, U+2215, U+FEFF, U+FFFD",
  "latin-ext":
    "U+0100-02AF, U+0300-0301, U+0303-0304, U+0308-0309, U+0323, U+0329, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C0, U+2113, U+2C60-2C7F, U+A720-A7FF",
};

const css = (manifest as Array<{ family: string; weight: number; subset: string; file: string }>)
  .map(
    (f) => `@font-face{font-family:'${f.family}';font-style:normal;font-weight:${f.weight};font-display:block;src:url('${staticFile(
      f.file,
    )}') format('woff2');unicode-range:${RANGES[f.subset]};}`,
  )
  .join("\n");

export const Fonts: React.FC = () => <style>{css}</style>;
