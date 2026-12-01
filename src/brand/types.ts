export type FontSpec = { family: string; pkg: string; weights: number[] };

export type Motif = "flower" | "snake" | "spark" | "heart" | "star" | "none";

export type Brand = {
  slug: string;
  name: string;
  wordmark: string;
  domain: string;
  instagram: string | null;
  logo: string | null; // public/ altındaki yol
  motif: Motif;
  tone: string;
  fonts: { display: FontSpec; body: FontSpec };
  colors: {
    dark: string;
    dark2: string;
    light: string;
    light2: string;
    primary: string;
    accent: string;
    textOnLight: string;
    textOnDark: string;
    muted: string;
  };
  // Medya renk düzeltmesi (edit modu): CSS filter değerleri
  grade: { contrast: number; saturate: number; brightness: number; sepia: number };
  cta: string;
};

export type Tone = "dark" | "light";

export const gradeFilter = (b: Brand) =>
  `contrast(${b.grade.contrast}) saturate(${b.grade.saturate}) brightness(${b.grade.brightness}) sepia(${b.grade.sepia})`;
