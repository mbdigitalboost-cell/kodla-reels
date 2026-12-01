import React from "react";
import { AbsoluteFill, Audio, interpolate, Sequence, staticFile, useVideoConfig } from "remotion";
import { BrandProvider } from "./brand/BrandContext";
import { Fonts } from "./brand/Fonts";
import { Captions, CaptionZone } from "./components/Captions";
import { TransitionIn } from "./components/TransitionIn";
import { SCENES } from "./scenes";
import type { ReelProps } from "./lib/types";

const OVERLAP = 8; // geçiş kare sayısı

export const Reel: React.FC<ReelProps> = ({ storyboard, brand, captions, timeline, totalMs }) => {
  const { fps, durationInFrames } = useVideoConfig();
  if (!storyboard || !brand || !timeline) return null;

  const toF = (ms: number) => Math.round((ms / 1000) * fps);
  const zones: CaptionZone[] = timeline.map((t) => ({
    startMs: t.startMs,
    endMs: t.endMs,
    variant: SCENES[t.type]?.media ? "media" : t.tone,
  }));

  // Müzik: konuşma varken kısılır (ducking), başta/sonda yumuşak geçiş
  const music = storyboard.music;
  const speaking = (ms: number) => !!captions?.some((c) => ms >= c.startMs - 150 && ms <= c.endMs + 150);
  const musicVolume = (f: number) => {
    if (!music) return 0;
    const ms = (f / fps) * 1000;
    const base = speaking(ms) ? music.duckTo ?? 0.08 : music.volume ?? 0.3;
    const fade = Math.min(interpolate(f, [0, 12], [0, 1], { extrapolateRight: "clamp" }), interpolate(f, [durationInFrames - 30, durationInFrames], [1, 0], { extrapolateLeft: "clamp" }));
    return base * fade;
  };

  return (
    <BrandProvider brand={brand}>
      <AbsoluteFill style={{ backgroundColor: brand.colors.dark }}>
        <Fonts />
        {timeline.map((t, i) => {
          const entry = SCENES[t.type];
          if (!entry) throw new Error(`Bilinmeyen sahne: ${t.type}`);
          const Scene = entry.component;
          const transition = i === 0 ? "cut" : t.transition ?? (entry.media ? "zoom" : "fade");
          const prevFrames = i > 0 ? toF(timeline[i - 1].endMs) - toF(timeline[i - 1].startMs) : 0;
          const ov = transition === "cut" || i === 0 ? 0 : Math.max(3, Math.min(OVERLAP, Math.floor(prevFrames * 0.3)));
          const from = Math.max(0, toF(t.startMs) - ov);
          const to = i === timeline.length - 1 ? durationInFrames : toF(t.endMs);
          return (
            <Sequence key={i} from={from} durationInFrames={Math.max(1, to - from)}>
              <TransitionIn type={transition} frames={ov}>
                <Scene {...(t.props ?? {})} tone={t.tone} index={i} />
              </TransitionIn>
            </Sequence>
          );
        })}
        {storyboard.captions?.enabled !== false && captions && captions.length ? <Captions captions={captions} zones={zones} /> : null}
        {storyboard.voiceover ? <Audio src={staticFile(storyboard.voiceover)} /> : null}
        {music ? (
          <Sequence from={0} durationInFrames={toF(totalMs ?? 0) || durationInFrames}>
            <Audio src={staticFile(music.src)} volume={musicVolume} startFrom={toF(music.startMs ?? 0)} />
          </Sequence>
        ) : null}
      </AbsoluteFill>
    </BrandProvider>
  );
};
