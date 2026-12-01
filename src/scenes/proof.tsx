import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig, Easing } from "remotion";
import { useBrand, usePalette } from "../brand/BrandContext";
import { Media } from "../components/Media";
import { Img, staticFile } from "remotion";
import { clamp, pop } from "../lib/anim";
import { bodyFont, SceneBase, SceneShell, Words } from "./common";

// 8) Rakam: sayaç + açıklama ("12 saat sıcak", "5.000+ mutlu müşteri")
export const Stat: React.FC<SceneBase & { value: number; prefix?: string; suffix?: string; label: string; decimals?: number; image?: string }> = ({
  tone,
  index,
  value,
  prefix = "",
  suffix = "",
  label,
  decimals = 0,
  image,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const b = useBrand();
  const p = usePalette(tone);
  const t = interpolate(frame, [4, 34], [0, 1], { ...clamp, easing: Easing.out(Easing.exp) });
  const n = (value * t).toLocaleString("tr-TR", { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
  const s = pop(frame, fps, 0, 10, 140);
  const ring = pop(frame, fps, 0, 14, 90);
  return (
    <SceneShell tone={tone} index={index}>
      {image ? (
        <div
          style={{
            width: 560,
            height: 560,
            borderRadius: "50%",
            overflow: "hidden",
            border: `10px solid ${p.primary}`,
            boxShadow: `0 0 0 ${18 + Math.sin(frame / 8) * 6}px ${p.primary}33, 0 40px 80px rgba(0,0,0,0.45)`,
            transform: `scale(${ring}) rotate(${(1 - ring) * -20}deg)`,
            marginBottom: 30,
          }}
        >
          <Img src={/^https?:/.test(image) ? image : staticFile(image)} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${1.1 + frame / 600})` }} />
        </div>
      ) : null}
      <div
        style={{
          fontFamily: b.fonts.display.family,
          fontWeight: Math.max(...b.fonts.display.weights),
          fontSize: image ? 250 : 300,
          lineHeight: 1,
          color: p.hi,
          transform: `scale(${0.7 + s * 0.3})`,
          fontVariantNumeric: "tabular-nums",
          textShadow: tone === "dark" ? `0 0 60px ${p.primary}66` : undefined,
          whiteSpace: "nowrap",
        }}
      >
        {prefix}
        {n}
        <span style={{ fontSize: 150 }}>{suffix}</span>
      </div>
      <div style={{ marginTop: 30 }}>
        <Words text={label} tone={tone} size={70} font="body" delay={16} stagger={2} />
      </div>
    </SceneShell>
  );
};

// 9) Müşteri yorumu: yıldızlar + alıntı kartı
export const Testimonial: React.FC<SceneBase & { quote: string; author: string; stars?: number }> = ({ tone, index, quote, author, stars = 5 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const b = useBrand();
  const p = usePalette(tone);
  const card = pop(frame, fps, 0, 14, 120);
  return (
    <SceneShell tone={tone} index={index}>
      <div
        style={{
          transform: `translateY(${(1 - card) * 300}px) rotate(${(1 - card) * 6 - 1.5}deg)`,
          opacity: card,
          backgroundColor: tone === "dark" ? "rgba(255,255,255,0.08)" : "#FFFFFF",
          border: tone === "dark" ? "1px solid rgba(255,255,255,0.15)" : "none",
          borderRadius: 44,
          padding: "70px 64px",
          boxShadow: "0 30px 80px rgba(0,0,0,0.2)",
          width: 900,
        }}
      >
        <div style={{ display: "flex", gap: 14, marginBottom: 40 }}>
          {Array.from({ length: stars }).map((_, i) => {
            const s = pop(frame, fps, 10 + i * 4, 8, 220);
            return (
              <svg key={i} width={74} height={74} viewBox="0 0 100 100" style={{ transform: `scale(${s}) rotate(${(1 - s) * 90}deg)` }}>
                <path d="M50 6 L62 38 L96 38 L68 58 L79 92 L50 71 L21 92 L32 58 L4 38 L38 38 Z" fill="#F5B300" />
              </svg>
            );
          })}
        </div>
        <div style={{ fontFamily: b.fonts.display.family, fontSize: 200, lineHeight: 0.4, color: p.primary, height: 70 }}>“</div>
        <Words text={quote} tone={tone} size={62} font="body" align="left" delay={14} stagger={1} />
        <div style={{ marginTop: 40, ...bodyFont(b), fontSize: 38, color: p.sub, opacity: interpolate(frame, [30, 42], [0, 1], clamp) }}>
          — {author}
        </div>
      </div>
    </SceneShell>
  );
};

// 10) Karşılaştırma: "Sıradan" vs "Biz" tablosu
export const Comparison: React.FC<
  SceneBase & { leftTitle?: string; rightTitle?: string; rows: Array<{ label: string; left: boolean; right: boolean }> }
> = ({ tone, index, leftTitle = "Sıradan", rightTitle, rows }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const b = useBrand();
  const p = usePalette(tone);
  const Mark: React.FC<{ ok: boolean; delay: number }> = ({ ok, delay }) => {
    const s = pop(frame, fps, delay, 9, 230);
    return (
      <div
        style={{
          width: 76,
          height: 76,
          borderRadius: "50%",
          backgroundColor: ok ? p.primary : "rgba(150,150,150,0.25)",
          color: ok ? (tone === "dark" ? b.colors.dark : "#FFF") : "#999",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: 46,
          fontWeight: 900,
          fontFamily: "sans-serif",
          transform: `scale(${s})`,
        }}
      >
        {ok ? "✓" : "✕"}
      </div>
    );
  };
  const head = { ...bodyFont(b), fontSize: 40, color: p.text, width: 200, textAlign: "center" as const };
  return (
    <SceneShell tone={tone} index={index}>
      <div style={{ width: 940 }}>
        <div style={{ display: "flex", justifyContent: "flex-end", gap: 20, marginBottom: 30 }}>
          <div style={{ ...head, opacity: 0.6 }}>{leftTitle}</div>
          <div style={{ ...head, color: p.hi }}>{rightTitle ?? b.name}</div>
        </div>
        {rows.map((r, i) => {
          const s = pop(frame, fps, 4 + i * 8);
          return (
            <div
              key={r.label}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 20,
                padding: "26px 0",
                borderTop: `2px solid ${tone === "dark" ? "rgba(255,255,255,0.12)" : "rgba(0,0,0,0.08)"}`,
                opacity: s,
                transform: `translateX(${(1 - s) * -80}px)`,
              }}
            >
              <div style={{ flex: 1, ...bodyFont(b), fontSize: 44, color: p.text }}>{r.label}</div>
              <div style={{ width: 200, display: "flex", justifyContent: "center" }}>
                <Mark ok={r.left} delay={8 + i * 8} />
              </div>
              <div style={{ width: 200, display: "flex", justifyContent: "center" }}>
                <Mark ok={r.right} delay={12 + i * 8} />
              </div>
            </div>
          );
        })}
      </div>
    </SceneShell>
  );
};

// 11) Önce / Sonra: kayan ayraçla iki görsel
export const BeforeAfter: React.FC<
  SceneBase & { before: { label: string; image?: string }; after: { label: string; image?: string } }
> = ({ tone, index, before, after }) => {
  const frame = useCurrentFrame();
  const b = useBrand();
  const p = usePalette(tone);
  const x = interpolate(frame, [10, 40], [1, 0.5], { ...clamp, easing: Easing.inOut(Easing.cubic) }) + Math.sin(frame / 18) * 0.015;
  const panel = (side: { label: string; image?: string }, isAfter: boolean) => (
    <AbsoluteFill
      style={{
        background: side.image ? undefined : isAfter ? `linear-gradient(160deg, ${p.primary}, ${b.colors.dark2})` : "linear-gradient(160deg,#9a9a9a,#555)",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      {side.image ? <Media src={side.image} kenBurns="none" grade={isAfter} style={!isAfter ? { filter: "grayscale(0.6) brightness(0.85)" } : undefined} /> : null}
    </AbsoluteFill>
  );
  const label = (text: string, right: boolean) => (
    <div
      style={{
        position: "absolute",
        top: 300,
        [right ? "right" : "left"]: 60,
        backgroundColor: "rgba(0,0,0,0.55)",
        color: "#FFF",
        padding: "16px 32px",
        borderRadius: 999,
        ...bodyFont(b),
        fontSize: 40,
        letterSpacing: 3,
      }}
    >
      {text}
    </div>
  );
  return (
    <AbsoluteFill>
      {panel(before, false)}
      <AbsoluteFill style={{ clipPath: `inset(0 0 0 ${x * 100}%)` }}>{panel(after, true)}</AbsoluteFill>
      <div style={{ position: "absolute", left: `${x * 100}%`, top: 0, bottom: 0, width: 8, marginLeft: -4, backgroundColor: "#FFF", boxShadow: "0 0 30px rgba(0,0,0,0.4)" }} />
      {label(before.label, false)}
      {x < 0.9 ? label(after.label, true) : null}
    </AbsoluteFill>
  );
};
