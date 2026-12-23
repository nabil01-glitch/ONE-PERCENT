import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { sessionSchema } from "@/lib/ai-coaching";
import { exerciseSchema, planSchema, setLogSchema } from "@/lib/coaching";

export const getWorkspace = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const db = context.supabase;
    const [profile, role, links] = await Promise.all([
      db.from("profiles").select("*").eq("id", context.userId).single(),
      db.from("user_roles").select("role").eq("user_id", context.userId).maybeSingle(),
      db.from("client_coaches").select("*"),
    ]);
    if (profile.error) throw new Error(profile.error.message);
    if (role.error) throw new Error(role.error.message);
    if (links.error) throw new Error(links.error.message);
    return {
      profile: profile.data,
      role: role.data?.role ?? null,
      links: links.data,
      userId: context.userId,
    };
  });
export const setupAccount = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(
    z.object({
      role: z.enum(["coach", "client"]),
      fullName: z.string().trim().min(1).max(120),
      inviteCode: z.string().max(100).optional(),
    }),
  )
  .handler(async ({ data, context }) => {
    const result = await context.supabase.rpc("complete_account_setup", {
      p_role: data.role,
      p_full_name: data.fullName,
      p_invite_code: data.inviteCode ?? "",
    });
    if (result.error) throw new Error(result.error.message);
    return result.data;
  });
export const getCoachingData = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ clientId: z.string().guid().optional() }))
  .handler(async ({ data, context }) => {
    const db = context.supabase;
    const role = await db.from("user_roles").select("role").eq("user_id", context.userId).single();
    if (role.error) throw new Error("Complete account setup first.");
    const isCoach = role.data.role === "coach";
    const clientId = isCoach ? data.clientId : context.userId;
    if (isCoach && clientId) {
      const link = await db
        .from("client_coaches")
        .select("id")
        .eq("coach_id", context.userId)
        .eq("client_id", clientId)
        .maybeSingle();
      if (!link.data) throw new Error("This client is not linked to your workspace.");
    }
    const filter = <T extends { eq: (column: string, value: string) => T }>(q: T): T =>
      clientId ? q.eq("client_id", clientId) : q;
    const first = await Promise.all([
      db.from("profiles").select("*").order("full_name").order("id").limit(500),
      db.from("exercises").select("*").order("name").order("id").limit(500),
      db
        .from("workouts")
        .select("*")
        .order("created_at", { ascending: false })
        .order("id")
        .limit(250),
      db.from("workout_exercises").select("*").order("position").order("id").limit(1000),
      filter(
        db
          .from("workout_assignments")
          .select("*")
          .order("assigned_date", { ascending: false })
          .limit(500),
      ),
    ]);
    const second = await Promise.all([
      filter(
        db
          .from("set_logs")
          .select("*")
          .order("completed_at", { ascending: false })
          .order("id")
          .limit(1000),
      ),
      filter(
        db
          .from("workout_logs")
          .select("*")
          .order("completed_at", { ascending: false })
          .order("id")
          .limit(250),
      ),
      filter(
        db
          .from("recovery_logs")
          .select("*")
          .order("completed_at", { ascending: false })
          .order("id")
          .limit(250),
      ),
      db
        .from("client_invites")
        .select("*")
        .order("created_at", { ascending: false })
        .order("id")
        .limit(100),
      db.from("coach_client_stats").select("*"),
      db
        .from("client_activity_days")
        .select("*")
        .order("activity_date", { ascending: false })
        .limit(1000),
    ]);
    const results = [...first, ...second] as const;
    for (const result of results) if (result.error) throw new Error(result.error.message);
    return {
      profiles: results[0].data ?? [],
      exercises: results[1].data ?? [],
      workouts: results[2].data ?? [],
      items: results[3].data ?? [],
      assignments: results[4].data ?? [],
      sets: results[5].data ?? [],
      workoutLogs: results[6].data ?? [],
      recoveryLogs: results[7].data ?? [],
      invites: results[8].data ?? [],
      stats: results[9].data ?? [],
      activityDays: results[10].data ?? [],
    };
  });
export const saveExercise = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(exerciseSchema)
  .handler(async ({ data, context }) => {
    const { id, ...values } = data;
    const result = id
      ? await context.supabase
          .from("exercises")
          .update({ ...values, updated_at: new Date().toISOString() })
          .eq("id", id)
          .eq("coach_id", context.userId)
          .select()
          .single()
      : await context.supabase
          .from("exercises")
          .insert({ ...values, coach_id: context.userId })
          .select()
          .single();
    if (result.error) throw new Error(result.error.message);
    return result.data;
  });
export const savePlan = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(planSchema)
  .handler(async ({ data, context }) => {
    const result = await context.supabase.rpc("create_workout_plan", {
      p_name: data.name,
      p_description: data.description,
      p_estimated_minutes: data.estimated_minutes,
      p_client_id: data.client_id,
      p_assigned_date: data.assigned_date,
      p_items: data.items,
    });
    if (result.error) throw new Error(result.error.message);
    return result.data;
  });
