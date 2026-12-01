import { interpolate, spring, Easing } from "remotion";

export const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

// Yaylı giriş (0→1)
export const pop = (frame: number, fps: number, delay = 0, damping = 13, stiffness = 170) =>
  spring({ frame: frame - delay, fps, config: { damping, stiffness } });

// Yumuşak 0→1 (ease-out)
export const ease = (frame: number, from: number, to: number) =>
  interpolate(frame, [from, to], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });

// Sahne sonuna doğru hafif kamera itmesi (her sahne "canlı" kalsın, ekran donmasın)
export const drift = (frame: number, durationInFrames: number, amount = 0.06) =>
  1 + interpolate(frame, [0, Math.max(1, durationInFrames)], [0, amount], clamp);

// Ken Burns: yön + yakınlaşma
export const kenBurns = (
  frame: number,
  duration: number,
  dir: "in" | "out" | "left" | "right" | "up" = "in",
  strength = 0.12,
) => {
  const t = interpolate(frame, [0, Math.max(1, duration)], [0, 1], clamp);
  switch (dir) {
    case "out":
      return { scale: 1 + strength * (1 - t), x: 0, y: 0 };
    case "left":
      return { scale: 1 + strength, x: interpolate(t, [0, 1], [40, -40]), y: 0 };
    case "right":
      return { scale: 1 + strength, x: interpolate(t, [0, 1], [-40, 40]), y: 0 };
    case "up":
      return { scale: 1 + strength, x: 0, y: interpolate(t, [0, 1], [40, -40]) };
    default:
      return { scale: 1 + strength * t, x: 0, y: 0 };
  }
};
