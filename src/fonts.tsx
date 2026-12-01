import React from "react";
import { staticFile } from "remotion";

// @fontsource subset unicode ranges
const LATIN =
  "U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+2000-206F, U+20AC, U+2122, U+2212, U+FEFF, U+FFFD";
const LATIN_EXT =
  "U+0100-02AF, U+0300-0301, U+0303-0304, U+0308-0309, U+0323, U+0329, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C0, U+2113, U+2C60-2C7F, U+A720-A7FF";

const WEIGHTS = [400, 700, 800, 900];

const css = WEIGHTS.map((w) =>
  [
    ["latin", LATIN],
    ["latin-ext", LATIN_EXT],
  ]
    .map(
      ([subset, range]) => `
@font-face {
  font-family: 'Montserrat';
  font-style: normal;
  font-weight: ${w};
  font-display: block;
  src: url('${staticFile(`fonts/montserrat-${subset}-${w}-normal.woff2`)}') format('woff2');
  unicode-range: ${range};
}`,
    )
    .join("\n"),
).join("\n");

export const FontStyles: React.FC = () => <style>{css}</style>;
