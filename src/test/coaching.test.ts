import { describe, expect, it } from "vitest";
import {
  adherence,
  calculateStreak,
  exerciseSchema,
  setLogSchema,
  youtubeId,
  planSchema,
} from "@/lib/coaching";
describe("Coaching account rules", () => {
  it("allows shared starter library IDs in assigned workout plans", () => {
    expect(
      planSchema.safeParse({
        name: "Full body",
        description: "",
        estimated_minutes: 45,
        client_id: "10000000-0000-4000-8000-000000000001",
        assigned_date: "2026-12-23",
        items: [
          {
            exercise_id: "10000000-0000-0000-0000-000000000001",
            sets: 3,
            reps: "10",
            rest_seconds: 60,
            position: 0,
          },
        ],
      }).success,
    ).toBe(true);
  });
  it("keeps streaks continuous across completed workout and recovery dates", () => {
    expect(
      calculateStreak(["2026-12-21", "2026-12-22", "2026-12-23", "2026-12-23"], "2026-12-23"),
    ).toBe(3);
    expect(calculateStreak(["2026-12-20", "2026-12-22"], "2026-12-23")).toBe(1);
  });
  it("computes adherence from completed assigned workouts and handles an empty week", () => {
    expect(adherence(3, 4)).toBe(75);
    expect(adherence(0, 0)).toBe(0);
  });
  it("accepts actual set reps and weight but rejects negative weight", () => {
    const set = {
      assignment_id: "10000000-0000-4000-8000-000000000001",
      workout_exercise_id: "10000000-0000-4000-8000-000000000002",
      set_number: 1,
      reps: 12,
      weight: 20,
    };
    expect(setLogSchema.parse(set)).toMatchObject({ reps: 12, weight: 20 });
    expect(setLogSchema.safeParse({ ...set, weight: -1 }).success).toBe(false);
  });
  it("accepts YouTube video links and rejects lookalike hosts", () => {
    expect(youtubeId("https://www.youtube.com/watch?v=MeIiIdhvXT4")).toBe("MeIiIdhvXT4");
    expect(youtubeId("https://youtu.be/MeIiIdhvXT4")).toBe("MeIiIdhvXT4");
    expect(youtubeId("https://youtube.com.attacker.example/watch?v=MeIiIdhvXT4")).toBeNull();
    expect(youtubeId("http://youtu.be/MeIiIdhvXT4")).toBeNull();
  });
  it("validates library movement patterns and exercise prescriptions", () => {
    const exercise = {
      name: "Squat",
      movement_pattern: "Squat",
      muscle_group: "Quads",
      default_sets: 3,
      default_reps: "10",
      rest_seconds: 60,
      coaching_cue: "Stay tall",
      youtube_url: "https://youtu.be/MeIiIdhvXT4",
    };
    expect(exerciseSchema.safeParse(exercise).success).toBe(true);
    expect(exerciseSchema.safeParse({ ...exercise, movement_pattern: "Unknown" }).success).toBe(
      false,
    );
  });
});
