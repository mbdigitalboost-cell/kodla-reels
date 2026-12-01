import React from "react";
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { COLORS, FONT } from "./palette";
import { Flower, Thermos } from "./Thermos";

const Wordmark: React.FC<{ color?: string; size?: number }> = ({ color = COLORS.cream, size = 44 }) => (
  <div
    style={{
      fontFamily: FONT,
      fontWeight: 800,
      fontSize: size,
      letterSpacing: 14,
      color,
      display: "flex",
      alignItems: "center",
      gap: 18,
    }}
  >
    <Flower size={size * 0.9} />
    FLORİVA
  </div>
);

// ── Sahne 1: Kanca ────────────────────────────────────────────────
export const HookScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({ frame, fps, config: { damping: 13, stiffness: 120 } });
  const drift = Math.sin(frame / 22) * 8;

  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(120% 90% at 50% 20%, ${COLORS.green} 0%, ${COLORS.deepGreen} 65%)`,
        alignItems: "center",
      }}
    >
      {/* arka plan çiçekleri */}
      {[
        [90, 260, 120, 0.16],
        [900, 420, 170, 0.13],
        [160, 1500, 150, 0.14],
        [880, 1380, 110, 0.12],
      ].map(([x, y, s, o], i) => {
        const bloom = spring({ frame: frame - i * 4, fps, config: { damping: 16 } });
        return (
          <div key={i} style={{ position: "absolute", left: Number(x), top: Number(y), opacity: Number(o), transform: `scale(${bloom}) rotate(${frame / 3 + i * 40}deg)` }}>
            <Flower size={Number(s)} color={COLORS.cream} center={COLORS.gold} />
          </div>
        );
      })}
      <div style={{ marginTop: 120, opacity: interpolate(frame, [0, 14], [0, 1]) }}>
        <Wordmark />
      </div>
      <div
        style={{
          marginTop: 90,
          transform: `translateY(${(1 - enter) * 160 + drift}px) scale(${0.85 + enter * 0.15}) rotate(${(1 - enter) * -8}deg)`,
          filter: "drop-shadow(0 50px 60px rgba(0,0,0,0.45))",
        }}
      >
        <Thermos height={820} />
      </div>
    </AbsoluteFill>
  );
};

// ── Sahne 2: Özellikler ───────────────────────────────────────────
const CHIPS = ["Çiçek desenli tasarım", "Saatlerce sıcak içecek", "Çantanda her gün şıklık"];

export const FeatureScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.cream, flexDirection: "row", alignItems: "center" }}>
      {/* dekoratif arka plan çiçekleri */}
      {[
        [880, 240, 130, 0.18],
        [60, 1180, 150, 0.16],
        [930, 1270, 110, 0.14],
      ].map(([x, y, s, o], i) => (
        <div key={i} style={{ position: "absolute", left: Number(x), top: Number(y), opacity: Number(o), transform: `rotate(${frame / 4 + i * 50}deg)` }}>
          <Flower size={Number(s)} color={COLORS.blushDeep} />
        </div>
      ))}
      {/* sol: termos */}
      <div
        style={{
          position: "absolute",
          left: -10,
          top: 430,
          transform: `rotate(-7deg) translateX(${(1 - spring({ frame, fps, config: { damping: 14 } })) * -300}px)`,
          filter: "drop-shadow(0 40px 50px rgba(32,31,27,0.25))",
        }}
      >
        <Thermos height={860} />
      </div>
      {/* sağ: özellik kartları */}
      <div style={{ position: "absolute", right: 56, top: 600, display: "flex", flexDirection: "column", gap: 54 }}>
        {CHIPS.map((c, i) => {
          const s = spring({ frame: frame - 10 - i * 13, fps, config: { damping: 13, stiffness: 160 } });
          return (
            <div
              key={c}
              style={{
                transform: `translateX(${(1 - s) * 420}px)`,
                opacity: s,
                backgroundColor: COLORS.white,
                borderRadius: 999,
                padding: "32px 44px",
                display: "flex",
                alignItems: "center",
                gap: 24,
                boxShadow: "0 18px 40px rgba(32,31,27,0.14)",
              }}
            >
              <Flower size={52} color={i === 1 ? COLORS.gold : COLORS.blushDeep} center={i === 1 ? COLORS.blushDeep : COLORS.gold} />
              <span style={{ fontFamily: FONT, fontWeight: 800, fontSize: 40, color: COLORS.ink }}>{c}</span>
            </div>
          );
        })}
      </div>
      <div style={{ position: "absolute", top: 120, width: "100%", display: "flex", justifyContent: "center" }}>
        <Wordmark color={COLORS.green} size={38} />
      </div>
    </AbsoluteFill>
  );
};

// ── Sahne 3: Hediye (nefes anı) ──────────────────────────────────
export const GiftScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const rise = spring({ frame, fps, config: { damping: 18, stiffness: 70 } });
  const float = Math.sin(frame / 25) * 10;

  return (
    <AbsoluteFill
      style={{
        background: `linear-gradient(170deg, ${COLORS.blush} 0%, ${COLORS.cream} 70%)`,
        alignItems: "center",
        justifyContent: "center",
        paddingBottom: 420,
      }}
    >
      <div style={{ position: "absolute", top: 120 }}>
        <Wordmark color={COLORS.green} size={38} />
      </div>
      {/* dağınık çiçekler */}
      {[
        [120, 330, 140, 0.5],
        [830, 300, 170, 0.55],
        [90, 760, 110, 0.4],
        [900, 860, 130, 0.45],
      ].map(([x, y, s, o], i) => (
        <div key={i} style={{ position: "absolute", left: Number(x), top: Number(y), opacity: Number(o), transform: `rotate(${-frame / 5 + i * 70}deg)` }}>
          <Flower size={Number(s)} color={COLORS.white} center={COLORS.blushDeep} />
        </div>
      ))}
      {/* hediye kutusu */}
      <div style={{ transform: `translateY(${(1 - rise) * 120 + float}px)`, filter: "drop-shadow(0 40px 60px rgba(32,31,27,0.22))" }}>
        <svg width={560} height={600} viewBox="0 0 280 300">
          <rect x={30} y={120} width={220} height={160} rx={14} fill={COLORS.green} />
          <rect x={20} y={92} width={240} height={46} rx={10} fill={COLORS.deepGreen} />
          <rect x={126} y={92} width={28} height={188} fill={COLORS.gold} />
          {/* fiyonk */}
          <ellipse cx={112} cy={76} rx={34} ry={20} fill={COLORS.gold} transform="rotate(-22 112 76)" />
          <ellipse cx={168} cy={76} rx={34} ry={20} fill={COLORS.gold} transform="rotate(22 168 76)" />
          <circle cx={140} cy={82} r={13} fill={COLORS.blushDeep} />
          {/* kutudan taşan çiçekler */}
          <g transform="translate(52 120) scale(0.5)"><Flower size={100} /></g>
          <g transform="translate(190 112) scale(0.42)"><Flower size={100} color={COLORS.blushDeep} /></g>
        </svg>
      </div>
      <div
        style={{
          marginTop: 40,
          fontFamily: FONT,
          fontWeight: 700,
          fontSize: 46,
          color: COLORS.green,
          opacity: interpolate(frame, [18, 34], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
          letterSpacing: 2,
        }}
      >
        Küçük jest, büyük etki
      </div>
    </AbsoluteFill>
  );
};

// ── Sahne 4: CTA ─────────────────────────────────────────────────
export const CtaScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({ frame, fps, config: { damping: 13 } });
  const pulse = 1 + Math.sin(frame / 7) * 0.025;

  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(120% 90% at 50% 30%, ${COLORS.green} 0%, ${COLORS.deepGreen} 70%)`,
        alignItems: "center",
        justifyContent: "center",
        gap: 50,
        paddingBottom: 300,
      }}
    >
      {/* arka plan çiçekleri */}
      {[
        [100, 220, 150, 0.15],
        [860, 330, 180, 0.13],
        [140, 1430, 130, 0.13],
        [880, 1540, 160, 0.14],
      ].map(([x, y, s, o], i) => (
        <div key={i} style={{ position: "absolute", left: Number(x), top: Number(y), opacity: Number(o), transform: `rotate(${frame / 3 + i * 45}deg)` }}>
          <Flower size={Number(s)} color={COLORS.cream} center={COLORS.gold} />
        </div>
      ))}
      <div style={{ transform: `scale(${0.8 + enter * 0.2})`, opacity: enter }}>
        <Wordmark size={72} />
      </div>
      <div
        style={{
          transform: `scale(${enter * pulse})`,
          backgroundColor: COLORS.gold,
          borderRadius: 999,
          padding: "34px 76px",
          fontFamily: FONT,
          fontWeight: 900,
          fontSize: 54,
          color: COLORS.deepGreen,
          boxShadow: `0 0 70px ${COLORS.gold}55`,
        }}
      >
        Şimdi keşfet →
      </div>
      <div
        style={{
          fontFamily: FONT,
          fontWeight: 700,
          fontSize: 38,
          color: COLORS.cream,
          opacity: interpolate(frame, [14, 30], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
          letterSpacing: 2,
          textAlign: "center",
          lineHeight: 1.6,
        }}
      >
        florivatr.com
        <br />
        <span style={{ color: COLORS.blush }}>@floriva.com.tr</span>
      </div>
    </AbsoluteFill>
  );
};
