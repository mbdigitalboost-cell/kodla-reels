import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { useBrand, usePalette } from "../brand/BrandContext";
import type { Tone } from "../brand/types";
import { Motif } from "./Motif";
import { pop } from "../lib/anim";

// Sahne zemini: degrade + yüzen motifler + film greni + vinyet.
// "Düz renk zemin" amatör görünür; bu katmanlar ucuz ama derinlik verir.
export const Background: React.FC<{ tone: Tone; motifs?: boolean; seed?: number; children?: React.ReactNode }> = ({
  tone,
  motifs = true,
  seed = 0,
  children,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const b = useBrand();
  const p = usePalette(tone);

  const spots = [
    [80, 230, 130],
    [880, 380, 170],
    [140, 1460, 140],
    [870, 1560, 115],
  ].map(([x, y, s], i) => {
    const k = (i + seed) % 4;
    return [k % 2 ? 1080 - x - s : x, y, s];
  });

  return (
    <AbsoluteFill
      style={{
        background:
          tone === "dark"
            ? `radial-gradient(120% 85% at 50% 22%, ${p.bg2} 0%, ${p.bg} 68%)`
            : `linear-gradient(172deg, ${p.bg2} 0%, ${p.bg} 62%)`,
        overflow: "hidden",
      }}
    >
      {motifs && b.motif !== "none"
        ? spots.map(([x, y, s], i) => (
            <div
              key={i}
              style={{
                position: "absolute",
                left: x,
                top: y + Math.sin((frame + i * 20) / 28) * 10,
                opacity: tone === "dark" ? 0.12 : 0.18,
                transform: `scale(${pop(frame, fps, i * 3, 16)}) rotate(${frame / 4 + i * 47}deg)`,
              }}
            >
              <Motif
                kind={b.motif}
                size={s}
                color={tone === "dark" ? b.colors.light : b.colors.primary}
                color2={b.colors.accent}
              />
            </div>
          ))
        : null}
      {children}
      {/* gren */}
      <AbsoluteFill style={{ opacity: tone === "dark" ? 0.07 : 0.05, mixBlendMode: "overlay", pointerEvents: "none" }}>
        <svg width="1080" height="1920">
          <filter id={`g${seed}`}>
            <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed={frame % 12} />
          </filter>
          <rect width="1080" height="1920" filter={`url(#g${seed})`} />
        </svg>
      </AbsoluteFill>
      {/* vinyet */}
      <AbsoluteFill
        style={{
          background: `radial-gradient(130% 100% at 50% 45%, transparent 55%, rgba(0,0,0,${tone === "dark" ? 0.45 : 0.12}) 100%)`,
          pointerEvents: "none",
        }}
      />
    </AbsoluteFill>
  );
};
