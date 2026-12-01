import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { useBrand, usePalette } from "../brand/BrandContext";
import { Motif } from "../components/Motif";
import { ProductVisual } from "../components/ProductVisual";
import { Media } from "../components/Media";
import { clamp, drift, pop } from "../lib/anim";
import { bodyFont, Kicker, SceneBase, SceneShell, Words } from "./common";

// 4) Ürün kahramanı: ürün ortada, arkada ışık halkası, başlık + rozet
export const ProductHero: React.FC<SceneBase & { image?: string; title?: string; badge?: string; shape?: "bottle" | "pendant" | "box" }> = ({
  tone,
  index,
  image,
  title,
  badge,
  shape,
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const p = usePalette(tone);
  const s = pop(frame, fps, 0, 12, 100);
  const float = Math.sin(frame / 20) * 12;
  return (
    <SceneShell tone={tone} index={index} justify="flex-start">
      {title ? <Words text={title} tone={tone} size={92} /> : null}
      <div style={{ position: "relative", marginTop: 50, display: "flex", justifyContent: "center", alignItems: "center" }}>
        <div
          style={{
            position: "absolute",
            width: 760,
            height: 760,
            borderRadius: "50%",
            background: `radial-gradient(circle, ${p.primary}55 0%, transparent 65%)`,
            transform: `scale(${0.6 + s * 0.4 + Math.sin(frame / 15) * 0.03})`,
          }}
        />
        <div style={{ transform: `translateY(${(1 - s) * 200 + float}px) scale(${(0.8 + s * 0.2) * drift(frame, durationInFrames, 0.04)})` }}>
          <ProductVisual image={image} shape={shape} height={760} />
        </div>
        {badge ? (
          <div style={{ position: "absolute", right: -20, top: 40, transform: "rotate(10deg)" }}>
            <Kicker text={badge} tone={tone} delay={14} />
          </div>
        ) : null}
      </div>
    </SceneShell>
  );
};

// 5) Ürün yakın plan: yavaş zoom + sırayla çıkan açıklama noktaları
export const ProductZoom: React.FC<
  SceneBase & { image?: string; callouts?: Array<{ x: number; y: number; label: string }>; kenBurns?: "in" | "out" | "left" | "right" | "up" }
> = ({ tone, index, image, callouts = [], kenBurns = "in" }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const b = useBrand();
  const p = usePalette(tone);
  return (
    <SceneShell tone={tone} index={index} wordmark={false} motifs={!image} bottomSafe={0}>
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
        {image ? (
          <Media src={image} kenBurns={kenBurns} strength={0.16} />
        ) : (
          <div style={{ transform: `scale(${1.25 * drift(frame, durationInFrames, 0.15)})` }}>
            <ProductVisual height={1000} />
          </div>
        )}
      </AbsoluteFill>
      {callouts.map((c, i) => {
        const s = pop(frame, fps, 8 + i * 12);
        const left = c.x > 540;
        return (
          <div key={i} style={{ position: "absolute", left: c.x, top: c.y, transform: `scale(${s})` }}>
            <div
              style={{
                width: 34,
                height: 34,
                borderRadius: "50%",
                backgroundColor: p.primary,
                boxShadow: `0 0 0 ${10 + Math.sin(frame / 6) * 6}px ${p.primary}55`,
                transform: "translate(-50%,-50%)",
              }}
            />
            <div
              style={{
                position: "absolute",
                top: -30,
                [left ? "right" : "left"]: 40,
                whiteSpace: "nowrap",
                backgroundColor: tone === "dark" ? "rgba(0,0,0,0.6)" : "#FFFFFF",
                color: tone === "dark" ? "#FFFFFF" : b.colors.textOnLight,
                padding: "14px 26px",
                borderRadius: 18,
                fontSize: 38,
                ...bodyFont(b),
                boxShadow: "0 10px 30px rgba(0,0,0,0.2)",
              }}
            >
              {c.label}
            </div>
          </div>
        );
      })}
    </SceneShell>
  );
};

// 6) Özellik listesi: ürün solda, kartlar sağdan kayarak gelir
export const FeatureList: React.FC<SceneBase & { items: string[]; title?: string; image?: string }> = ({ tone, index, items, title, image }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const b = useBrand();
  const p = usePalette(tone);
  const prod = pop(frame, fps, 0, 14);
  return (
    <SceneShell tone={tone} index={index} justify="flex-start">
      {title ? <Words text={title} tone={tone} size={84} /> : null}
      <div style={{ position: "relative", width: "100%", flex: 1 }}>
        <div style={{ position: "absolute", left: -100, top: 60, transform: `rotate(-7deg) translateX(${(1 - prod) * -400}px)` }}>
          <ProductVisual image={image} height={820} />
        </div>
        <div style={{ position: "absolute", right: -20, top: title ? 140 : 260, display: "flex", flexDirection: "column", gap: 40 }}>
          {items.map((it, i) => {
            const s = pop(frame, fps, 8 + i * 10, 13, 170);
            return (
              <div
                key={it}
                style={{
                  transform: `translateX(${(1 - s) * 500}px)`,
                  opacity: s,
                  backgroundColor: p.card,
                  border: tone === "dark" ? "1px solid rgba(255,255,255,0.14)" : "none",
                  borderRadius: 999,
                  padding: "28px 40px",
                  display: "flex",
                  alignItems: "center",
                  gap: 22,
                  boxShadow: "0 18px 40px rgba(0,0,0,0.14)",
                  maxWidth: 600,
                }}
              >
                <Motif kind={b.motif === "none" ? "star" : b.motif} size={46} color={p.primary} color2={b.colors.accent} />
                <span style={{ ...bodyFont(b), fontSize: 40, color: p.text, lineHeight: 1.15 }}>{it}</span>
              </div>
            );
          })}
        </div>
      </div>
    </SceneShell>
  );
};

// 7) Hediye/vesile: kutu + başlık ("Anneler Günü", "Yılbaşı"…)
export const Gift: React.FC<SceneBase & { title: string; sub?: string }> = ({ tone, index, title, sub }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const b = useBrand();
  const p = usePalette(tone);
  const rise = pop(frame, fps, 0, 18, 70);
  const lid = interpolate(frame, [14, 30], [0, 1], clamp);
  const float = Math.sin(frame / 25) * 10;
  return (
    <SceneShell tone={tone} index={index}>
      <div style={{ transform: `translateY(${(1 - rise) * 160 + float}px)`, filter: "drop-shadow(0 40px 60px rgba(0,0,0,0.25))" }}>
        <svg width={520} height={560} viewBox="0 0 280 300">
          <rect x={30} y={120} width={220} height={160} rx={14} fill={b.colors.dark2} />
          <g transform={`translate(0 ${-lid * 30}) rotate(${-lid * 8} 20 110)`}>
            <rect x={20} y={92} width={240} height={46} rx={10} fill={b.colors.dark} />
            <rect x={126} y={92} width={28} height={46} fill={p.primary} />
            <ellipse cx={112} cy={76} rx={34} ry={20} fill={p.primary} transform="rotate(-22 112 76)" />
            <ellipse cx={168} cy={76} rx={34} ry={20} fill={p.primary} transform="rotate(22 168 76)" />
            <circle cx={140} cy={82} r={13} fill={b.colors.accent} />
          </g>
          <rect x={126} y={138} width={28} height={142} fill={p.primary} />
          {lid > 0.5
            ? [0, 1, 2, 3, 4].map((i) => (
                <g key={i} transform={`translate(${70 + i * 32} ${110 - lid * (40 + (i % 2) * 30)}) scale(0.3)`} opacity={lid}>
                  <Motif kind={b.motif === "none" ? "star" : b.motif} size={100} color={i % 2 ? b.colors.accent : p.primary} />
                </g>
              ))
            : null}
        </svg>
      </div>
      <div style={{ marginTop: 30 }}>
        <Words text={title} tone={tone} size={88} delay={10} />
      </div>
      {sub ? (
        <div style={{ marginTop: 24 }}>
          <Words text={sub} tone={tone} size={44} font="body" delay={22} stagger={1} color={p.sub} />
        </div>
      ) : null}
    </SceneShell>
  );
};
