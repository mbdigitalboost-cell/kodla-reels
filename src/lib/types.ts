import type { Caption } from "@remotion/captions";
import type { Brand, Tone } from "../brand/types";

export type TransitionType = "cut" | "fade" | "zoom" | "slideUp" | "slideLeft" | "wipe" | "flash" | "blur";

export type SceneSpec = {
  type: string; // scenes/index.ts içindeki ad
  props?: Record<string, unknown>;
  tone?: Tone; // altyazı rengi + zemin; yoksa sahnenin varsayılanı
  transition?: TransitionType;
  // Zamanlama (biri): seslendirme cümlesine bağla | sabit süre | müzik vuruşu sayısı
  sentence?: number;
  durationMs?: number;
  beats?: number;
};

export type Storyboard = {
  brand: string;
  mode: "voice" | "edit";
  script?: string; // seslendirme metni (voice modu)
  voice?: { voiceId?: string; model?: string };
  voiceover?: string | null; // public/ altındaki ses yolu (tts betiği doldurur)
  captions?: { enabled: boolean };
  music?: { src: string; volume?: number; duckTo?: number; startMs?: number } | null;
  tailMs?: number; // son kelimeden sonra kalan süre
  scenes: SceneSpec[];
};

export type TimedScene = SceneSpec & { startMs: number; endMs: number; tone: Tone };

export type ReelProps = {
  videoId: string;
  // calculateMetadata doldurur:
  storyboard?: Storyboard;
  brand?: Brand;
  captions?: Caption[] | null;
  beats?: number[] | null;
  timeline?: TimedScene[];
  totalMs?: number;
};
