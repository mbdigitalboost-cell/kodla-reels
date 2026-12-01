import React, { useCallback, useEffect, useState } from "react";
import {
  AbsoluteFill,
  Audio,
  Sequence,
  staticFile,
  useDelayRender,
  useVideoConfig,
  interpolate,
  useCurrentFrame,
} from "remotion";
import type { Caption } from "@remotion/captions";
import { Captions } from "./Captions";
import { FontStyles } from "./fonts";
import { HookScene, FeatureScene, GiftScene, CtaScene } from "./scenes";

export type ReelProps = {
  hasAudio: boolean;
};

// Cümle sınırlarından (pageBreakAfter) sahne aralıklarını çıkar
const sentenceRanges = (captions: Caption[]): Array<[number, number]> => {
  const ranges: Array<[number, number]> = [];
  let start = 0;
  for (const c of captions) {
    if (c.pageBreakAfter) {
      ranges.push([start, c.endMs]);
      start = c.endMs;
    }
  }
  if (start < captions[captions.length - 1].endMs) {
    ranges.push([start, captions[captions.length - 1].endMs]);
  }
  return ranges;
};

const SceneFade: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const frame = useCurrentFrame();
  const opacity = interpolate(frame, [0, 7], [0, 1], {
    extrapolateRight: "clamp",
  });
  return <AbsoluteFill style={{ opacity }}>{children}</AbsoluteFill>;
};

export const FlorivaReel: React.FC<ReelProps> = ({ hasAudio }) => {
  const { fps, durationInFrames } = useVideoConfig();
  const [captions, setCaptions] = useState<Caption[] | null>(null);
  const { delayRender, continueRender, cancelRender } = useDelayRender();
  const [handle] = useState(() => delayRender());

  const fetchCaptions = useCallback(async () => {
    try {
      const res = await fetch(staticFile("captions.json"));
      setCaptions(await res.json());
      continueRender(handle);
    } catch (e) {
      cancelRender(e);
    }
  }, [continueRender, cancelRender, handle]);

  useEffect(() => {
    fetchCaptions();
  }, [fetchCaptions]);

  if (!captions) return null;

  const ranges = sentenceRanges(captions);
  const scenes = [HookScene, FeatureScene, GiftScene, CtaScene];
  // Koyu arka planlı sahneler (altyazı stilini seçmek için): 1. ve son sahne
  const darkRanges: Array<[number, number]> = [];
  ranges.forEach((r, i) => {
    if (i === 0 || i === ranges.length - 1) darkRanges.push(r);
  });
  if (ranges.length) {
    darkRanges.push([ranges[ranges.length - 1][1], 10 ** 9]); // kuyruk da koyu (CTA)
  }

  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <FontStyles />
      {ranges.map(([startMs], i) => {
        const Scene = scenes[Math.min(i, scenes.length - 1)];
        const from = Math.round((startMs / 1000) * fps);
        const to =
          i + 1 < ranges.length
            ? Math.round((ranges[i + 1][0] / 1000) * fps)
            : durationInFrames;
        return (
          <Sequence key={i} from={from} durationInFrames={to - from}>
            <SceneFade>
              <Scene />
            </SceneFade>
          </Sequence>
        );
      })}
      <Captions captions={captions} darkRanges={darkRanges} />
      {hasAudio ? <Audio src={staticFile("voiceover.mp3")} /> : null}
    </AbsoluteFill>
  );
};
