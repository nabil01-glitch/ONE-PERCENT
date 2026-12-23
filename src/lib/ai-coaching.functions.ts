import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import {
  adaptationInput,
  briefSchema,
  choices,
  repCount,
  sharpPain,
  validateSession,
  type OriginalItem,
} from "./ai-coaching";
export const adaptWorkoutAI = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(adaptationInput)
  .handler(async ({ data, context }) => {
    const db = context.supabase;
    const { data: a, error } = await db
      .from("workout_assignments")
      .select("*")
      .eq("id", data.assignmentId)
      .single();
    if (error || !a) throw new Error("Assigned workout not found.");
    if (data.preview) {
      const role = await db
        .from("user_roles")
        .select("role")
        .eq("user_id", context.userId)
        .single();
      if (role.data?.role !== "coach" || a.coach_id !== context.userId)
        throw new Error("Preview is only available to this client’s coach.");
    } else if (a.client_id !== context.userId)
      throw new Error("You can only adapt your own workout.");
    const [items, library, logged, finished] = await Promise.all([
      db.from("workout_exercises").select("*").eq("workout_id", a.workout_id).order("position"),
      db.from("exercises").select("*"),
      db.from("set_logs").select("id", { count: "exact", head: true }).eq("assignment_id", a.id),
      db.from("workout_logs").select("id").eq("assignment_id", a.id).maybeSingle(),
    ]);
    if (items.error || library.error || logged.error || finished.error)
      throw new Error("Could not load the original workout.");
    if (logged.count || finished.data)
      throw new Error("Adapt before logging sets; a started workout stays unchanged.");
    const original: OriginalItem[] = items.data.map((i) => {
      const e = library.data.find((e) => e.id === i.exercise_id);
      if (!e) throw new Error("Original exercise not found.");
      return {
        id: i.id,
        name: e.name,
        pattern: e.movement_pattern,
        sets: i.sets,
        reps: i.reps,
        rest_seconds: i.rest_seconds,
      };
    });
    if (!original.length) throw new Error("Assign exercises before adapting this workout.");
    const { supabaseAdmin: admin } = await import("@/integrations/supabase/client.server");
    if (!data.preview) {
      const lock = await admin
        .from("workout_assignments")
        .update({ ai_generation_pending: true })
        .eq("id", a.id)
        .eq("client_id", context.userId)
        .eq("ai_generation_pending", false)
        .select("id")
        .maybeSingle();
      if (lock.error || !lock.data)
        throw new Error("An adaptation is already being prepared. Do not start another request.");
    }
    try {
      const { geminiJSON } = await import("./ai-coaching.server");
      const raw = await geminiJSON(
        `You are ONE PERCENT's elite hybrid coach: calm, encouraging, concise. Adapt the ORIGINAL assigned workout, not a previous adaptation. Preserve every original ID and movement pattern, choose only its allowedNames; never invent random movements. Quiet low-impact hotel/bodyweight exercise. Low energy or jet lag: about 25% less total reps, controlled tempo. Sharp pain: ALL slots become Gentle Mobility Flow with pattern Mobility, pain-free range only, stop if painful, flag Coach review; no diagnosis. Fit all sets/reps/rest inside the cap using 180s warmup + 60s transition per exercise + sets*(reps*6+rest_seconds). Sets cannot exceed original. Return JSON {exercises:[{id,name,pattern,sets,reps:number,rest_seconds,cue:one line}],coachNote:one sentence explaining the swaps,needsCoachReview:boolean,estimatedSeconds:number}.`,
        {
          preferences: data,
          original: original.map((i) => ({
            ...i,
            originalRepCount: repCount(i.reps),
            allowedNames: choices(i, data),
          })),
          sharpPain: sharpPain(data.note),
        },
      );
      const session = validateSession(raw, original, data);
      if (!data.preview) {
        const saved = await admin
          .from("workout_assignments")
          .update({
            adapted_session: session,
            adapted_at: new Date().toISOString(),
            needs_coach_review: session.needsCoachReview,
            is_adapted_by_ai: true,
            adaptation_notes: session.coachNote,
            adaptation_count: a.adaptation_count + 1,
            ai_generation_pending: false,
          })
          .eq("id", a.id)
          .eq("client_id", context.userId);
        if (saved.error)
          throw new Error(
            "Your adaptation was generated but could not be saved. Please contact your coach.",
          );
      }
      return session;
    } catch (e) {
      // Never replay inference automatically. Clear the local lock only after the call settles.
      if (!data.preview)
        await admin
          .from("workout_assignments")
          .update({ ai_generation_pending: false })
          .eq("id", a.id)
          .eq("client_id", context.userId);
      throw e;
    }
  });
