import { z } from "zod";
import { movementPatterns } from "./coaching";
import { choices, repCount, sharpPain, type OriginalItem } from "./ai-coaching";

export const coachingGuidance = "Quality over quantity. Keep meaningful training load in fewer sessions when feasible, never by rushing technique or removing safe rest. Use the client's days and minutes, any useful available equipment or bodyweight. Strength, cardio and hybrid sessions can fit travel and busy weeks. Strength: three sets, 8–12 reps matched to level. Preserve the client's gain weight, lose weight or be fit goal. Explain any unavoidable volume reduction. Sharp pain: no loaded training, pain-free mobility and Coach review; no diagnosis.";
export const goals = ["Gain weight", "Lose weight", "Be fit"] as const;
export const levels = ["Beginner", "Intermediate", "Advanced"] as const;
export const equipmentOptions = ["Bodyweight", "Dumbbells", "Resistance bands", "Full Gym"] as const;
export const weekRequestSchema = z.object({
  weekStart: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  goal: z.enum(goals), level: z.enum(levels), equipment: z.enum(equipmentOptions),
  equipmentNote: z.string().trim().max(200), situation: z.string().trim().min(1).max(600),
  availability: z.array(z.object({ date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/), minutes: z.number().int().min(10).max(120) })).min(1).max(7),
}).superRefine((p, ctx) => {
  const start = Date.parse(`${p.weekStart}T00:00:00Z`);
  if (!Number.isFinite(start) || new Date(start).toISOString().slice(0,10)!==p.weekStart) ctx.addIssue({ code: "custom", message: "Choose a valid week start." });
  const seen = new Set<string>();
  for (const a of p.availability) {
    const date = Date.parse(`${a.date}T00:00:00Z`);
    if (!Number.isFinite(date) || date < start || date > start + 6*86400000 || new Date(date).toISOString().slice(0,10)!==a.date || seen.has(a.date)) ctx.addIssue({ code: "custom", message: "Use unique available dates within this seven-day week." });
    seen.add(a.date);
  }
});
export type WeekRequest = z.infer<typeof weekRequestSchema>;
export const weekPlanSchema = z.object({
  goal: z.enum(goals), coachNote: z.string().min(1).max(600), tradeoffs: z.string().min(1).max(600),
  sessions: z.array(z.object({ date: z.string(), name: z.string().min(1).max(120),
    kind: z.enum(["Strength", "Cardio", "Hybrid", "Mobility"]), cardioMinutes: z.number().int().min(0).max(120), cardioCue: z.string().max(240),
    exercises: z.array(z.object({ name: z.string().min(1).max(160), pattern: z.enum(movementPatterns), sets: z.literal(3), reps: z.number().int().min(8).max(12), rest_seconds: z.number().int().min(30).max(120), cue: z.string().min(1).max(240) })).max(12),
    estimatedSeconds: z.number().int().min(1),
  })).min(1).max(7),
});
export type WeekPlan = z.infer<typeof weekPlanSchema>;
export type WeekChoice = { name: string; pattern: OriginalItem["pattern"] };
export function weeklyChoices(original: OriginalItem[], request: WeekRequest, library: WeekChoice[]): WeekChoice[] {
  const out: WeekChoice[] = [];
  for (const item of original) for (const name of choices(item, { assignmentId: "", time: 45, energy: "Medium", equipment: request.equipment === "Full Gym" ? "Full Gym" : request.equipment === "Dumbbells" ? "Hotel Dumbbells" : "Bodyweight", note: request.situation, preview: false })) out.push({name, pattern: sharpPain(request.situation) ? "Mobility" : item.pattern});
  if (!sharpPain(request.situation)) for (const ex of library) if (request.equipment === "Full Gym" || (request.equipment === "Resistance bands" && /\bband(ed)?\b/i.test(ex.name))) out.push(ex);
  return out.filter((e, i) => out.findIndex(x => x.name === e.name && x.pattern === e.pattern) === i);
}
export function validateWeekPlan(raw: unknown, request: WeekRequest, original: OriginalItem[], allowed: WeekChoice[]): WeekPlan {
  const plan = weekPlanSchema.parse(raw);
  if (plan.goal !== request.goal) throw new Error("The client's goal must stay unchanged.");
  const seen = new Set<string>(); let volume = 0; const patterns = new Set<string>();
  const sessions = plan.sessions.map(s => {
    const day = request.availability.find(a => a.date === s.date);
    if (!day || seen.has(s.date)) throw new Error("Use only the client's available days, once per day.");
    seen.add(s.date);
    if ((s.kind === "Cardio" && (s.exercises.length || !s.cardioMinutes)) || (s.kind === "Strength" && (!s.exercises.length || s.cardioMinutes)) || (s.kind === "Hybrid" && (!s.exercises.length || !s.cardioMinutes)) || (s.kind === "Mobility" && (!s.exercises.length || s.cardioMinutes))) throw new Error("The session type must match its training blocks.");
    let seconds = 180 + s.cardioMinutes*60;
    for (const e of s.exercises) {
      if (!allowed.some(a => a.name===e.name && a.pattern===e.pattern)) throw new Error("Use only verified equipment-compatible movements.");
      patterns.add(e.pattern); volume += e.sets*e.reps;
      seconds += 60 + e.sets*(e.reps*6+e.rest_seconds);
    }
    if (seconds > day.minutes*60) throw new Error("The session does not fit the available minutes with safe rest.");
    return {...s, estimatedSeconds: seconds};
  });
  if (volume > original.reduce((n,e)=>n+e.sets*repCount(e.reps),0)) throw new Error("Do not increase the original weekly repetition load.");
  if (request.goal === "Gain weight" && !patterns.size) throw new Error("Keep strength training for the gain-weight goal.");
  if (sharpPain(request.situation) && sessions.some(s=>s.kind!=="Mobility" || s.exercises.some(e=>e.pattern!=="Mobility"))) throw new Error("Sharp pain requires mobility-only Coach review.");
  return {...plan,sessions};
}
