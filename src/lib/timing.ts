import type { Caption } from "@remotion/captions";
import type { Tone } from "../brand/types";
import type { SceneSpec, Storyboard, TimedScene } from "./types";

// Cümle aralıkları: pageBreakAfter işaretli kelimeler cümle sonudur.
// Bir cümlenin aralığı, kendi başından bir sonraki cümlenin başına kadar sürer (aradaki es dahil).
export const sentenceRanges = (captions: Caption[]): Array<[number, number]> => {
  const ends: number[] = [];
  captions.forEach((c, i) => {
    if (c.pageBreakAfter || i === captions.length - 1) ends.push(i);
  });
  const ranges: Array<[number, number]> = [];
  let startIdx = 0;
  for (const endIdx of ends) {
    ranges.push([startIdx === 0 ? 0 : captions[startIdx].startMs, captions[endIdx].endMs]);
    startIdx = endIdx + 1;
  }
  // aralıkları bitiştir
  for (let i = 0; i < ranges.length - 1; i++) ranges[i][1] = ranges[i + 1][0];
  return ranges;
};

const voiceTimeline = (scenes: SceneSpec[], captions: Caption[], tailMs: number) => {
  const ranges = sentenceRanges(captions);
  const S = ranges.length;
  const N = scenes.length;
  const lastEnd = captions[captions.length - 1].endMs + tailMs;
  ranges[S - 1][1] = lastEnd;

  // her sahneye cümle ata (verilmemişse orantılı dağıt)
  const assigned = scenes.map((s, i) =>
    typeof s.sentence === "number" ? Math.min(s.sentence, S - 1) : Math.min(S - 1, Math.floor((i * S) / N)),
  );
  // sahnesi olmayan cümleler bir öncekine eklenir
  const groupOf = new Map<number, number[]>();
  assigned.forEach((s, i) => groupOf.set(s, [...(groupOf.get(s) ?? []), i]));
  const groupStarts = [...groupOf.keys()].sort((a, b) => a - b);

  const out: Array<{ startMs: number; endMs: number }> = new Array(N);
  groupStarts.forEach((sent, gi) => {
    const from = gi === 0 ? 0 : ranges[sent][0];
    const to = gi + 1 < groupStarts.length ? ranges[groupStarts[gi + 1]][0] : lastEnd;
    const idxs = groupOf.get(sent)!;
    const len = (to - from) / idxs.length;
    idxs.forEach((sceneIdx, j) => {
      out[sceneIdx] = { startMs: from + j * len, endMs: from + (j + 1) * len };
    });
  });
  return { slots: out, totalMs: lastEnd };
};

const editTimeline = (scenes: SceneSpec[], beats: number[] | null) => {
  let cursor = 0;
  const avg = beats && beats.length > 1 ? (beats[beats.length - 1] - beats[0]) / (beats.length - 1) : 500;
  const slots = scenes.map((s) => {
    const start = cursor;
    let end: number;
    if (s.beats && beats && beats.length) {
      let i = beats.findIndex((b) => b >= start - 60);
      if (i < 0) i = beats.length - 1;
      const target = i + s.beats;
      end = target < beats.length ? beats[target] : beats[beats.length - 1] + (target - beats.length + 1) * avg;
    } else if (s.beats) {
      end = start + s.beats * avg;
    } else {
      end = start + (s.durationMs ?? 2000);
    }
    cursor = end;
    return { startMs: start, endMs: end };
  });
  return { slots, totalMs: cursor };
};

export const buildTimeline = (
  sb: Storyboard,
  captions: Caption[] | null,
  beats: number[] | null,
  defaultTone: (type: string) => Tone,
): { timeline: TimedScene[]; totalMs: number } => {
  const tail = sb.tailMs ?? 900;
  const { slots, totalMs } =
    sb.mode === "voice" && captions && captions.length
      ? voiceTimeline(sb.scenes, captions, tail)
      : editTimeline(sb.scenes, beats);
  const timeline = sb.scenes.map((s, i) => ({
    ...s,
    ...slots[i],
    tone: s.tone ?? defaultTone(s.type),
  }));
  return { timeline, totalMs };
};
