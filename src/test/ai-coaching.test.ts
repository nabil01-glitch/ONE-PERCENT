import { describe, it, expect } from "vitest";
import { validateSession, choices, type OriginalItem, type Preferences } from "@/lib/ai-coaching";
import { youtubeId } from "@/lib/coaching";
const original: OriginalItem[] = [
  { id: "squat", name: "Back Squat", pattern: "Squat", sets: 4, reps: "10", rest_seconds: 60 },
];
const p: Preferences = {
  assignmentId: "10000000-0000-4000-8000-000000000001",
  time: 15,
  equipment: "Bodyweight",
  energy: "Low",
  note: "",
  preview: false,
};
const raw = {
  exercises: [
    {
      id: "squat",
      name: "Bodyweight Squat",
      pattern: "Squat",
      sets: 3,
      reps: 10,
      rest_seconds: 30,
      cue: "Move quietly with a controlled tempo.",
    },
  ],
  coachNote: "Controlled volume keeps you on track.",
  needsCoachReview: false,
  estimatedSeconds: 1,
};
describe("AI coaching safeguards", () => {
  it("preserves movement and only allows selected equipment", () => {
    expect(validateSession(raw, original, p).exercises[0]?.name).toBe("Bodyweight Squat");
    expect(() =>
      validateSession(
        { ...raw, exercises: [{ ...raw.exercises[0], name: "DB Split Squat" }] },
        original,
        p,
      ),
    ).toThrow();
    expect(choices(original[0]!, { ...p, equipment: "Hotel Dumbbells" })).toContain(
      "DB Split Squat",
    );
  });
  it("fits controlled tempo, rests, warmup and transitions in the cap", () => {
    expect(validateSession(raw, original, p).estimatedSeconds).toBe(510);
    expect(() =>
      validateSession(
        { ...raw, exercises: [{ ...raw.exercises[0], rest_seconds: 120 }] },
        original,
        p,
      ),
    ).toThrow("time cap");
  });
  it("reduces volume by 25 percent for low energy or jet lag", () => {
    expect(() =>
      validateSession({ ...raw, exercises: [{ ...raw.exercises[0], sets: 4 }] }, original, p),
    ).toThrow("volume");
    expect(() =>
      validateSession({ ...raw, exercises: [{ ...raw.exercises[0], sets: 4 }] }, original, {
        ...p,
        energy: "High",
        note: "jet lag",
      }),
    ).toThrow("volume");
  });
  it("replaces sharp-pain movement with mobility and requires coach review", () => {
    const pain = { ...p, note: "Sharp knee pain" };
    expect(() => validateSession(raw, original, pain)).toThrow();
    const safe = {
      ...raw,
      exercises: [{ ...raw.exercises[0], name: "Gentle Mobility Flow", pattern: "Mobility" }],
      needsCoachReview: true,
    };
    expect(validateSession(safe, original, pain).needsCoachReview).toBe(true);
    expect(() => validateSession({ ...safe, needsCoachReview: false }, original, pain)).toThrow(
      "Coach review",
    );
  });
  it("rejects missing, duplicated or random movement slots", () => {
    expect(() =>
      validateSession({ ...raw, exercises: [raw.exercises[0], raw.exercises[0]] }, original, p),
    ).toThrow();
  });
  it("supports watch, short, Shorts, mobile links and query strings", () => {
    for (const url of [
      "https://youtube.com/watch?v=MeIiIdhvXT4&t=12",
      "https://youtu.be/MeIiIdhvXT4?si=test",
      "https://www.youtube.com/shorts/MeIiIdhvXT4",
      "https://m.youtube.com/watch?v=MeIiIdhvXT4",
    ])
      expect(youtubeId(url)).toBe("MeIiIdhvXT4");
    expect(youtubeId("https://youtube.com.evil/shorts/MeIiIdhvXT4")).toBeNull();
  });
});
