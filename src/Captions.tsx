import React, { useMemo } from "react";
import {
  AbsoluteFill,
  Sequence,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { createTikTokStyleCaptions } from "@remotion/captions";
import type { Caption, TikTokPage } from "@remotion/captions";
import { COLORS, FONT } from "./palette";

// Ekranda aynı anda en çok 3-4 kelime (makale kuralı)
const SWITCH_CAPTIONS_EVERY_MS = 900;

const CaptionPage: React.FC<{ page: TikTokPage; dark: boolean }> = ({ page, dark }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const absoluteTimeMs = page.startMs + (frame / fps) * 1000;

  const pop = spring({ frame, fps, config: { damping: 14, stiffness: 240 } });

  return (
    <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center" }}>
      <div
        style={{
          // Güvenli alan: alttaki arayüz bölgesinin (≈300px) üstünde
          marginBottom: 330,
          maxWidth: 880,
          textAlign: "center",
          transform: `scale(${0.9 + pop * 0.1})`,
          backgroundColor: dark ? "rgba(18,26,20,0.55)" : "rgba(247,240,228,0.82)",
          borderRadius: 28,
          padding: "26px 42px",
          backdropFilter: "blur(4px)",
        }}
      >
        <div
          style={{
            fontFamily: FONT,
            fontWeight: 900,
            fontSize: 72,
            lineHeight: 1.18,
            whiteSpace: "pre-wrap",
            color: dark ? COLORS.white : COLORS.ink,
            textTransform: "none",
          }}
        >
          {page.tokens.map((token, i) => {
            const isActive = token.fromMs <= absoluteTimeMs && token.toMs > absoluteTimeMs;
            const wasActive = token.toMs <= absoluteTimeMs;
            return (
              <span
                key={`${token.fromMs}-${i}`}
                style={{
                  color: isActive ? COLORS.gold : wasActive ? (dark ? COLORS.white : COLORS.ink) : dark ? "rgba(255,255,255,0.55)" : "rgba(32,31,27,0.45)",
                  textShadow: isActive ? `0 0 28px ${COLORS.gold}66` : undefined,
                }}
              >
                {token.text}
              </span>
            );
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const Captions: React.FC<{ captions: Caption[]; darkRanges: Array<[number, number]> }> = ({
  captions,
  darkRanges,
}) => {
  const { fps } = useVideoConfig();
  const { pages } = useMemo(
    () => createTikTokStyleCaptions({ captions, combineTokensWithinMilliseconds: SWITCH_CAPTIONS_EVERY_MS }),
    [captions],
  );

  return (
    <AbsoluteFill>
      {pages.map((page, index) => {
        const nextPage = pages[index + 1] ?? null;
        const startFrame = (page.startMs / 1000) * fps;
        const endFrame = Math.min(
          nextPage ? (nextPage.startMs / 1000) * fps : Infinity,
          startFrame + ((SWITCH_CAPTIONS_EVERY_MS + 500) / 1000) * fps,
        );
        const durationInFrames = endFrame - startFrame;
        if (durationInFrames <= 0) return null;
        const dark = darkRanges.some(([a, b]) => page.startMs >= a && page.startMs < b);
        return (
          <Sequence key={index} from={startFrame} durationInFrames={durationInFrames}>
            <CaptionPage page={page} dark={dark} />
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};
