import React, { useMemo } from "react";
import { AbsoluteFill, Sequence, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { createTikTokStyleCaptions } from "@remotion/captions";
import type { Caption, TikTokPage } from "@remotion/captions";
import { useBrand } from "../brand/BrandContext";

// Ekranda en çok 3-4 kelime
const SWITCH_MS = 900;

export type CaptionVariant = "dark" | "light" | "media";
export type CaptionZone = { startMs: number; endMs: number; variant: CaptionVariant };

const Page: React.FC<{ page: TikTokPage; variant: CaptionVariant }> = ({ page, variant }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const b = useBrand();
  const now = page.startMs + (frame / fps) * 1000;
  const popIn = spring({ frame, fps, config: { damping: 14, stiffness: 240 } });

  const base = variant === "light" ? b.colors.textOnLight : "#FFFFFF";
  const hi = variant === "light" ? b.colors.primary : b.colors.accent;
  const box: React.CSSProperties =
    variant === "media"
      ? {}
      : {
          backgroundColor: variant === "dark" ? "rgba(10,10,10,0.5)" : "rgba(255,255,255,0.82)",
          borderRadius: 28,
          padding: "24px 40px",
          backdropFilter: "blur(6px)",
        };

  return (
    <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center" }}>
      {/* güvenli alan: alttaki ~330px Instagram arayüzüne ayrıldı */}
      <div style={{ marginBottom: 330, maxWidth: 900, textAlign: "center", transform: `scale(${0.88 + popIn * 0.12})`, ...box }}>
        <div
          style={{
            fontFamily: b.fonts.body.family,
            fontWeight: Math.max(...b.fonts.body.weights),
            fontSize: 74,
            lineHeight: 1.16,
            whiteSpace: "pre-wrap",
            color: base,
            textShadow: variant === "media" ? "0 4px 18px rgba(0,0,0,0.75), 0 0 2px rgba(0,0,0,0.9)" : undefined,
            WebkitTextStroke: variant === "media" ? "1.5px rgba(0,0,0,0.35)" : undefined,
          }}
        >
          {page.tokens.map((t, i) => {
            const active = t.fromMs <= now && t.toMs > now;
            const done = t.toMs <= now;
            return (
              <span
                key={`${t.fromMs}-${i}`}
                style={{
                  color: active ? hi : done || variant === "media" ? base : variant === "light" ? "rgba(0,0,0,0.38)" : "rgba(255,255,255,0.55)",
                  display: "inline-block",
                  transform: active ? "translateY(-4px) scale(1.06)" : undefined,
                }}
              >
                {t.text}
              </span>
            );
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const Captions: React.FC<{ captions: Caption[]; zones: CaptionZone[] }> = ({ captions, zones }) => {
  const { fps } = useVideoConfig();
  const { pages } = useMemo(
    () => createTikTokStyleCaptions({ captions, combineTokensWithinMilliseconds: SWITCH_MS }),
    [captions],
  );
  return (
    <AbsoluteFill>
      {pages.map((page, i) => {
        const next = pages[i + 1];
        const from = Math.round((page.startMs / 1000) * fps);
        const to = Math.round(
          Math.min(next ? (next.startMs / 1000) * fps : Infinity, ((page.startMs + SWITCH_MS + 600) / 1000) * fps),
        );
        if (to - from <= 0) return null;
        const zone = zones.find((z) => page.startMs >= z.startMs && page.startMs < z.endMs);
        return (
          <Sequence key={i} from={from} durationInFrames={to - from}>
            <Page page={page} variant={zone?.variant ?? "dark"} />
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};
