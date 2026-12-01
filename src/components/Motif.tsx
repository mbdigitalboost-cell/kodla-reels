import React from "react";
import type { Motif as MotifType } from "../brand/types";

type P = { kind: MotifType; size?: number; color: string; color2?: string; style?: React.CSSProperties };

// Markaya özgü süs öğesi (kodla çizilir, telifsiz)
export const Motif: React.FC<P> = ({ kind, size = 80, color, color2 = color, style }) => {
  const common = { width: size, height: size, viewBox: "0 0 100 100", style } as const;
  switch (kind) {
    case "flower":
      return (
        <svg {...common}>
          {[0, 60, 120, 180, 240, 300].map((d) => (
            <ellipse key={d} cx={50} cy={28} rx={14} ry={22} fill={color} transform={`rotate(${d} 50 50)`} />
          ))}
          <circle cx={50} cy={50} r={11} fill={color2} />
        </svg>
      );
    case "snake":
      return (
        <svg {...common}>
          <path d="M14 88 C 6 70, 34 62, 52 64 C 76 66, 92 52, 84 36 C 76 22, 50 28, 40 22 C 30 16, 34 8, 44 8"
            fill="none" stroke={color} strokeWidth={11} strokeLinecap="round" />
          <path d="M14 88 C 6 70, 34 62, 52 64 C 76 66, 92 52, 84 36 C 76 22, 50 28, 40 22 C 30 16, 34 8, 44 8"
            fill="none" stroke={color2} strokeWidth={3} strokeDasharray="2 6" strokeLinecap="round" opacity={0.8} />
          <path d="M42 2 L62 8 L44 15 Z" fill={color} />
          <circle cx={48} cy={7.5} r={1.8} fill={color2} />
        </svg>
      );
    case "spark":
      return (
        <svg {...common}>
          <path d="M50 4 L58 42 L96 50 L58 58 L50 96 L42 58 L4 50 L42 42 Z" fill={color} />
          <circle cx={50} cy={50} r={6} fill={color2} />
        </svg>
      );
    case "heart":
      return (
        <svg {...common}>
          <path d="M50 88 C 18 64, 6 46, 14 28 C 22 12, 44 12, 50 30 C 56 12, 78 12, 86 28 C 94 46, 82 64, 50 88 Z" fill={color} />
          <ellipse cx={32} cy={32} rx={7} ry={4} fill={color2} opacity={0.6} transform="rotate(-35 32 32)" />
        </svg>
      );
    case "star":
      return (
        <svg {...common}>
          <path d="M50 6 L62 38 L96 38 L68 58 L79 92 L50 71 L21 92 L32 58 L4 38 L38 38 Z" fill={color} />
        </svg>
      );
    default:
      return null;
  }
};
