import { describe, expect, it } from "vitest";
import { countCompletedSets, formatTimer, toggleExerciseSet } from "@/lib/forma-data";

describe("workout set completion", () => {
  it("marks one set complete and toggles it off when tapped again", () => {
    const marked = toggleExerciseSet({}, "goblet-squat", 1);
    expect(marked["goblet-squat"]).toEqual([1]);
    expect(countCompletedSets(marked)).toBe(1);

    const unmarked = toggleExerciseSet(marked, "goblet-squat", 1);
    expect(unmarked["goblet-squat"]).toEqual([]);
    expect(countCompletedSets(unmarked)).toBe(0);
  });

  it("counts completed sets across exercises", () => {
    const withSquat = toggleExerciseSet({}, "goblet-squat", 1);
    const withPushup = toggleExerciseSet(withSquat, "tempo-push-up", 2);
    expect(countCompletedSets(withPushup)).toBe(2);
  });
});

describe("session timer", () => {
  it("formats the 15-minute recovery start as 15:00", () => {
    expect(formatTimer(900)).toBe("15:00");
    expect(formatTimer(65)).toBe("01:05");
  });
});