export const assignWorkout = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(
    z.object({
      workoutId: z.string().guid(),
      clientId: z.string().guid(),
      date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    }),
  )
  .handler(async ({ data, context }) => {
    const result = await context.supabase
      .from("workout_assignments")
      .insert({
        workout_id: data.workoutId,
        coach_id: context.userId,
        client_id: data.clientId,
        assigned_date: data.date,
      })
      .select()
      .single();
    if (result.error) throw new Error(result.error.message);
    return result.data;
  });
export const createInvite = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ email: z.union([z.string().email(), z.literal("")]) }))
  .handler(async ({ data, context }) => {
    const result = await context.supabase
      .from("client_invites")
      .insert({ coach_id: context.userId, email: data.email || null })
      .select()
      .single();
    if (result.error) throw new Error(result.error.message);
    return result.data;
  });
export const saveSetLog = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(setLogSchema)
  .handler(async ({ data, context }) => {
    const assignment = await context.supabase
      .from("workout_assignments")
      .select("*")
      .eq("id", data.assignment_id)
      .eq("client_id", context.userId)
      .single();
    if (assignment.error) throw new Error("You can only log your own assigned workout.");
    const item = await context.supabase
      .from("workout_exercises")
      .select("*")
      .eq("id", data.workout_exercise_id)
      .eq("workout_id", assignment.data.workout_id)
      .single();
    const adapted = sessionSchema.safeParse(assignment.data.adapted_session);
    const maxSets = adapted.success
      ? (adapted.data.exercises.find((e) => e.id === data.workout_exercise_id)?.sets ??
        item.data?.sets ??
        0)
      : (item.data?.sets ?? 0);
    if (item.error || data.set_number > maxSets)
      throw new Error("This set is not part of your workout.");
    if (data.remove) {
      const result = await context.supabase
        .from("set_logs")
        .delete()
        .eq("assignment_id", data.assignment_id)
        .eq("workout_exercise_id", data.workout_exercise_id)
        .eq("set_number", data.set_number)
        .eq("client_id", context.userId);
      if (result.error) throw new Error(result.error.message);
      return null;
    }
    const result = await context.supabase
      .from("set_logs")
      .upsert(
        {
          assignment_id: data.assignment_id,
          workout_exercise_id: data.workout_exercise_id,
          set_number: data.set_number,
          reps: data.reps,
          weight: data.weight,
          client_id: context.userId,
          coach_id: assignment.data.coach_id,
          completed_at: new Date().toISOString(),
        },
        { onConflict: "assignment_id,workout_exercise_id,set_number" },
      )
      .select()
      .single();
    if (result.error) throw new Error(result.error.message);
    return result.data;
  });
export const completeWorkout = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(
    z.object({
      assignmentId: z.string().guid(),
      durationSeconds: z.number().int().min(0).max(86400),
      notes: z.string().max(1000).optional(),
    }),
  )
  .handler(async ({ data, context }) => {
    const a = await context.supabase
      .from("workout_assignments")
      .select("*")
      .eq("id", data.assignmentId)
      .eq("client_id", context.userId)
      .single();
    if (a.error) throw new Error("You can only complete your own workout.");
    const sets = await context.supabase
      .from("set_logs")
      .select("id", { count: "exact", head: true })
      .eq("assignment_id", data.assignmentId)
      .eq("client_id", context.userId);
    if (!sets.count) throw new Error("Log at least one set before finishing.");
    const result = await context.supabase
      .from("workout_logs")
      .upsert(
        {
          assignment_id: data.assignmentId,
          client_id: context.userId,
          coach_id: a.data.coach_id,
          duration_seconds: data.durationSeconds,
          is_adapted_by_ai: a.data.is_adapted_by_ai,
          adaptation_notes: data.notes ?? a.data.adaptation_notes,
        },
        { onConflict: "assignment_id" },
      )
      .select()
      .single();
    if (result.error) throw new Error(result.error.message);
    return result.data;
  });
export const completeRecovery = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ sessionName: z.string().min(1).max(120) }))
  .handler(async ({ data, context }) => {
    const link = await context.supabase
      .from("client_coaches")
      .select("coach_id")
      .eq("client_id", context.userId)
      .single();
    if (link.error) throw new Error("Join your coach’s workspace before logging recovery.");
    const result = await context.supabase
      .from("recovery_logs")
      .insert({
        client_id: context.userId,
        coach_id: link.data.coach_id,
        session_name: data.sessionName,
        duration_seconds: 900,
      })
      .select()
      .single();
    if (result.error) throw new Error(result.error.message);
    return result.data;
  });
export const saveAdaptation = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ assignmentId: z.string().guid(), notes: z.string().max(1000) }))
  .handler(async ({ data, context }) => {
    const result = await context.supabase.rpc("save_client_adaptation", {
      p_assignment_id: data.assignmentId,
      p_notes: data.notes,
    });
    if (result.error) throw new Error(result.error.message);
    return result.data;
  });
