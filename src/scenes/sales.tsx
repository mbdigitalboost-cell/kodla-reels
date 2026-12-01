import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { useBrand, usePalette } from "../brand/BrandContext";
import { ProductVisual } from "../components/ProductVisual";
import { Wordmark } from "../components/Wordmark";
import { clamp, pop } from "../lib/anim";
import { bodyFont, Kicker, SceneBase, SceneShell, Words } from "./common";

// 12) Fiyat / kampanya: eski fiyat çizilir, yeni fiyat patlar
export const PriceOffer: React.FC<
  SceneBase & { oldPrice?: string; newPrice: string; currency?: string; badge?: string; note?: string; image?: string }
> = ({ tone, index, oldPrice, newPrice, currency = "₺", badge, note, image }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const b = useBrand();
  const p = usePalette(tone);
  const strike = interpolate(frame, [8, 18], [0, 1], clamp);
  const np = pop(frame, fps, 16, 8, 200);
  return (
    <SceneShell tone={tone} index={index} justify="flex-start">
      {badge ? <Kicker text={badge} tone={tone} /> : null}
      <div style={{ marginTop: 36, transform: `scale(${0.9 + pop(frame, fps, 0, 14) * 0.1}) rotate(-2deg)` }}>
        <ProductVisual image={image} height={image ? 600 : 520} />
      </div>
      {oldPrice ? (
        <div style={{ position: "relative", marginTop: 20, ...bodyFont(b, 700), fontSize: 80, color: p.sub, opacity: 0.8 }}>
          {oldPrice} {currency}
          <div style={{ position: "absolute", left: -10, right: -10, top: "52%", height: 8, backgroundColor: "#E53935", transform: `scaleX(${strike})`, transformOrigin: "left", borderRadius: 4 }} />
        </div>
      ) : null}
      <div
        style={{
          fontFamily: b.fonts.display.family,
          fontWeight: Math.max(...b.fonts.display.weights),
          fontSize: 210,
          lineHeight: 1,
          color: p.hi,
          transform: `scale(${np}) rotate(${(1 - np) * -8}deg)`,
          textShadow: tone === "dark" ? `0 0 50px ${p.primary}77` : undefined,
          whiteSpace: "nowrap",
        }}
      >
        {newPrice}
        <span style={{ fontSize: 110 }}> {currency}</span>
      </div>
      {note ? (
        <div style={{ marginTop: 20 }}>
          <Words text={note} tone={tone} size={46} font="body" delay={26} stagger={1} color={p.sub} />
        </div>
      ) : null}
    </SceneShell>
  );
};

// 13) Aciliyet: "Son X adet" + dolan stok çubuğu
export const Urgency: React.FC<SceneBase & { headline: string; stockPercent?: number; note?: string }> = ({
  tone,
  index,
  headline,
  stockPercent = 82,
  note,
}) => {
  const frame = useCurrentFrame();
  const b = useBrand();
  const p = usePalette(tone);
  const fill = interpolate(frame, [10, 40], [0, stockPercent / 100], clamp);
  const pulse = 1 + Math.sin(frame / 4) * 0.02;
  return (
    <SceneShell tone={tone} index={index}>
      <div style={{ transform: `scale(${pulse})` }}>
        <Words text={headline} tone={tone} size={110} />
      </div>
      <div style={{ width: 860, marginTop: 70 }}>
        <div style={{ display: "flex", justifyContent: "space-between", ...bodyFont(b), fontSize: 36, color: p.text, marginBottom: 16 }}>
          <span>Stok durumu</span>
          <span style={{ color: p.hi }}>%{Math.round(fill * 100)} tükendi</span>
        </div>
        <div style={{ height: 40, borderRadius: 20, backgroundColor: tone === "dark" ? "rgba(255,255,255,0.12)" : "rgba(0,0,0,0.08)", overflow: "hidden" }}>
          <div
            style={{
              width: `${fill * 100}%`,
              height: "100%",
              borderRadius: 20,
              background: `repeating-linear-gradient(-45deg, ${p.primary}, ${p.primary} 20px, ${b.colors.accent} 20px, ${b.colors.accent} 40px)`,
              backgroundPositionX: frame * 3,
            }}
          />
        </div>
      </div>
      {note ? (
        <div style={{ marginTop: 50 }}>
          <Words text={note} tone={tone} size={46} font="body" delay={20} stagger={1} color={p.sub} />
        </div>
      ) : null}
    </SceneShell>
  );
};

