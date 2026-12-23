import { z } from "zod";
import type { Tables } from "@/integrations/supabase/types";

export type LibraryExercise = Tables<"exercises">;
export type CoachingProfile = Tables<"profiles">;
export type Assignment = Tables<"workout_assignments">;
export type Workout = Tables<"workouts">;
export type WorkoutItem = Tables<"workout_exercises">;
export type SetLog = Tables<"set_logs">;
export type WorkoutLog = Tables<"workout_logs">;
export type RecoveryLog = Tables<"recovery_logs">;
export const movementPatterns = [
  "Squat",
  "Hinge",
  "Push",
  "Pull",
  "Carry",
  "Core",
  "Mobility",
] as const;
export const youtubeId = (value: string): string | null => {
  try {
    const url = new URL(value);
    if (url.protocol !== "https:") return null;
    const host = url.hostname.toLowerCase();
    const id =
      host === "youtu.be"
        ? url.pathname.slice(1).split("/")[0]
        : ["youtube.com", "www.youtube.com", "m.youtube.com"].includes(host)
          ? (url.searchParams.get("v") ?? /^\/(?:embed|shorts)\/([^/]+)/.exec(url.pathname)?.[1])
          : null;
    return id && /^[\w-]{11}$/.test(id) ? id : null;
  } catch {
    return null;
  }
};
export const exerciseSchema = z.object({
  id: z.string().guid().optional(),
  name: z.string().trim().min(1).max(160),
  movement_pattern: z.enum(movementPatterns),
  muscle_group: z.string().trim().min(1).max(160),
  default_sets: z.number().int().min(1).max(12),
  default_reps: z.string().trim().min(1).max(100),
  rest_seconds: z.number().int().min(0).max(900),
  coaching_cue: z.string().max(1000),
  youtube_url: z
    .string()
    .refine((value) => youtubeId(value) !== null, "Use a valid HTTPS YouTube video link."),
});
export const planSchema = z.object({
  name: z.string().trim().min(1).max(160),
  description: z.string().max(1000),
  estimated_minutes: z.number().int().min(5).max(240),
  client_id: z.string().guid(),
  assigned_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  items: z
    .array(
      z.object({
        exercise_id: z.string().guid(),
        sets: z.number().int().min(1).max(12),
        reps: z.string().min(1).max(100),
        rest_seconds: z.number().int().min(0).max(900),
        position: z.number().int().min(0),
      }),
    )
    .min(1)
    .max(40),
});
export const setLogSchema = z.object({
  assignment_id: z.string().guid(),
  workout_exercise_id: z.string().guid(),
  set_number: z.number().int().min(1).max(12),
  reps: z.number().int().min(0).max(1000),
  weight: z.number().min(0).max(999999),
  remove: z.boolean().default(false),
});
export function calculateStreak(dates: string[], today: string): number {
  const unique = new Set(dates);
  const cursor = new Date(`${today}T12:00:00Z`);
  if (!unique.has(today)) cursor.setUTCDate(cursor.getUTCDate() - 1);
  let streak = 0;
  while (unique.has(cursor.toISOString().slice(0, 10))) {
    streak++;
    cursor.setUTCDate(cursor.getUTCDate() - 1);
  }
  return streak;
}
export function adherence(completed: number, assigned: number): number {
  return assigned === 0 ? 0 : Math.min(100, Math.round((completed / assigned) * 100));
}
export function localDate(): string {
  const date = new Date();
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}
