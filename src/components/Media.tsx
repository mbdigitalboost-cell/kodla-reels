import React from "react";
import { Img, OffthreadVideo, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { useBrand } from "../brand/BrandContext";
import { gradeFilter } from "../brand/types";
import { kenBurns } from "../lib/anim";

const resolve = (src: string) => (/^https?:\/\//.test(src) ? src : staticFile(src));
const isVideo = (src: string) => /\.(mp4|mov|webm|m4v)$/i.test(src);

export type MediaProps = {
  src: string;
  kind?: "image" | "video";
  fit?: "cover" | "contain";
  kenBurns?: "in" | "out" | "left" | "right" | "up" | "none";
  strength?: number;
  trimStartMs?: number;
  playbackRate?: number;
  muted?: boolean;
  grade?: boolean; // marka renk düzeltmesi
  style?: React.CSSProperties;
};

// Fotoğraf/video: marka renk düzeltmesi + Ken Burns hareketi.
export const Media: React.FC<MediaProps> = ({
  src,
  kind,
  fit = "cover",
  kenBurns: dir = "in",
  strength = 0.1,
  trimStartMs = 0,
  playbackRate = 1,
  muted = true,
  grade = true,
  style,
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const b = useBrand();
  const video = kind ? kind === "video" : isVideo(src);
  const kb = dir === "none" ? { scale: 1, x: 0, y: 0 } : kenBurns(frame, durationInFrames, dir, video ? strength * 0.5 : strength);

  const common: React.CSSProperties = {
    width: "100%",
    height: "100%",
    objectFit: fit,
    transform: `translate(${kb.x}px, ${kb.y}px) scale(${kb.scale})`,
    filter: grade ? gradeFilter(b) : undefined,
    ...style,
  };

  return video ? (
    <OffthreadVideo
      src={resolve(src)}
      startFrom={Math.round((trimStartMs / 1000) * fps)}
      playbackRate={playbackRate}
      muted={muted}
      style={common}
    />
  ) : (
    <Img src={resolve(src)} style={common} />
  );
};
