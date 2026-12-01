import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { useBrand } from "../brand/BrandContext";
import { Media, MediaProps } from "../components/Media";
import { clamp, pop } from "../lib/anim";
import { bodyFont, SceneBase, Words } from "./common";

// Alt karartma: altyazı okunurluğu. Üst karartma: yalnız üstte yazı varsa (topText)
const Shade: React.FC<{ strength?: number; topText?: boolean }> = ({ strength = 0.55, topText }) => (
  <AbsoluteFill
    style={{
      background: `linear-gradient(180deg, rgba(0,0,0,${topText ? 0.72 : strength * 0.5}) 0%, rgba(0,0,0,${topText ? 0.35 : 0}) ${topText ? 26 : 22}%, rgba(0,0,0,0) ${topText ? 42 : 30}%, rgba(0,0,0,0) 55%, rgba(0,0,0,${strength}) 100%)`,
    }}
  />
);

// 16) Tam ekran klip/foto (edit modunun ana sahnesi)
export const MediaFull: React.FC<SceneBase & MediaProps & { overlayText?: string; shade?: number }> = ({
  tone: _tone,
  index: _index,
  overlayText,
  shade = 0.45,
  ...media
}) => (
  <AbsoluteFill style={{ backgroundColor: "#000" }}>
    <Media {...media} />
    <Shade strength={shade} topText={!!overlayText} />
    {overlayText ? (
      <AbsoluteFill style={{ justifyContent: "flex-start", alignItems: "center", paddingTop: 230, paddingLeft: 60, paddingRight: 60 }}>
        <Words text={overlayText} tone="dark" size={100} stagger={2} shadow />
      </AbsoluteFill>
    ) : null}
  </AbsoluteFill>
);

// 17) Medya üstünde büyük başlık (kanca olarak çok güçlü)
export const TextOnMedia: React.FC<SceneBase & MediaProps & { headline: string; sub?: string; position?: "top" | "center" }> = ({
  tone: _tone,
  index: _index,
  headline,
  sub,
  position = "top",
  ...media
}) => {
  const frame = useCurrentFrame();
  const b = useBrand();
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <Media {...media} />
      <Shade strength={0.7} topText={position === "top"} />
      <AbsoluteFill
        style={{
          justifyContent: position === "top" ? "flex-start" : "center",
          alignItems: "center",
          paddingTop: position === "top" ? 240 : 0,
          paddingBottom: position === "center" ? 300 : 0,
          paddingLeft: 60,
          paddingRight: 60,
          gap: 30,
        }}
      >
        <Words text={headline} tone="dark" size={112} stagger={2} shadow />
        {sub ? (
          <div
            style={{
              ...bodyFont(b, 700),
              fontSize: 46,
              color: b.colors.accent,
              opacity: interpolate(frame, [14, 26], [0, 1], clamp),
              textAlign: "center",
              textShadow: "0 4px 16px rgba(0,0,0,0.7)",
            }}
          >
            {sub}
          </div>
        ) : null}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// 18) Kolaj: 2-4 görsel sırayla patlar (ürün çeşitleri, renkler, kullanım anları)
export const Collage: React.FC<SceneBase & { items: string[]; title?: string }> = ({ tone, index: _index, items, title }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const b = useBrand();
  const n = Math.min(items.length, 4);
  const cells =
    n <= 2
      ? [
          { l: 0, t: 0, w: 1, h: 0.5 },
          { l: 0, t: 0.5, w: 1, h: 0.5 },
        ]
      : n === 3
        ? [
            { l: 0, t: 0, w: 1, h: 0.5 },
            { l: 0, t: 0.5, w: 0.5, h: 0.5 },
            { l: 0.5, t: 0.5, w: 0.5, h: 0.5 },
          ]
        : [
            { l: 0, t: 0, w: 0.5, h: 0.5 },
            { l: 0.5, t: 0, w: 0.5, h: 0.5 },
            { l: 0, t: 0.5, w: 0.5, h: 0.5 },
            { l: 0.5, t: 0.5, w: 0.5, h: 0.5 },
          ];
  const gap = 10;
  return (
    <AbsoluteFill style={{ backgroundColor: tone === "dark" ? b.colors.dark : b.colors.light }}>
      {items.slice(0, n).map((src, i) => {
        const c = cells[i];
        const s = pop(frame, fps, i * 5, 13, 160);
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: c.l * 1080 + gap,
              top: c.t * 1920 + gap,
              width: c.w * 1080 - gap * 2,
              height: c.h * 1920 - gap * 2,
              borderRadius: 26,
              overflow: "hidden",
              transform: `scale(${s})`,
              opacity: s,
            }}
          >
            <Media src={src} kenBurns={i % 2 ? "out" : "in"} />
          </div>
        );
      })}
      {title ? (
        <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", paddingBottom: 200 }}>
          <div
            style={{
              backgroundColor: b.colors.primary,
              padding: "24px 48px",
              borderRadius: 999,
              transform: `scale(${pop(frame, fps, n * 5 + 4)}) rotate(-3deg)`,
              boxShadow: "0 20px 60px rgba(0,0,0,0.4)",
            }}
          >
            <span style={{ ...bodyFont(b), fontSize: 64, color: tone === "dark" ? b.colors.dark : "#FFF" }}>{title}</span>
          </div>
        </AbsoluteFill>
      ) : null}
    </AbsoluteFill>
  );
};
