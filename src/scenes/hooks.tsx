import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { useBrand, usePalette } from "../brand/BrandContext";
import { ProductVisual } from "../components/ProductVisual";
import { clamp, drift, pop } from "../lib/anim";
import { Kicker, SceneBase, SceneShell, Words } from "./common";

// 1) Büyük kanca: dev başlık + isteğe bağlı küçük ürün. *kelime* = vurgu
export const HookBigText: React.FC<SceneBase & { text: string; kicker?: string; image?: string; showProduct?: boolean }> = ({
  tone,
  index,
  text,
  kicker,
  image,
  showProduct = true,
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const s = pop(frame, fps, 6, 14, 110);
  return (
    <SceneShell tone={tone} index={index} justify="flex-start">
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 40, marginTop: 60, transform: `scale(${drift(frame, durationInFrames, 0.04)})` }}>
        {kicker ? <Kicker text={kicker} tone={tone} /> : null}
        <Words text={text} tone={tone} size={124} stagger={2} />
        {showProduct ? (
          <div style={{ marginTop: 10, transform: `translateY(${(1 - s) * 260}px) rotate(${(1 - s) * -10}deg)`, opacity: s }}>
            <ProductVisual image={image} height={560} />
          </div>
        ) : null}
      </div>
    </SceneShell>
  );
};

// 2) Soru kancası: büyük soru + dönen soru işareti
export const HookQuestion: React.FC<SceneBase & { question: string; sub?: string }> = ({ tone, index, question, sub }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const b = useBrand();
  const p = usePalette(tone);
  const q = pop(frame, fps, 0, 9, 120);
  return (
    <SceneShell tone={tone} index={index}>
      <div
        style={{
          fontFamily: b.fonts.display.family,
          fontSize: 380,
          lineHeight: 0.9,
          color: p.hi,
          transform: `scale(${q}) rotate(${(1 - q) * -40 + Math.sin(frame / 10) * 4}deg)`,
          marginBottom: 20,
          opacity: 0.95,
        }}
      >
        ?
      </div>
      <Words text={question} tone={tone} size={96} delay={6} />
      {sub ? (
        <div style={{ marginTop: 40, opacity: interpolate(frame, [20, 32], [0, 1], clamp) }}>
          <Words text={sub} tone={tone} size={46} font="body" delay={20} stagger={1} color={p.sub} />
        </div>
      ) : null}
    </SceneShell>
  );
};

// 3) Nefes/beyan sahnesi: sakin, tek güçlü cümle (hızlı sahnelerden sonra)
export const Statement: React.FC<SceneBase & { text: string; sub?: string }> = ({ tone, index, text, sub }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const p = usePalette(tone);
  const line = interpolate(frame, [8, 30], [0, 1], clamp);
  return (
    <SceneShell tone={tone} index={index} motifs={false}>
      <div style={{ transform: `scale(${drift(frame, durationInFrames, 0.05)})`, display: "flex", flexDirection: "column", alignItems: "center" }}>
        <Words text={text} tone={tone} size={104} stagger={4} />
        <div style={{ width: 260 * line, height: 6, borderRadius: 3, backgroundColor: p.primary, margin: "48px 0" }} />
        {sub ? <Words text={sub} tone={tone} size={48} font="body" delay={18} stagger={2} color={p.sub} /> : null}
      </div>
    </SceneShell>
  );
};
