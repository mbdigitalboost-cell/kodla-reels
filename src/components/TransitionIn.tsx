import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, Easing } from "remotion";
import type { TransitionType } from "../lib/types";

// Gelen sahnenin ilk `frames` karesinde giriş efekti.
// Sahneler sabit zamanlarda başladığı için ses/altyazı senkronu bozulmaz.
export const TransitionIn: React.FC<{ type: TransitionType; frames: number; children: React.ReactNode }> = ({
  type,
  frames,
  children,
}) => {
  const frame = useCurrentFrame();
  if (type === "cut" || frames <= 0) return <AbsoluteFill>{children}</AbsoluteFill>;
  const t = interpolate(frame, [0, frames], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  let style: React.CSSProperties = {};
  switch (type) {
    case "fade":
      style = { opacity: t };
      break;
    case "zoom":
      style = { opacity: t, transform: `scale(${1.18 - 0.18 * t})` };
      break;
    case "slideUp":
      style = { transform: `translateY(${(1 - t) * 1920}px)` };
      break;
    case "slideLeft":
      style = { transform: `translateX(${(1 - t) * 1080}px)` };
      break;
    case "wipe":
      style = { clipPath: `circle(${t * 120}% at 50% 55%)` };
      break;
    case "blur":
      style = { opacity: t, filter: `blur(${(1 - t) * 24}px)` };
      break;
    case "flash":
      return (
        <AbsoluteFill>
          {children}
          <AbsoluteFill style={{ backgroundColor: "#FFFFFF", opacity: 1 - t }} />
        </AbsoluteFill>
      );
  }
  return <AbsoluteFill style={style}>{children}</AbsoluteFill>;
};
