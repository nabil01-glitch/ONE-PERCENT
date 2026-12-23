import { useEffect, useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { queryOptions, useMutation, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { z } from "zod";
import { ArrowLeft, Home, LogOut, RotateCcw, UserRound } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Brand } from "@/components/forma/primitives";
import { CoachDashboard } from "@/components/forma/coach-dashboard";
import { ClientToday, VideoDemoDialog } from "@/components/forma/client-today";
import { Recover } from "@/components/forma/recover";
import { Profile } from "@/components/forma/profile";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  getWorkspace,
  getCoachingData,
  setupAccount,
  saveSetLog,
  completeWorkout,
  completeRecovery,
} from "@/lib/coaching.functions";
import { adaptWorkoutAI } from "@/lib/ai-coaching.functions";
import { sessionSchema, type AdaptedSession } from "@/lib/ai-coaching";
import { adherence, calculateStreak, localDate, youtubeId } from "@/lib/coaching";
import {
  exercises as imageExercises,
  heroWorkoutImage,
  type Adaptation,
  type Exercise,
  type RecoverySession,
} from "@/lib/forma-data";
import { cn } from "@/lib/utils";
const workspaceOptions = () =>
  queryOptions({ queryKey: ["workspace"], queryFn: () => getWorkspace(), staleTime: 30_000 });
const dataOptions = (clientId?: string) =>
  queryOptions({
    queryKey: ["coaching", clientId ?? "all"],
    queryFn: () => getCoachingData({ data: clientId ? { clientId } : {} }),
    staleTime: 15_000,
  });