export const generateCoachBrief = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ clientId: z.string().guid().optional() }))
  .handler(async ({ data, context }) => {
    const db = context.supabase;
    const role = await db.from("user_roles").select("role").eq("user_id", context.userId).single();
    if (role.data?.role !== "coach") throw new Error("Coach access required.");
    const links = await db
      .from("client_coaches")
      .select("client_id")
      .eq("coach_id", context.userId);
    if (links.error) throw new Error("Could not load linked clients.");
    if (data.clientId && !links.data.some((l) => l.client_id === data.clientId))
      throw new Error("This client is not linked to you.");
    const since = new Date();
    since.setUTCDate(since.getUTCDate() - 6);
    since.setUTCHours(0, 0, 0, 0);
    const [workouts, recovery, adaptations, profiles] = await Promise.all([
      db
        .from("workout_logs")
        .select("client_id,completed_at,duration_seconds,is_adapted_by_ai,adaptation_notes")
        .eq("coach_id", context.userId)
        .gte("completed_at", since.toISOString())
        .order("completed_at")
        .order("id")
        .limit(500),
      db
        .from("recovery_logs")
        .select("client_id,session_name,completed_at,duration_seconds")
        .eq("coach_id", context.userId)
        .gte("completed_at", since.toISOString())
        .order("completed_at")
        .order("id")
        .limit(500),
      db
        .from("workout_assignments")
        .select(
          "client_id,assigned_date,is_adapted_by_ai,adaptation_notes,adapted_at,needs_coach_review,adaptation_count",
        )
        .eq("coach_id", context.userId)
        .gte("assigned_date", since.toISOString().slice(0, 10))
        .order("assigned_date")
        .order("id")
        .limit(500),
      db
        .from("profiles")
        .select("id,full_name")
        .in("id", data.clientId ? [data.clientId] : links.data.map((l) => l.client_id))
        .limit(500),
    ]);
    if (workouts.error || recovery.error || adaptations.error || profiles.error)
      throw new Error("Could not load the last seven days.");
    if (
      workouts.data.length === 500 ||
      recovery.data.length === 500 ||
      adaptations.data.length === 500
    )
      throw new Error("Choose one client for a complete weekly brief.");
    const filter = <T extends { client_id: string }>(rows: T[]) =>
      rows.filter((r) => !data.clientId || r.client_id === data.clientId);
    const { geminiJSON } = await import("./ai-coaching.server");
    return briefSchema.parse(
      await geminiJSON(
        "You are ONE PERCENT's calm concise Coach Co-Pilot. Summarize ONLY the provided last-seven-day data. Never invent wins, travel, diagnoses or activity. Highlight adapted workouts, pain-review flags and clients needing check-in; explicitly state missing data. Return exactly four concise bullet values in JSON {consistency:string,travel:string,wins:string,focus:string}; these represent Consistency, Travel/Adaptation Notes, Wins, Suggested 1-on-1 Focus. Include client names in a roster summary.",
        {
          from: since.toISOString(),
          to: new Date().toISOString(),
          clients: profiles.data,
          workouts: filter(workouts.data),
          recovery: filter(recovery.data),
          assignments: filter(adaptations.data),
        },
      ),
    );
  });