// 14) Adımlar: 1-2-3 nasıl kullanılır / nasıl sipariş verilir
export const Steps: React.FC<SceneBase & { title?: string; steps: string[] }> = ({ tone, index, title, steps }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const b = useBrand();
  const p = usePalette(tone);
  return (
    <SceneShell tone={tone} index={index}>
      {title ? (
        <div style={{ marginBottom: 60 }}>
          <Words text={title} tone={tone} size={86} />
        </div>
      ) : null}
      <div style={{ display: "flex", flexDirection: "column", gap: 36, width: 900 }}>
        {steps.map((s, i) => {
          const k = pop(frame, fps, 8 + i * 12);
          return (
            <div key={s} style={{ display: "flex", alignItems: "center", gap: 34, opacity: k, transform: `translateX(${(1 - k) * 200}px)` }}>
              <div
                style={{
                  minWidth: 110,
                  height: 110,
                  borderRadius: "50%",
                  backgroundColor: p.primary,
                  color: tone === "dark" ? b.colors.dark : "#FFF",
                  fontFamily: b.fonts.display.family,
                  fontWeight: Math.max(...b.fonts.display.weights),
                  fontSize: 64,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                {i + 1}
              </div>
              <div style={{ ...bodyFont(b), fontSize: 50, color: p.text, lineHeight: 1.15 }}>{s}</div>
            </div>
          );
        })}
      </div>
    </SceneShell>
  );
};

// 15) CTA: logo + nabız atan buton + domain/Instagram
export const CTA: React.FC<SceneBase & { button?: string; sub?: string; showDomain?: boolean; showInstagram?: boolean; image?: string }> = ({
  tone,
  index,
  button,
  sub,
  showDomain = true,
  showInstagram = true,
  image,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const b = useBrand();
  const p = usePalette(tone);
  const enter = pop(frame, fps, 0, 13);
  const btn = pop(frame, fps, 8, 10, 180);
  const pulse = 1 + Math.sin(frame / 6) * 0.03;
  return (
    <SceneShell tone={tone} index={index} wordmark={false} bottomSafe={420}>
      {image ? (
        <div style={{ marginBottom: 60, transform: `translateY(${(1 - enter) * 120 + Math.sin(frame / 18) * 8}px)` }}>
          <ProductVisual image={image} height={560} />
        </div>
      ) : null}
      <div style={{ transform: `scale(${0.8 + enter * 0.2})`, opacity: enter }}>
        <Wordmark color={p.text} size={74} />
      </div>
      {sub ? (
        <div style={{ marginTop: 50 }}>
          <Words text={sub} tone={tone} size={58} font="body" delay={6} stagger={2} />
        </div>
      ) : null}
      <div
        style={{
          marginTop: 60,
          transform: `scale(${btn * pulse})`,
          backgroundColor: p.primary,
          color: tone === "dark" ? b.colors.dark : "#FFF",
          ...bodyFont(b),
          fontSize: 58,
          padding: "36px 80px",
          borderRadius: 999,
          boxShadow: `0 0 ${50 + Math.sin(frame / 6) * 20}px ${p.primary}88`,
          whiteSpace: "nowrap",
        }}
      >
        {button ?? b.cta} →
      </div>
      <div
        style={{
          marginTop: 50,
          textAlign: "center",
          ...bodyFont(b, 700),
          fontSize: 42,
          lineHeight: 1.6,
          color: p.text,
          opacity: interpolate(frame, [16, 30], [0, 1], clamp),
        }}
      >
        {showDomain ? <div>{b.domain}</div> : null}
        {showInstagram && b.instagram ? <div style={{ color: p.hi }}>@{b.instagram}</div> : null}
      </div>
    </SceneShell>
  );
};
