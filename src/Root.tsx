import React from "react";
import { Composition, staticFile } from "remotion";
import { FlorivaReel } from "./FlorivaReel";
import type { Caption } from "@remotion/captions";

const FPS = 30;

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="FlorivaReel"
        component={FlorivaReel}
        durationInFrames={FPS * 15}
        fps={FPS}
        width={1080}
        height={1920}
        defaultProps={{ hasAudio: false }}
        calculateMetadata={async ({ props }) => {
          const res = await fetch(staticFile("captions.json"));
          const captions = (await res.json()) as Caption[];
          const lastMs = captions[captions.length - 1].endMs;
          return {
            durationInFrames: Math.ceil(((lastMs + 900) / 1000) * FPS),
            props,
          };
        }}
      />
    </>
  );
};
