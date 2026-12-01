import React from "react";
import { Img, staticFile } from "remotion";
import { useBrand } from "../brand/BrandContext";
import { Motif } from "./Motif";

// Logo varsa logo, yoksa marka adı + motif
export const Wordmark: React.FC<{ color: string; size?: number; forceText?: boolean }> = ({ color, size = 40, forceText }) => {
  const b = useBrand();
  if (b.logo && !forceText) {
    return <Img src={staticFile(b.logo)} style={{ height: size * 1.6, objectFit: "contain" }} />;
  }
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: size * 0.4,
        fontFamily: b.fonts.display.family,
        fontWeight: Math.max(...b.fonts.display.weights),
        fontSize: size,
        letterSpacing: size * 0.28,
        color,
      }}
    >
      {b.motif !== "none" && (b.motif !== "snake" || size >= 60) ? <Motif kind={b.motif} size={size * 0.95} color={b.colors.primary} color2={b.colors.accent} /> : null}
      <span>{b.wordmark}</span>
    </div>
  );
};
