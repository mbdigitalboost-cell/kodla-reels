import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { useBrand, usePalette } from "../brand/BrandContext";
import type { Tone } from "../brand/types";
import { Background } from "../components/Background";
import { Wordmark } from "../components/Wordmark";
import { clamp, pop } from "../lib/anim";

export type SceneBase = { tone: "dark" | "light"; index: number };

// Sahne iskeleti: zemin + üstte marka + içerik alanı.
// İçerik alanı altyazı bölgesine (alt ~520px) taşmaz.
export const SceneShell: React.FC<{
  tone: Tone;
  index: number;
  wordmark?: boolean;
  motifs?: boolean;
  bottomSafe?: number;
  justify?: React.CSSProperties["justifyContent"];
  children: React.ReactNode;
}> = ({ tone, index, wordmark = true, motifs = true, bottomSafe = 520, justify = "center", children }) => {
  const p = usePalette(tone);
  const frame = useCurrentFrame();
  return (
    <Background tone={tone} motifs={motifs} seed={index}>
      {wordmark ? (
        <div
          style={{
            position: "absolute",
            top: 110,
            width: "100%",
            display: "flex",
            justifyContent: "center",
            opacity: interpolate(frame, [0, 10], [0, 1], clamp),
          }}
        >
          <Wordmark color={p.text} size={36} />
        </div>
      ) : null}
      <AbsoluteFill
        style={{
          paddingTop: wordmark ? 220 : 120,
          paddingBottom: bottomSafe,
          paddingLeft: 70,
          paddingRight: 70,
          alignItems: "center",
          justifyContent: justify,
        }}
      >
        {children}
      </AbsoluteFill>
    </Background>
  );
};

// Kelime kelime beliren başlık. *yıldızlı* kelimeler vurgu rengi alır.
export const Words: React.FC<{
  text: string;
  tone: Tone;
  size?: number;
  font?: "display" | "body";
  delay?: number;
  stagger?: number;
  align?: "center" | "left";
  color?: string;
  maxWidth?: number;
  shadow?: boolean; // medya üstünde okunurluk için
}> = ({ text, tone, size = 110, font = "display", delay = 0, stagger = 3, align = "center", color, maxWidth = 940, shadow }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const b = useBrand();
  const p = usePalette(tone);
  const f = b.fonts[font];
  const words = text.split(/\s+/).filter(Boolean);
  return (
    <div
      style={{
        fontFamily: f.family,
        fontWeight: Math.max(...f.weights),
        fontSize: size,
        lineHeight: 1.08,
        color: color ?? p.text,
        textAlign: align,
        maxWidth,
        display: "flex",
        flexWrap: "wrap",
        justifyContent: align === "center" ? "center" : "flex-start",
        columnGap: size * 0.26,
        rowGap: size * 0.06,
        textShadow: shadow ? "0 6px 28px rgba(0,0,0,0.85), 0 2px 6px rgba(0,0,0,0.9)" : undefined,
      }}
    >
      {words.map((w, i) => {
        const s = pop(frame, fps, delay + i * stagger, 12, 190);
        const hot = /^\*.*\*[.,!?]*$/.test(w);
        const clean = w.replace(/\*/g, "");
        return (
          <span
            key={i}
            style={{
              display: "inline-block",
              opacity: Math.min(1, s * 1.4),
              transform: `translateY(${(1 - s) * size * 0.6}px) rotate(${(1 - s) * 4}deg)`,
              color: hot ? p.hi : undefined,
              fontStyle: hot && font === "display" ? "italic" : undefined,
            }}
          >
            {clean}
          </span>
        );
      })}
    </div>
  );
};

// Küçük etiket ("YENİ", "ÇOK SATAN"…)
export const Kicker: React.FC<{ text: string; tone: Tone; delay?: number }> = ({ text, tone, delay = 0 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const b = useBrand();
  const p = usePalette(tone);
  const s = pop(frame, fps, delay);
  return (
    <div
      style={{
        transform: `scale(${s})`,
        backgroundColor: p.primary,
        color: tone === "dark" ? b.colors.dark : "#FFFFFF",
        fontFamily: b.fonts.body.family,
        fontWeight: Math.max(...b.fonts.body.weights),
        fontSize: 34,
        letterSpacing: 4,
        padding: "14px 30px",
        borderRadius: 999,
        textTransform: "uppercase",
      }}
    >
      {text}
    </div>
  );
};

export const bodyFont = (b: ReturnType<typeof useBrand>, weight?: number) => ({
  fontFamily: b.fonts.body.family,
  fontWeight: weight ?? Math.max(...b.fonts.body.weights),
});
