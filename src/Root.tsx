import React from "react";
import { Composition, staticFile } from "remotion";
import type { Caption } from "@remotion/captions";
import { Reel } from "./Reel";
import { buildTimeline } from "./lib/timing";
import { defaultTone } from "./scenes";
import type { ReelProps, Storyboard } from "./lib/types";
import type { Brand } from "./brand/types";

const FPS = 30;

const getJson = async <T,>(path: string): Promise<T | null> => {
  const res = await fetch(staticFile(path));
  if (!res.ok) return null;
  return (await res.json()) as T;
};

// Render: npx remotion render Reel out/x.mp4 --props='{"videoId":"<klasör>"}'
// Video klasörü: public/videos/<videoId>/ (storyboard.json, captions.json?, beats.json?, medya)
export const RemotionRoot: React.FC = () => (
  <Composition
    id="Reel"
    component={Reel}
    fps={FPS}
    width={1080}
    height={1920}
    durationInFrames={FPS * 15}
    defaultProps={{ videoId: "zephira-test" } as ReelProps}
    calculateMetadata={async ({ props }) => {
      const dir = `videos/${props.videoId}`;
      const storyboard = await getJson<Storyboard>(`${dir}/storyboard.json`);
      if (!storyboard) throw new Error(`Storyboard yok: public/${dir}/storyboard.json`);
      const brand = await getJson<Brand>(`brands/${storyboard.brand}/brand.json`);
      if (!brand) throw new Error(`Marka yok: public/brands/${storyboard.brand}/brand.json`);
      const captions = await getJson<Caption[]>(`${dir}/captions.json`);
      const beatsFile = storyboard.mode === "edit" || storyboard.music ? await getJson<{ beats: number[] }>(`${dir}/beats.json`) : null;
      const beats = beatsFile?.beats ?? null;
      const { timeline, totalMs } = buildTimeline(storyboard, captions, beats, defaultTone);
      return {
        durationInFrames: Math.max(FPS, Math.ceil((totalMs / 1000) * FPS)),
        props: { ...props, storyboard, brand, captions, beats, timeline, totalMs },
      };
    }}
  />
);
