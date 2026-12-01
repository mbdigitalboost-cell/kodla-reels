import React from "react";
import { useBrand } from "../brand/BrandContext";

// Stilize çiçek desenli termos (SVG, kodla çizilmiş)
export const Flower: React.FC<{ size?: number; color: string; center: string }> = ({
  size = 60,
  color,
  center,
}) => (
  <svg width={size} height={size} viewBox="0 0 100 100">
    {[0, 60, 120, 180, 240, 300].map((deg) => (
      <ellipse
        key={deg}
        cx={50}
        cy={28}
        rx={14}
        ry={22}
        fill={color}
        transform={`rotate(${deg} 50 50)`}
        opacity={0.95}
      />
    ))}
    <circle cx={50} cy={50} r={11} fill={center} />
  </svg>
);

export const Thermos: React.FC<{ height?: number }> = ({ height = 760 }) => {
  const b = useBrand();
  const COLORS = {
    cream: b.colors.light,
    green: b.colors.dark2,
    blush: b.colors.accent,
    blushDeep: b.colors.primary,
    gold: b.colors.primary,
  };
  const w = height * 0.42;
  return (
    <svg width={w} height={height} viewBox="0 0 210 500">
      <defs>
        <linearGradient id="body" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#FFFFFF" />
          <stop offset="0.5" stopColor={COLORS.cream} />
          <stop offset="1" stopColor={b.colors.light2} />
        </linearGradient>
        <linearGradient id="cap" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor={b.colors.dark2} />
          <stop offset="0.5" stopColor={COLORS.green} />
          <stop offset="1" stopColor={b.colors.dark} />
        </linearGradient>
        <clipPath id="bodyClip">
          <rect x={25} y={95} width={160} height={385} rx={34} />
        </clipPath>
      </defs>
      {/* kapak */}
      <rect x={55} y={10} width={100} height={60} rx={16} fill="url(#cap)" />
      <rect x={45} y={62} width={120} height={40} rx={12} fill="url(#cap)" />
      {/* gövde */}
      <rect x={25} y={95} width={160} height={385} rx={34} fill="url(#body)" />
      {/* çiçek deseni */}
      <g clipPath="url(#bodyClip)">
        {[
          [60, 170, 46, COLORS.blush],
          [140, 235, 34, COLORS.blushDeep],
          [75, 320, 52, COLORS.blush],
          [150, 395, 38, COLORS.blushDeep],
          [52, 435, 30, COLORS.blush],
          [128, 140, 26, COLORS.blushDeep],
        ].map(([x, y, s, c], i) => (
          <g key={i} transform={`translate(${Number(x) - Number(s) / 2} ${Number(y) - Number(s) / 2})`}>
            <g transform={`scale(${Number(s) / 100})`}>
              {[0, 60, 120, 180, 240, 300].map((deg) => (
                <ellipse key={deg} cx={50} cy={28} rx={14} ry={22} fill={String(c)} transform={`rotate(${deg} 50 50)`} />
              ))}
              <circle cx={50} cy={50} r={11} fill={b.colors.light2} />
            </g>
          </g>
        ))}
        {/* yaprak detayları */}
        {[
          [100, 200, -30],
          [115, 360, 40],
          [45, 260, 15],
        ].map(([x, y, r], i) => (
          <ellipse key={i} cx={Number(x)} cy={Number(y)} rx={9} ry={20} fill={COLORS.green} opacity={0.75} transform={`rotate(${r} ${x} ${y})`} />
        ))}
      </g>
      {/* parlama */}
      <rect x={40} y={110} width={16} height={350} rx={8} fill="#FFFFFF" opacity={0.35} />
      {/* marka */}
      <text x={105} y={475} textAnchor="middle" fontFamily={b.fonts.body.family} fontWeight={800} fontSize={21} letterSpacing={4} fill={COLORS.green}>
        {b.wordmark}
      </text>
    </svg>
  );
};
