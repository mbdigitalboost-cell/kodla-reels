import React from "react";
import { Img, staticFile } from "remotion";
import { useBrand } from "../brand/BrandContext";
import { Thermos } from "./Thermos";
import { Motif } from "./Motif";

export type ProductVisualProps = {
  image?: string; // public/ yolu veya https URL — varsa her zaman bu kullanılır
  shape?: "bottle" | "pendant" | "box"; // görsel yoksa kodla çizilen yer tutucu
  height?: number;
  shadow?: boolean;
};

const resolve = (src: string) => (/^https?:\/\//.test(src) ? src : staticFile(src));

// Pendant yer tutucusu: zincir + motif madalyon (Zephira vb. takı markaları)
const Pendant: React.FC<{ height: number }> = ({ height }) => {
  const b = useBrand();
  const w = height * 0.8;
  return (
    <svg width={w} height={height} viewBox="0 0 200 250">
      <defs>
        <linearGradient id="gold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={b.colors.accent} />
          <stop offset="0.5" stopColor={b.colors.primary} />
          <stop offset="1" stopColor={b.colors.muted} />
        </linearGradient>
      </defs>
      <path d="M20 10 Q100 150 180 10" fill="none" stroke="url(#gold)" strokeWidth={3} strokeDasharray="6 3" />
      <circle cx={100} cy={170} r={62} fill="none" stroke="url(#gold)" strokeWidth={7} />
      <g transform="translate(58 128) scale(0.84)">
        <Motif kind={b.motif === "none" ? "star" : b.motif} size={100} color="url(#gold)" color2={b.colors.light} />
      </g>
    </svg>
  );
};

const Box: React.FC<{ height: number }> = ({ height }) => {
  const b = useBrand();
  return (
    <div
      style={{
        width: height * 0.78,
        height,
        borderRadius: height * 0.06,
        background: `linear-gradient(160deg, ${b.colors.primary}, ${b.colors.dark2})`,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: height * 0.05,
        color: b.colors.textOnDark,
        fontFamily: b.fonts.display.family,
        fontSize: height * 0.09,
        letterSpacing: height * 0.012,
      }}
    >
      <Motif kind={b.motif === "none" ? "star" : b.motif} size={height * 0.35} color={b.colors.light} color2={b.colors.accent} />
      {b.wordmark}
    </div>
  );
};

export const ProductVisual: React.FC<ProductVisualProps> = ({ image, shape, height = 760, shadow = true }) => {
  const b = useBrand();
  const fallback = shape ?? (b.motif === "flower" ? "bottle" : b.motif === "snake" ? "pendant" : "box");
  const filter = shadow ? "drop-shadow(0 50px 60px rgba(0,0,0,0.35))" : undefined;
  if (image) {
    return <Img src={resolve(image)} style={{ height, maxWidth: 960, objectFit: "cover", borderRadius: height * 0.06, filter }} />;
  }
  return (
    <div style={{ filter }}>
      {fallback === "bottle" ? <Thermos height={height} /> : fallback === "pendant" ? <Pendant height={height} /> : <Box height={height * 0.8} />}
    </div>
  );
};
