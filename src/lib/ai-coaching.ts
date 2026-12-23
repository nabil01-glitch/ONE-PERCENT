import { z } from "zod";
import { movementPatterns } from "./coaching";
export const adaptationInput = z.object({
  assignmentId: z.string().guid(),
  time: z.union([z.literal(15), z.literal(30), z.literal(45)]),
  equipment: z.enum(["Bodyweight", "Hotel Dumbbells", "Full Gym"]),
  energy: z.enum(["Low", "Medium", "High"]),
  note: z.string().max(120),
  preview: z.boolean().default(false),
});
export type Preferences = z.infer<typeof adaptationInput>;
export type OriginalItem = {
  id: string;
  name: string;
  pattern: (typeof movementPatterns)[number];
  sets: number;
  reps: string;
  rest_seconds: number;
};
export const sessionSchema = z.object({
  exercises: z
    .array(
      z.object({
        id: z.string(),
        name: z.string().min(1).max(160),
        pattern: z.enum(movementPatterns),
        sets: z.number().int().min(1).max(12),
        reps: z.number().int().min(1).max(30),
        rest_seconds: z.number().int().min(0).max(120),
        cue: z.string().min(1).max(240),
      }),
    )
    .min(1)
    .max(40),
  coachNote: z.string().min(1).max(500),
  needsCoachReview: z.boolean(),
  estimatedSeconds: z.number().int().min(1),
});
export type AdaptedSession = z.infer<typeof sessionSchema>;
const body: Record<OriginalItem["pattern"], string[]> = {
  Squat: ["Bodyweight Squat", "Split Squat"],
  Hinge: ["Glute Bridge", "Single-Leg Glute Bridge"],
  Push: ["Wall Push-up", "Incline Push-up", "Push-up"],
  Pull: ["Self-resisted Row", "Towel Row"],
  Carry: ["Standing March"],
  Core: ["Dead Bug", "Bird Dog"],
  Mobility: ["Gentle Mobility Flow"],
};
const dumbbell: Record<OriginalItem["pattern"], string[]> = {
  Squat: ["Goblet Squat", "DB Split Squat"],
  Hinge: ["DB RDL", "Single-Leg DB RDL"],
  Push: ["DB Floor Press"],
  Pull: ["1-Arm DB Row"],
  Carry: ["DB Suitcase Hold"],
  Core: ["Dead Bug"],
  Mobility: ["Gentle Mobility Flow"],
};
export function sharpPain(note: string) {
  return /\b(sharp|shooting|stabbing)\b.{0,30}\bpain\b|\bpain\b.{0,30}\b(sharp|shooting|stabbing)\b/i.test(
    note,
  );
}
export function choices(item: OriginalItem, p: Preferences) {
  if (sharpPain(p.note)) return ["Gentle Mobility Flow"];
  return [
    ...body[item.pattern],
    ...(p.equipment !== "Bodyweight" ? dumbbell[item.pattern] : []),
    ...(p.equipment === "Full Gym" ? [item.name] : []),
  ];
}
export function repCount(reps: string) {
  return Math.min(30, Math.max(1, Math.max(...(reps.match(/\d+/g) ?? ["10"]).map(Number))));
}
export function validateSession(
  raw: unknown,
  original: OriginalItem[],
  p: Preferences,
): AdaptedSession {
  const session = sessionSchema.parse(raw);
  if (session.exercises.length !== original.length)
    throw new Error("The adaptation must preserve every original movement slot.");
  const pain = sharpPain(p.note),
    low = p.energy === "Low" || /jet\s*lag/i.test(p.note);
  const seen = new Set<string>();
  let seconds = 180;
  for (const ex of session.exercises) {
    const old = original.find((i) => i.id === ex.id);
    if (
      !old ||
      seen.has(ex.id) ||
      !choices(old, p).includes(ex.name) ||
      ex.pattern !== (pain ? "Mobility" : old.pattern)
    )
      throw new Error("The adaptation used an unsupported movement or equipment.");
    seen.add(ex.id);
    if (
      ex.sets > old.sets ||
      ex.sets * ex.reps > Math.floor(old.sets * repCount(old.reps) * (low ? 0.75 : 1))
    )
      throw new Error("The adaptation exceeds the safe volume target.");
    // Conservative controlled tempo, rests after every set and one-minute transitions.
    seconds += ex.sets * (ex.reps * 6 + ex.rest_seconds) + 60;
  }
  if (seconds > p.time * 60)
    throw new Error("The adapted sets, tempo and rests do not fit your time cap.");
  if (pain && !session.needsCoachReview) throw new Error("Sharp pain requires Coach review.");
  return { ...session, estimatedSeconds: seconds };
}
export const briefSchema = z.object({
  consistency: z.string().min(1).max(600),
  travel: z.string().min(1).max(600),
  wins: z.string().min(1).max(600),
  focus: z.string().min(1).max(600),
});
export type AIBrief = z.infer<typeof briefSchema>;