export const Route = createFileRoute("/_authenticated/dashboard")({
  validateSearch: z.object({
    tab: z.string().optional(),
    client: z.string().optional(),
    invite: z.string().optional(),
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(workspaceOptions()),
  head: () => ({
    meta: [
      { title: "Your workspace — ONE PERCENT" },
      {
        name: "description",
        content: "Personal training, recovery, and your private coaching workspace.",
      },
      { property: "og:title", content: "Your workspace — ONE PERCENT" },
      {
        property: "og:description",
        content: "Personal training, recovery, and your private coaching workspace.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  pendingComponent: () => (
    <div className="grid min-h-screen place-items-center bg-background text-sm text-muted-foreground">
      Loading your workspace…
    </div>
  ),
  errorComponent: ({ error, reset }) => (
    <div className="mx-auto max-w-md p-8">
      <h1 className="text-xl font-semibold">Your workspace could not load.</h1>
      <p className="mt-4 text-sm text-muted-foreground">
        {error instanceof Error ? error.message : "Please try again."}
      </p>
      <Button
        className="mt-5"
        onClick={() => {
          window.location.reload();
          reset();
        }}
      >
        Try again
      </Button>
    </div>
  ),
  notFoundComponent: () => <p className="p-8">Workspace not found.</p>,
  component: Dashboard,
});
function Dashboard() {
  const { data: workspace } = useSuspenseQuery(workspaceOptions());
  const { invite } = Route.useSearch();
  return !workspace.role ? (
    <AccountSetup name={workspace.profile.full_name} invite={invite} />
  ) : (
    <Workspace workspace={workspace} />
  );
}
function AccountSetup({ name, invite }: { name: string; invite: string | undefined }) {
  const [fullName, setFullName] = useState(name);
  const [role, setRole] = useState<"coach" | "client">("client");
  const [code, setCode] = useState(invite ?? "");
  const save = useServerFn(setupAccount);
  const qc = useQueryClient();
  const m = useMutation({
    mutationFn: save,
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["workspace"] });
      void qc.invalidateQueries({ queryKey: ["coaching"] });
    },
  });
  return (
    <div className="mx-auto max-w-md px-4 py-10">
      <Brand />
      <section className="card-sheen mt-12 rounded-2xl border border-border p-6">
        <p className="text-[10px] uppercase tracking-widest text-primary">Make it yours</p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight">Your ONE PERCENT.</h1>
        <p className="mt-3 text-xs leading-6 text-muted-foreground">
          Choose your account role once. Coaches manage their own workspace; clients join through an
          invitation.
        </p>
        <form
          className="mt-6 space-y-5"
          onSubmit={(e) => {
            e.preventDefault();
            m.mutate({ data: { role, fullName, inviteCode: code } });
          }}
        >
          <div>
            <label htmlFor="profile-name" className="mb-2 block text-xs">
              Full name
            </label>
            <Input
              id="profile-name"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            {(["coach", "client"] as const).map((r) => (
              <button
                type="button"
                key={r}
                aria-pressed={role === r}
                onClick={() => setRole(r)}
                className={cn(
                  "h-14 rounded-xl border text-sm font-semibold",
                  role === r
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-background text-muted-foreground",
                )}
              >
                {r === "coach" ? "Coach" : "Client"}
              </button>
            ))}
          </div>
          {role === "client" && (
            <div>
              <label htmlFor="invite-code" className="mb-2 block text-xs">
                Coach invitation code (optional)
              </label>
              <Input
                id="invite-code"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="Paste the code from your invitation"
              />
              <p className="mt-2 text-[10px] text-muted-foreground">
                You can join a coach later if you don’t have a code yet.
              </p>
            </div>
          )}
          {m.error && (
            <p role="alert" className="text-xs text-destructive">
              {m.error.message}
            </p>
          )}
          <Button disabled={m.isPending} type="submit" className="h-12 w-full rounded-xl">
            Open my workspace
          </Button>
        </form>
      </section>
    </div>
  );
}
function Workspace({ workspace }: { workspace: Awaited<ReturnType<typeof getWorkspace>> }) {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const qc = useQueryClient();
  const isCoach = workspace.role === "coach";
  const clientId = isCoach ? search.client : workspace.userId;
  const { data } = useSuspenseQuery(dataOptions(isCoach ? search.client : undefined));
  const [selectedVideo, setSelectedVideo] = useState<Exercise | null>(null);
  const [adaptation, setAdaptation] = useState<Adaptation>({
    time: 45,
    equipment: "Full Gym",
    energy: "Medium",
    note: "",
  });
  const [date, setDate] = useState(localDate);
  const [assignmentId, setAssignmentId] = useState("");
  const activeTab =
    search.tab === "recover" ? "recover" : search.tab === "profile" ? "profile" : "today";
  const preview = isCoach && Boolean(clientId);
  const coachView = isCoach && !preview;
  const link = workspace.links.find((l) => l.client_id === (clientId ?? workspace.userId));
  const profile = data.profiles.find((p) => p.id === clientId) ?? workspace.profile;
  const assignments = data.assignments.filter(
    (a) => a.client_id === clientId && a.assigned_date === date,
  );
  const assignment = assignments.find((a) => a.id === assignmentId) ?? assignments[0];
  const workout = data.workouts.find((w) => w.id === assignment?.workout_id);
  const items = data.items.filter((i) => i.workout_id === workout?.id);
  const [previewSession, setPreviewSession] = useState<{
    id: string;
    session: AdaptedSession;
  } | null>(null);
  const persisted = sessionSchema.safeParse(assignment?.adapted_session);
  const adapted =
    previewSession?.id === assignment?.id
      ? previewSession?.session
      : persisted.success
        ? persisted.data
        : null;
  const exercises: Exercise[] = items.map((i) => {
    const ex = data.exercises.find((e) => e.id === i.exercise_id);
    const adaptedItem = adapted?.exercises.find((e) => e.id === i.id);
    return {
      id: i.id,
      name: adaptedItem?.name ?? ex?.name ?? "Exercise",
      focus: adaptedItem?.cue ?? ex?.coaching_cue ?? ex?.muscle_group ?? "",
      sets: adaptedItem?.sets ?? i.sets,
      reps: adaptedItem ? `${adaptedItem.reps} reps` : i.reps,
      rest: `${adaptedItem?.rest_seconds ?? i.rest_seconds}s rest`,
      youtubeId:
        adaptedItem && adaptedItem.name !== ex?.name
          ? ""
          : (youtubeId(ex?.youtube_url ?? "") ?? ""),
      image:
        imageExercises.find((e) => e.name === ex?.name)?.image ??
        (youtubeId(ex?.youtube_url ?? "")
          ? `https://i.ytimg.com/vi/${youtubeId(ex?.youtube_url ?? "")}/hqdefault.jpg`
          : heroWorkoutImage),
    };
  });
  const sets = data.sets.filter((s) => s.assignment_id === assignment?.id);
  const completedSets: Record<string, number[]> = {};
  const setValues: Record<string, { reps: number; weight: number }> = {};
  for (const s of sets) {
    completedSets[s.workout_exercise_id] = [
      ...(completedSets[s.workout_exercise_id] ?? []),
      s.set_number,
    ];
    setValues[`${s.workout_exercise_id}-${s.set_number}`] = {
      reps: s.reps,
      weight: Number(s.weight),
    };
  }
  const logs = [
    ...data.workoutLogs
      .filter((l) => l.client_id === clientId)
      .map((l) => ({
        id: l.id,
        title:
          data.workouts.find(
            (w) => w.id === data.assignments.find((a) => a.id === l.assignment_id)?.workout_id,
          )?.name ?? "Workout",
        detail: `${Math.round(l.duration_seconds / 60)} min · Workout complete`,
        date: new Date(l.completed_at).toLocaleDateString(),
        type: "workout" as const,
        timestamp: l.completed_at,
      })),
    ...data.recoveryLogs
      .filter((l) => l.client_id === clientId)
      .map((l) => ({
        id: l.id,
        title: l.session_name,
        detail: "15 min · Recovery spin",
        date: new Date(l.completed_at).toLocaleDateString(),
        type: "recovery" as const,
        timestamp: l.completed_at,
      })),
  ].sort((a, b) => b.timestamp.localeCompare(a.timestamp));
  const stats = data.stats.find((s) => s.client_id === clientId);
  const weeklyCompleted = Number(stats?.weekly_completions ?? 0);
  const weeklyAssigned = Number(stats?.weekly_assignments ?? 0);
  const activityDates = data.activityDays
    .filter((d) => d.client_id === clientId)
    .map((d) => d.activity_date ?? "");
  const streak = calculateStreak(activityDates, localDate());
  const refresh = () => {
    void qc.invalidateQueries({ queryKey: ["coaching"] });
  };
  const saveSet = useServerFn(saveSetLog);
  const setMutation = useMutation({
    mutationFn: saveSet,
    onSuccess: refresh,
    onError: (e) => toast.error(e.message),
  });
  const finish = useServerFn(completeWorkout);
  const finishMutation = useMutation({
    mutationFn: finish,
    onSuccess: () => {
      refresh();
      toast.success("Workout saved to your history");
    },
    onError: (e) => toast.error(e.message),
  });
  const recover = useServerFn(completeRecovery);
  const recoveryMutation = useMutation({
    mutationFn: recover,
    onSuccess: () => {
      refresh();
      toast.success("Recovery logged");
    },
    onError: (e) => toast.error(e.message),
  });
  const adapt = useServerFn(adaptWorkoutAI);
  const adaptMutation = useMutation({
    mutationFn: adapt,
    retry: false,
    onSuccess: (session, variables) => {
      if (variables.data.preview) setPreviewSession({ id: variables.data.assignmentId, session });
      refresh();
      toast.success(
        preview ? "Preview adaptation ready · No client data changed" : "AI adaptation saved",
      );
    },
    onError: (e) => toast.error(e.message),
  });
  const setup = useServerFn(setupAccount);
  const joinMutation = useMutation({
    mutationFn: setup,
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["workspace"] });
      refresh();
      toast.success("You joined your coach’s workspace");
    },
    onError: (e) => toast.error(e.message),
  });
  const [joinCode, setJoinCode] = useState(search.invite ?? "");
  useEffect(() => {
    const filter = isCoach ? `coach_id=eq.${workspace.userId}` : `client_id=eq.${workspace.userId}`;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const invalidate = () => {
      if (timer) clearTimeout(timer);
      timer = setTimeout(() => {
        void qc.invalidateQueries({ queryKey: ["coaching"] });
      }, 200);
    };
    const channel = supabase.channel(
      `coaching-${workspace.userId}-${Math.random().toString(36).slice(2)}`,
    );
    for (const table of ["set_logs", "workout_logs", "recovery_logs"])
      for (const event of ["INSERT", "UPDATE"] as const)
        channel.on("postgres_changes", { event, schema: "public", table, filter }, invalidate);
    channel.subscribe((status) => {
      if (status === "SUBSCRIBED") invalidate();
    });
    return () => {
      if (timer) clearTimeout(timer);
      void supabase.removeChannel(channel);
    };
  }, [isCoach, workspace.userId, qc]);
  async function signOut() {
    await qc.cancelQueries();
    qc.clear();
    await supabase.auth.signOut();
    await navigate({ to: "/auth", replace: true });
  }
  function changeTab(tab: string) {
    void navigate({ to: "/dashboard", search: (prev) => ({ ...prev, tab }) });
  }
  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-40 border-b border-border/70 bg-background/80 backdrop-blur-xl">
        <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Brand />
          <div className="flex items-center gap-2">
            {coachView && (
              <Button
                variant="outline"
                size="sm"
                className="rounded-full text-[10px]"
                disabled={!workspace.links.length}
                onClick={() =>
                  navigate({ to: "/dashboard", search: { client: workspace.links[0]?.client_id } })
                }
              >
                Preview Client
              </Button>
            )}
            {preview && (
              <Button
                variant="outline"
                size="sm"
                className="rounded-full text-[10px]"
                onClick={() => navigate({ to: "/dashboard", search: {} })}
              >
                <ArrowLeft className="size-3" />
                Coach view
              </Button>
            )}
            <Button variant="ghost" size="icon" aria-label="Sign out" onClick={signOut}>
              <LogOut className="size-4" />
            </Button>
          </div>
        </div>
      </header>
      {preview && (
        <div className="border-b border-primary/20 bg-primary/10 px-4 py-2.5 text-center text-[11px] text-primary">
          Previewing {profile.full_name} · Read-only · Your Coach account stays signed in
        </div>
      )}
      <main>
        {coachView ? (
          <CoachDashboard
            data={data}
            name={workspace.profile.full_name}
            userId={workspace.userId}
            clientIds={workspace.links
              .filter((l) => l.coach_id === workspace.userId)
              .map((l) => l.client_id)}
            onPreview={(id) => navigate({ to: "/dashboard", search: { client: id } })}
          />
        ) : (
          <>
            {!link && !isCoach && (
              <section className="mx-auto mt-5 max-w-xl px-4">
                <form
                  className="rounded-2xl border border-border bg-card p-5"
                  onSubmit={(e) => {
                    e.preventDefault();
                    joinMutation.mutate({
                      data: { role: "client", fullName: profile.full_name, inviteCode: joinCode },
                    });
                  }}
                >
                  <h2 className="text-sm font-semibold">Join your coach’s workspace</h2>
                  <p className="mt-2 text-xs leading-6 text-muted-foreground">
                    Ask your coach for an invitation link to receive workouts and save recovery
                    sessions.
                  </p>
                  <label htmlFor="join-code" className="mb-2 mt-4 block text-xs">
                    Invitation code
                  </label>
                  <Input
                    id="join-code"
                    required
                    value={joinCode}
                    onChange={(e) => setJoinCode(e.target.value)}
                  />
                  <Button type="submit" disabled={joinMutation.isPending} className="mt-3 w-full">
                    Join coach
                  </Button>
                </form>
              </section>
            )}
            {activeTab === "today" && (
              <>
                <div className="mx-auto mt-5 flex max-w-6xl flex-wrap items-center gap-3 px-4 sm:px-6 lg:px-8">
                  <label htmlFor="workout-date" className="text-[10px] text-muted-foreground">
                    Workout date
                  </label>
                  <Input
                    id="workout-date"
                    type="date"
                    value={date}
                    onChange={(e) => {
                      setDate(e.target.value);
                      setAssignmentId("");
                    }}
                    className="h-9 w-40 rounded-xl text-xs"
                  />
                  {assignments.length > 1 &&
                    assignments.map((a) => (
                      <Button
                        key={a.id}
                        size="sm"
                        variant={a.id === assignment?.id ? "default" : "outline"}
                        onClick={() => setAssignmentId(a.id)}
                      >
                        {data.workouts.find((w) => w.id === a.workout_id)?.name}
                      </Button>
                    ))}
                </div>
                <ClientToday
                  key={assignment?.id ?? "empty"}
                  completedSets={completedSets}
                  exercises={exercises}
                  clientName={profile.full_name}
                  workoutName={workout?.name ?? "Your next workout starts here."}
                  coachNote={adapted?.coachNote ?? workout?.description ?? ""}
                  coachName={
                    data.profiles.find((p) => p.id === link?.coach_id)?.full_name ?? "Your coach"
                  }
                  streak={streak}
                  weeklyAssigned={weeklyAssigned}
                  activityDates={activityDates}
                  weeklyCompleted={weeklyCompleted}
                  readOnly={preview || !link}
                  saving={setMutation.isPending || finishMutation.isPending}
                  setValues={setValues}
                  duration={
                    adapted
                      ? Math.ceil(adapted.estimatedSeconds / 60)
                      : (workout?.estimated_minutes ?? 45)
                  }
                  adapting={adaptMutation.isPending}
                  canAdapt={Boolean(assignment && link && !sets.length)}
                  adaptation={adaptation}
                  onToggleSet={(exerciseId, setNumber) => {
                    if (!assignment || preview) return;
                    const old = setValues[`${exerciseId}-${setNumber}`];
                    setMutation.mutate({
                      data: {
                        assignment_id: assignment.id,
                        workout_exercise_id: exerciseId,
                        set_number: setNumber,
                        reps: old?.reps ?? 0,
                        weight: old?.weight ?? 0,
                        remove: true,
                      },
                    });
                  }}
                  onLogSet={async (exerciseId, setNumber, reps, weight) => {
                    if (!assignment || preview) throw new Error("This is a read-only preview.");
                    await setMutation.mutateAsync({
                      data: {
                        assignment_id: assignment.id,
                        workout_exercise_id: exerciseId,
                        set_number: setNumber,
                        reps,
                        weight,
                        remove: false,
                      },
                    });
                  }}
                  onAdapt={async (next) => {
                    if (!assignment) throw new Error("No workout assigned for this date.");
                    await adaptMutation.mutateAsync({
                      data: {
                        assignmentId: assignment.id,
                        time: next.time as 15 | 30 | 45,
                        equipment: next.equipment as "Bodyweight" | "Hotel Dumbbells" | "Full Gym",
                        energy: next.energy as "Low" | "Medium" | "High",
                        note: next.note,
                        preview,
                      },
                    });
                    setAdaptation(next);
                  }}
                  onOpenVideo={setSelectedVideo}
                  onCompleteWorkout={async (elapsed) => {
                    if (!assignment || preview) throw new Error("This is a read-only preview.");
                    await finishMutation.mutateAsync({
                      data: { assignmentId: assignment.id, durationSeconds: elapsed },
                    });
                  }}
                  onOpenRecovery={() => changeTab("recover")}
                />
              </>
            )}
            {activeTab === "recover" && (
              <Recover
                readOnly={preview || !link}
                onComplete={async (session: RecoverySession) => {
                  if (preview) throw new Error("This is a read-only preview.");
                  await recoveryMutation.mutateAsync({ data: { sessionName: session.name } });
                }}
              />
            )}
            {activeTab === "profile" && (
              <Profile
                logs={logs}
                name={profile.full_name}
                streak={streak}
                weeklyCompleted={weeklyCompleted}
                weeklyAssigned={weeklyAssigned}
                trainingSeconds={data.activityDays
                  .filter((l) => l.client_id === clientId)
                  .reduce((n, l) => n + Number(l.duration_seconds ?? 0), 0)}
                activityDates={activityDates}
              />
            )}
          </>
        )}
      </main>
      {!coachView && (
        <nav
          aria-label="Client navigation"
          className="fixed inset-x-0 bottom-3 z-40 px-4 sm:bottom-5"
        >
          <div className="glass-nav mx-auto grid max-w-sm grid-cols-3 gap-1 rounded-2xl border border-border p-1.5">
            {(
              [
                { tab: "today", label: "Today", icon: Home },
                { tab: "recover", label: "Recover", icon: RotateCcw },
                { tab: "profile", label: "Profile", icon: UserRound },
              ] as const
            ).map(({ tab, label, icon: Icon }) => (
              <button
                key={tab}
                type="button"
                aria-current={activeTab === tab ? "page" : undefined}
                onClick={() => changeTab(tab)}
                className={cn(
                  "flex h-14 flex-col items-center justify-center gap-1.5 rounded-xl text-[10px] font-semibold transition-all",
                  activeTab === tab
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:bg-secondary/70 hover:text-foreground",
                )}
              >
                <Icon className="size-[18px]" />
                {label}
              </button>
            ))}
          </div>
        </nav>
      )}
      <VideoDemoDialog exercise={selectedVideo} onClose={() => setSelectedVideo(null)} />
    </div>
  );
}
