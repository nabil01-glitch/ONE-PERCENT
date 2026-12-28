import { AIBriefWidget } from "./ai-brief";
import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import {
  ArrowUpRight,
  Bot,
  Check,
  CircleGauge,
  Copy,
  Dumbbell,
  Eye,
  Pencil,
  Plus,
  Sparkles,
  Trash2,
  Users,
  Youtube,
} from "lucide-react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { SectionHeading } from "@/components/forma/primitives";
import { saveExercise, savePlan, assignWorkout, getCoachingData } from "@/lib/coaching.functions";
import {
  adherence,
  calculateStreak,
  exerciseSchema,
  localDate,
  movementPatterns,
  type CoachingProfile,
  type LibraryExercise,
} from "@/lib/coaching";
import { cn } from "@/lib/utils";
import { addClient, resetClientAccessCode } from "@/lib/client-access.functions";
import { coachingTracks, welcomeMessage, type ClientReady } from "@/lib/client-access";

type Data = Awaited<ReturnType<typeof getCoachingData>>;
type Props = {
  data: Data;
  userId: string;
  name: string;
  clientIds: string[];
  onPreview: (id: string) => void;
};
const inputClass = "h-11 rounded-xl border-border bg-background/50";
export function CoachDashboard({ data, userId, name, clientIds, onPreview }: Props) {
  const [profileClient, setProfileClient] = useState<CoachingProfile | null>(null);
  const [builderOpen, setBuilderOpen] = useState(false);
  const [inviteOpen, setInviteOpen] = useState(false);
  const [exercise, setExercise] = useState<LibraryExercise | null | undefined>(undefined);
  const [reassign, setReassign] = useState<string | null>(null);
  const clients = data.profiles.filter((p) => clientIds.includes(p.id));
  const avg = clients.length
    ? Math.round(
        data.stats.reduce(
          (n, s) =>
            n + adherence(Number(s.weekly_completions ?? 0), Number(s.weekly_assignments ?? 0)),
          0,
        ) / clients.length,
      )
    : 0;
  const adaptations = data.stats.reduce((n, s) => n + Number(s.ai_adaptations ?? 0), 0);
  const entries = [
    ...data.workoutLogs.map((l) => ({
      id: l.id,
      clientId: l.client_id,
      title:
        data.workouts.find(
          (w) => w.id === data.assignments.find((a) => a.id === l.assignment_id)?.workout_id,
        )?.name ?? "Workout",
      date: l.completed_at,
      detail: `${Math.round(l.duration_seconds / 60)} min · Workout complete`,
      adapted: l.is_adapted_by_ai,
    })),
    ...data.recoveryLogs.map((l) => ({
      id: l.id,
      clientId: l.client_id,
      title: l.session_name,
      date: l.completed_at,
      detail: "15 min · Recovery complete",
      adapted: l.is_adapted_by_ai,
    })),
  ].sort((a, b) => b.date.localeCompare(a.date));
  return (
    <div className="mx-auto w-full max-w-7xl px-4 pb-16 pt-7 sm:px-6 lg:px-8">
      <header className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="mb-2 text-[11px] font-medium uppercase tracking-[0.16em] text-primary">
            Coach workspace
          </p>
          <h1 className="text-3xl font-semibold tracking-[-0.05em] sm:text-4xl">
            Welcome, {name.split(" ")[0]}
            <span className="text-primary">.</span>
          </h1>
          <p className="mt-3 text-sm text-muted-foreground">
            {clients.length
              ? `${clients.length} linked clients. Here’s your live coaching overview.`
              : "Add your first client to start their next chapter."}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={() => setInviteOpen(true)} className="h-12 rounded-xl">
            <Users className="size-4" />
            Add Client
          </Button>
          <Button onClick={() => setBuilderOpen(true)} className="h-12 rounded-xl font-bold">
            <Plus className="size-4" />
            New workout plan
          </Button>
        </div>
      </header>
      <section className="mt-7 grid grid-cols-3 gap-2.5 sm:gap-4">
        <Metric icon={Users} value={String(clients.length)} label="Active clients" />
        <Metric icon={CircleGauge} value={`${avg}%`} label="Avg. adherence" />
        <Metric icon={Sparkles} value={String(adaptations)} label="AI adaptations" />
      </section>
      <div className="mt-6 grid items-start gap-5 xl:grid-cols-[minmax(0,1.6fr)_minmax(300px,0.7fr)]">
        <section className="card-sheen min-w-0 rounded-2xl border border-border p-4 sm:p-6">
          <SectionHeading
            eyebrow="Your roster"
            title="Client overview"
            action={
              <span className="flex items-center gap-1.5 text-[10px] text-muted-foreground">
                <span className="size-1.5 rounded-full bg-primary" />
                Live this week
              </span>
            }
          />
          {!clients.length && (
            <p className="py-8 text-center text-xs leading-6 text-muted-foreground">
              Your clients will appear here as soon as you add them.
              <br />
              No sample accounts are mixed into your workspace.
            </p>
          )}
          <div className="space-y-3">
            {clients.map((client) => {
              const stats = data.stats.find((s) => s.client_id === client.id);
              const pct = adherence(
                Number(stats?.weekly_completions ?? 0),
                Number(stats?.weekly_assignments ?? 0),
              );
              const a = data.assignments.find((a) => a.client_id === client.id);
              const logs = entries.filter((e) => e.clientId === client.id);
              const streak = calculateStreak(
                data.activityDays
                  .filter((d) => d.client_id === client.id)
                  .map((d) => d.activity_date ?? ""),
                localDate(),
              );
              return (
                <article
                  key={client.id}
                  className="grid gap-4 rounded-2xl border border-border bg-background/35 p-4 lg:grid-cols-[minmax(0,1fr)_100px_minmax(0,1fr)_auto] lg:items-center"
                >
                  <div className="flex items-center gap-3">
                    <div className="grid size-10 shrink-0 place-items-center rounded-xl bg-secondary text-[10px] font-bold text-primary">
                      {initials(client.full_name)}
                    </div>
                    <div className="min-w-0">
                      <h3 className="truncate text-sm font-semibold">{client.full_name}</h3>
                      <p className="mt-1 text-[10px] text-primary">{client.coaching_track}</p>
                      <p className="mt-1 text-[10px] text-muted-foreground">
                        {streak} day streak ·{" "}
                        {logs.length
                          ? new Date(logs[0]?.date ?? "").toLocaleDateString()
                          : "Not active yet"}
                      </p>
                    </div>
                  </div>
                  <div>
                    <p className="text-xs font-semibold tabular-nums">{pct}% adherence</p>
                    <div className="mt-2 h-1.5 rounded-full bg-secondary">
                      <div
                        className="h-full rounded-full bg-primary"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                  <div>
                    <p className="text-[11px]">
                      {data.workouts.find((w) => w.id === a?.workout_id)?.name ??
                        "No workout assigned"}
                    </p>
                    {a?.adaptation_notes && (
                      <p className="mt-1.5 text-[10px] text-muted-foreground">
                        {a.is_adapted_by_ai && (
                          <span className="mr-1 text-primary">AI adapted · </span>
                        )}
                        {a.needs_coach_review && (
                          <strong className="mr-1 text-primary">Coach review required · </strong>
                        )}
                        {a.adaptation_notes}
                      </p>
                    )}
                  </div>
                  <div className="flex flex-col gap-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="rounded-full text-xs"
                      onClick={() => setProfileClient(client)}
                    >
                      Client profile
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => onPreview(client.id)}
                      className="rounded-full text-xs"
                    >
                      <Eye className="size-3.5" />
                      Preview as Client
                    </Button>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
        <aside className="relative overflow-hidden rounded-2xl border border-primary/25 bg-primary p-5 text-primary-foreground sm:p-6">
          <div className="absolute -right-12 -top-12 size-48 rounded-full border-[32px] border-primary-foreground/5" />
          <div className="relative">
            <div className="flex items-center justify-between">
              <div className="grid size-10 place-items-center rounded-xl bg-primary-foreground/10">
                <Bot className="size-5" />
              </div>
              <span className="rounded-full border border-primary-foreground/20 px-2.5 py-1 text-[8px] font-bold uppercase tracking-[0.14em]">
                Gemini Co-Pilot
              </span>
            </div>
            <p className="mt-5 text-[10px] font-bold uppercase tracking-[0.17em] opacity-60">
              AI Co-Pilot
            </p>
            <h2 className="mt-2 text-2xl font-semibold leading-tight tracking-[-0.04em]">
              Your next coaching insight.
            </h2>
            <p className="mt-4 text-xs leading-6">
              Review recent activity, adaptations, and clients who may need a check-in.
            </p>
            <AIBriefWidget />
          </div>
        </aside>
      </div>
      <Dialog
        open={Boolean(profileClient)}
        onOpenChange={(open) => !open && setProfileClient(null)}
      >
        <DialogContent className="max-h-[85vh] overflow-y-auto rounded-2xl border-border bg-card">
          <DialogHeader>
            <DialogTitle>{profileClient?.full_name} · Client profile</DialogTitle>
            <DialogDescription>
              Seven-day training, recovery and adaptation review.
            </DialogDescription>
          </DialogHeader>
          {profileClient && (
            <>
              <p className="text-xs text-muted-foreground">{profileClient.coaching_track}</p>
              <ClientAccessReset key={profileClient.id} clientId={profileClient.id} />
              <AIBriefWidget key={profileClient.id} clientId={profileClient.id} />
            </>
          )}
        </DialogContent>
      </Dialog>
      <section className="mt-7">
        <SectionHeading
          eyebrow="Programming"
          title="Workout plans"
          action={
            <span className="text-[10px] text-muted-foreground">{data.workouts.length} plans</span>
          }
        />
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {data.workouts.map((w) => (
            <article key={w.id} className="card-sheen rounded-2xl border border-border p-5">
              <div className="flex justify-between">
                <div className="grid size-10 place-items-center rounded-xl bg-primary/10 text-primary">
                  <Dumbbell className="size-4" />
                </div>
                <span className="text-[10px] text-muted-foreground">{w.estimated_minutes} min</span>
              </div>
              <h3 className="mt-4 text-base font-semibold tracking-tight">{w.name}</h3>
              <div className="mt-3 space-y-2">
                {data.assignments
                  .filter((a) => a.workout_id === w.id)
                  .map((a) => (
                    <p key={a.id} className="text-[11px] text-muted-foreground">
                      {data.profiles.find((p) => p.id === a.client_id)?.full_name} ·{" "}
                      {a.assigned_date}
                      {data.workoutLogs.some((l) => l.assignment_id === a.id) && (
                        <span className="ml-2 text-primary">Completed</span>
                      )}
                    </p>
                  ))}
              </div>
              <div className="mt-5 flex items-center justify-between border-t border-border pt-4">
                <span className="text-[10px] text-muted-foreground">
                  {data.items.filter((i) => i.workout_id === w.id).length} exercises
                </span>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setReassign(w.id)}
                  className="text-xs text-primary"
                >
                  Assign again
                </Button>
              </div>
            </article>
          ))}
        </div>
        {!data.workouts.length && (
          <Empty text="Build your first named workout using the exercise library." />
        )}
      </section>
      <section className="mt-7">
        <SectionHeading
          eyebrow="Movement library"
          title="Exercises"
          action={
            <Button
              variant="outline"
              size="sm"
              onClick={() => setExercise(null)}
              className="rounded-full"
            >
              <Plus className="size-3.5" />
              New exercise
            </Button>
          }
        />
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {data.exercises.map((e) => (
            <article key={e.id} className="card-sheen rounded-2xl border border-border p-4">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-[9px] uppercase tracking-wider text-primary">
                    {e.movement_pattern} · {e.muscle_group}
                  </p>
                  <h3 className="mt-2 truncate text-sm font-semibold">{e.name}</h3>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label={`Edit ${e.name}`}
                  onClick={() => setExercise(e)}
                >
                  <Pencil className="size-3.5" />
                </Button>
              </div>
              <p className="mt-3 text-[10px] text-muted-foreground">
                {e.default_sets} sets · {e.default_reps} · {e.rest_seconds}s rest
              </p>
              <p className="mt-2 text-[11px] leading-5 text-muted-foreground">{e.coaching_cue}</p>
              <p className="mt-3 flex items-center gap-1 text-[9px] text-muted-foreground">
                <Youtube className="size-3" />
                {e.coach_id === null ? "Starter exercise · saves as your own copy" : "Your library"}
              </p>
            </article>
          ))}
        </div>
      </section>
      <section className="mt-7">
        <SectionHeading eyebrow="Live client journal" title="Recent completion logs" />
        <div className="overflow-hidden rounded-2xl border border-border bg-card/60">
          {entries.slice(0, 30).map((e) => (
            <article
              key={e.id}
              className="flex items-center gap-3 border-b border-border p-4 last:border-0"
            >
              <div className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
                <Check className="size-4" />
              </div>
              <div className="min-w-0 flex-1">
                <h3 className="truncate text-sm font-semibold">
                  {data.profiles.find((p) => p.id === e.clientId)?.full_name} · {e.title}
                </h3>
                <p className="mt-1 text-[11px] text-muted-foreground">{e.detail}</p>
              </div>
              <time className="text-[10px] text-muted-foreground">
                {new Date(e.date).toLocaleDateString()}
              </time>
            </article>
          ))}
          {!entries.length && (
            <Empty text="Completed workouts and recovery sessions appear here live." />
          )}
        </div>
        <div className="mt-4 grid gap-2 sm:grid-cols-2">
          {data.sets.slice(0, 12).map((s) => (
            <p
              key={s.id}
              className="rounded-xl border border-border bg-card p-3 text-[11px] text-muted-foreground"
            >
              {data.profiles.find((p) => p.id === s.client_id)?.full_name} · Set {s.set_number} ·{" "}
              <span className="text-foreground tabular-nums">
                {s.reps} reps × {s.weight} kg
              </span>
            </p>
          ))}
        </div>
      </section>
      {inviteOpen && <AddClientDialog onClose={() => setInviteOpen(false)} />}
      {exercise !== undefined && (
        <ExerciseDialog
          exercise={exercise}
          userId={userId}
          onClose={() => setExercise(undefined)}
        />
      )}
      <WorkoutBuilder
        open={builderOpen}
        onClose={() => setBuilderOpen(false)}
        clients={clients}
        exercises={data.exercises}
      />
      {reassign && (
        <AssignDialog workoutId={reassign} clients={clients} onClose={() => setReassign(null)} />
      )}
    </div>
  );
}
function Metric({
  icon: Icon,
  value,
  label,
}: {
  icon: typeof Users;
  value: string;
  label: string;
}) {
  return (
    <div className="card-sheen rounded-2xl border border-border p-3.5 sm:p-5">
      <div className="flex justify-between">
        <Icon className="size-4 text-primary" />
        <ArrowUpRight className="hidden size-3.5 text-muted-foreground sm:block" />
      </div>
      <p className="mt-3 text-xl font-semibold tracking-tight tabular-nums sm:text-3xl">{value}</p>
      <p className="mt-1 text-[10px] sm:text-xs">{label}</p>
    </div>
  );
}
function Empty({ text }: { text: string }) {
  return <p className="p-6 text-center text-xs leading-6 text-muted-foreground">{text}</p>;
}
function initials(name: string) {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}
function useSave<T>(fn: T) {
  const qc = useQueryClient();
  return {
    qc,
    success: () => {
      void qc.invalidateQueries({ queryKey: ["coaching"] });
      void qc.invalidateQueries({ queryKey: ["workspace"] });
    },
    fn,
  };
}
function Frame({
  title,
  description,
  onClose,
  children,
}: {
  title: string;
  description: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-h-[92vh] max-w-2xl overflow-y-auto rounded-2xl border-border bg-card p-5 sm:p-7">
        <DialogHeader className="pr-8 text-left">
          <DialogTitle className="text-2xl tracking-tight">{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        {children}
      </DialogContent>
    </Dialog>
  );
}
function ErrorText({ error }: { error: Error | null }) {
  return error ? (
    <p role="alert" className="mt-4 text-xs leading-5 text-destructive">
      {error.message}
    </p>
  ) : null;
}
function ExerciseDialog({
  exercise,
  userId,
  onClose,
}: {
  exercise: LibraryExercise | null;
  userId: string;
  onClose: () => void;
}) {
  const [values, setValues] = useState({
    name: exercise?.name ?? "",
    movement_pattern: exercise?.movement_pattern ?? "Squat",
    muscle_group: exercise?.muscle_group ?? "",
    default_sets: exercise?.default_sets ?? 3,
    default_reps: exercise?.default_reps ?? "10 reps",
    rest_seconds: exercise?.rest_seconds ?? 60,
    coaching_cue: exercise?.coaching_cue ?? "",
    youtube_url: exercise?.youtube_url ?? "",
  });
  const [error, setError] = useState("");
  const save = useServerFn(saveExercise);
  const { success } = useSave(save);
  const m = useMutation({
    mutationFn: save,
    onSuccess: () => {
      success();
      toast.success("Exercise saved");
      onClose();
    },
  });
  return (
    <Frame
      title={exercise ? "Edit exercise" : "Create exercise"}
      description="Clear movement cues and video demonstrations for your private library."
      onClose={onClose}
    >
      <form
        className="mt-5 space-y-4"
        onSubmit={(e) => {
          e.preventDefault();
          const result = exerciseSchema.safeParse({
            ...values,
            ...(exercise?.coach_id === userId ? { id: exercise.id } : {}),
          });
          if (!result.success) {
            setError(result.error.issues[0]?.message ?? "Check exercise details.");
            return;
          }
          setError("");
          m.mutate({ data: result.data });
        }}
      >
        <div>
          <label htmlFor="exercise-name" className="mb-2 block text-xs">
            Exercise name
          </label>
          <Input
            id="exercise-name"
            value={values.name}
            onChange={(e) => setValues({ ...values, name: e.target.value })}
            required
            className={inputClass}
          />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="movement-pattern" className="mb-2 block text-xs">
              Movement pattern
            </label>
            <Select
              value={values.movement_pattern}
              onValueChange={(v) =>
                setValues({ ...values, movement_pattern: v as typeof values.movement_pattern })
              }
            >
              <SelectTrigger id="movement-pattern" className={inputClass}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {movementPatterns.map((p) => (
                  <SelectItem key={p} value={p}>
                    {p}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div>
            <label htmlFor="muscle-group" className="mb-2 block text-xs">
              Muscle group
            </label>
            <Input
              id="muscle-group"
              value={values.muscle_group}
              onChange={(e) => setValues({ ...values, muscle_group: e.target.value })}
              required
              className={inputClass}
            />
          </div>
        </div>
        <div className="grid grid-cols-3 gap-3">
          <div>
            <label htmlFor="default-sets" className="mb-2 block text-xs">
              Sets
            </label>
            <Input
              id="default-sets"
              type="number"
              min={1}
              max={12}
              value={values.default_sets}
              onChange={(e) => setValues({ ...values, default_sets: Number(e.target.value) })}
              className={inputClass}
            />
          </div>
          <div>
            <label htmlFor="default-reps" className="mb-2 block text-xs">
              Reps
            </label>
            <Input
              id="default-reps"
              value={values.default_reps}
              onChange={(e) => setValues({ ...values, default_reps: e.target.value })}
              className={inputClass}
            />
          </div>
          <div>
            <label htmlFor="default-rest" className="mb-2 block text-xs">
              Rest (s)
            </label>
            <Input
              id="default-rest"
              type="number"
              min={0}
              max={900}
              value={values.rest_seconds}
              onChange={(e) => setValues({ ...values, rest_seconds: Number(e.target.value) })}
              className={inputClass}
            />
          </div>
        </div>
        <div>
          <label htmlFor="coaching-cue" className="mb-2 block text-xs">
            Coaching cue
          </label>
          <Textarea
            id="coaching-cue"
            value={values.coaching_cue}
            onChange={(e) => setValues({ ...values, coaching_cue: e.target.value })}
          />
        </div>
        <div>
          <label htmlFor="youtube-url" className="mb-2 block text-xs">
            YouTube URL
          </label>
          <Input
            id="youtube-url"
            type="url"
            required
            value={values.youtube_url}
            onChange={(e) => setValues({ ...values, youtube_url: e.target.value })}
            className={inputClass}
          />
        </div>
        {error && (
          <p role="alert" className="text-xs text-destructive">
            {error}
          </p>
        )}
        <ErrorText error={m.error} />
        <Button disabled={m.isPending} type="submit" className="h-11 w-full rounded-xl">
          Save exercise
        </Button>
      </form>
    </Frame>
  );
}
function ClientSelect({
  clients,
  value,
  onChange,
}: {
  clients: CoachingProfile[];
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger id="assign-client" className={inputClass}>
        <SelectValue placeholder="Choose a client" />
      </SelectTrigger>
      <SelectContent>
        {clients.map((c) => (
          <SelectItem key={c.id} value={c.id}>
            {c.full_name}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
function WorkoutBuilder({
  open,
  onClose,
  clients,
  exercises,
}: {
  open: boolean;
  onClose: () => void;
  clients: CoachingProfile[];
  exercises: LibraryExercise[];
}) {
  const [name, setName] = useState("");
  const [clientId, setClientId] = useState("");
  const [date, setDate] = useState(localDate);
  const [minutes, setMinutes] = useState(45);
  const [description, setDescription] = useState("");
  const [items, setItems] = useState<
    { exercise_id: string; sets: number; reps: string; rest_seconds: number; position: number }[]
  >([]);
  const save = useServerFn(savePlan);
  const { success } = useSave(save);
  const m = useMutation({
    mutationFn: save,
    onSuccess: () => {
      success();
      toast.success("Workout plan assigned");
      onClose();
      setItems([]);
      setName("");
    },
  });
  if (!open) return null;
  return (
    <Frame
      title="Build a workout plan"
      description="Choose library exercises and assign a named session to a client for a specific date."
      onClose={onClose}
    >
      <form
        className="mt-5 space-y-4"
        onSubmit={(e) => {
          e.preventDefault();
          m.mutate({
            data: {
              name,
              description,
              estimated_minutes: minutes,
              client_id: clientId,
              assigned_date: date,
              items: items.map((i, position) => ({ ...i, position })),
            },
          });
        }}
      >
        <div>
          <label htmlFor="plan-name" className="mb-2 block text-xs">
            Plan name
          </label>
          <Input
            id="plan-name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            className={inputClass}
          />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="assign-client" className="mb-2 block text-xs">
              Assign to
            </label>
            <ClientSelect clients={clients} value={clientId} onChange={setClientId} />
          </div>
          <div>
            <label htmlFor="assignment-date" className="mb-2 block text-xs">
              Assignment date
            </label>
            <Input
              id="assignment-date"
              type="date"
              required
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className={inputClass}
            />
          </div>
        </div>
        <div>
          <label htmlFor="plan-duration" className="mb-2 block text-xs">
            Estimated minutes
          </label>
          <Input
            id="plan-duration"
            type="number"
            min={5}
            max={240}
            value={minutes}
            onChange={(e) => setMinutes(Number(e.target.value))}
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor="plan-notes" className="mb-2 block text-xs">
            Coach notes
          </label>
          <Textarea
            id="plan-notes"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </div>
        <div>
          <label htmlFor="library-select" className="mb-2 block text-xs">
            Add exercise from library
          </label>
          <Select
            value=""
            onValueChange={(id) => {
              const ex = exercises.find((e) => e.id === id);
              if (ex)
                setItems([
                  ...items,
                  {
                    exercise_id: id,
                    sets: ex.default_sets,
                    reps: ex.default_reps,
                    rest_seconds: ex.rest_seconds,
                    position: items.length,
                  },
                ]);
            }}
          >
            <SelectTrigger id="library-select" className={inputClass}>
              <SelectValue placeholder="Choose an exercise" />
            </SelectTrigger>
            <SelectContent>
              {exercises.map((e) => (
                <SelectItem key={e.id} value={e.id}>
                  {e.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-3">
          {items.map((item, index) => (
            <fieldset key={index} className="rounded-2xl border border-border bg-background/35 p-4">
              <div className="mb-3 flex items-center justify-between">
                <legend className="text-xs font-semibold">
                  {exercises.find((e) => e.id === item.exercise_id)?.name}
                </legend>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label={`Remove exercise ${index + 1}`}
                  onClick={() => setItems(items.filter((_, i) => i !== index))}
                >
                  <Trash2 className="size-3.5" />
                </Button>
              </div>
              <div className="grid grid-cols-3 gap-3">
                {(["sets", "reps", "rest_seconds"] as const).map((field) => (
                  <div key={field}>
                    <label htmlFor={`plan-${index}-${field}`} className="mb-2 block text-[10px]">
                      {field === "rest_seconds" ? "Rest (s)" : field === "sets" ? "Sets" : "Reps"}
                    </label>
                    <Input
                      id={`plan-${index}-${field}`}
                      type={field === "reps" ? "text" : "number"}
                      value={item[field]}
                      onChange={(e) =>
                        setItems(
                          items.map((v, i) =>
                            i === index
                              ? {
                                  ...v,
                                  [field]:
                                    field === "reps" ? e.target.value : Number(e.target.value),
                                }
                              : v,
                          ),
                        )
                      }
                      className={inputClass}
                    />
                  </div>
                ))}
              </div>
            </fieldset>
          ))}
        </div>
        {!clients.length && (
          <p className="text-xs text-muted-foreground">
            Add a client before assigning their workout.
          </p>
        )}
        <ErrorText error={m.error} />
        <Button
          type="submit"
          disabled={m.isPending || !items.length || !clientId}
          className="h-11 w-full rounded-xl"
        >
          <Check className="size-4" />
          Save & assign plan
        </Button>
      </form>
    </Frame>
  );
}
function AssignDialog({
  workoutId,
  clients,
  onClose,
}: {
  workoutId: string;
  clients: CoachingProfile[];
  onClose: () => void;
}) {
  const [clientId, setClientId] = useState("");
  const [date, setDate] = useState(localDate);
  const save = useServerFn(assignWorkout);
  const { success } = useSave(save);
  const m = useMutation({
    mutationFn: save,
    onSuccess: () => {
      success();
      toast.success("Workout assigned");
      onClose();
    },
  });
  return (
    <Frame
      title="Assign workout"
      description="Schedule this workout for a linked client."
      onClose={onClose}
    >
      <form
        className="mt-5 space-y-4"
        onSubmit={(e) => {
          e.preventDefault();
          m.mutate({ data: { workoutId, clientId, date } });
        }}
      >
        <label htmlFor="assign-client" className="block text-xs">
          Assign to
        </label>
        <ClientSelect clients={clients} value={clientId} onChange={setClientId} />
        <label htmlFor="reassign-date" className="block text-xs">
          Assignment date
        </label>
        <Input
          id="reassign-date"
          type="date"
          value={date}
          required
          onChange={(e) => setDate(e.target.value)}
        />
        <ErrorText error={m.error} />
        <Button type="submit" disabled={m.isPending || !clientId} className="w-full">
          Assign workout
        </Button>
      </form>
    </Frame>
  );
}

function ClientReadyCard({ client }: { client: ClientReady }) {
  const loginUrl = `${window.location.origin}/`;
  return (
    <section className="mt-5 rounded-2xl border border-primary/25 bg-primary/5 p-5">
      <p className="text-[10px] font-semibold uppercase tracking-widest text-primary">
        Client Ready
      </p>
      <h3 className="mt-2 text-xl font-semibold">{client.fullName}</h3>
      <dl className="mt-4 space-y-3 text-xs">
        <div>
          <dt className="text-muted-foreground">Email</dt>
          <dd className="mt-1 break-all">{client.email}</dd>
        </div>
        <div>
          <dt className="text-muted-foreground">Personal Access Code</dt>
          <dd className="mt-1 select-all font-mono text-xl tracking-widest text-primary">
            {client.accessCode}
          </dd>
        </div>
        <div>
          <dt className="text-muted-foreground">App login URL</dt>
          <dd className="mt-1 select-all break-all">{loginUrl}</dd>
        </div>
      </dl>
      <p className="mt-4 text-[11px] leading-5 text-muted-foreground">
        Copy this now and share it privately. The code is only shown here; you can generate a new
        one from their profile.
      </p>
      <Button
        className="mt-4 w-full rounded-xl"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(welcomeMessage(client, loginUrl));
            toast.success("Welcome message copied");
          } catch {
            toast.error("Copy unavailable. Select the email, access code and URL above.");
          }
        }}
      >
        <Copy className="size-4" />
        Copy Welcome Message
      </Button>
    </section>
  );
}
function AddClientDialog({ onClose }: { onClose: () => void }) {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [track, setTrack] = useState<(typeof coachingTracks)[number]>("General Fitness");
  const save = useServerFn(addClient);
  const { success } = useSave(save);
  const m = useMutation({ mutationFn: save, gcTime: 0, retry: false, onSuccess: success });
  return (
    <Frame
      title="Add Client"
      description="Create their private account and personal access code. No sign-up or email confirmation needed."
      onClose={onClose}
    >
      {m.data ? (
        <ClientReadyCard client={m.data} />
      ) : (
        <form
          className="mt-5 space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            m.mutate({ data: { fullName, email, track } });
          }}
        >
          <div>
            <label htmlFor="new-client-name" className="mb-2 block text-xs">
              Full Name
            </label>
            <Input
              id="new-client-name"
              required
              maxLength={120}
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className={inputClass}
            />
          </div>
          <div>
            <label htmlFor="new-client-email" className="mb-2 block text-xs">
              Email
            </label>
            <Input
              id="new-client-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={inputClass}
            />
          </div>
          <div>
            <label htmlFor="new-client-track" className="mb-2 block text-xs">
              Coaching Track
            </label>
            <Select value={track} onValueChange={(v) => setTrack(v as typeof track)}>
              <SelectTrigger id="new-client-track" className={inputClass}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {coachingTracks.map((t) => (
                  <SelectItem key={t} value={t}>
                    {t}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <ErrorText error={m.error} />
          <Button type="submit" disabled={m.isPending} className="h-12 w-full rounded-xl">
            <Plus className="size-4" />
            {m.isPending ? "Creating client…" : "Create Client"}
          </Button>
        </form>
      )}
    </Frame>
  );
}
function ClientAccessReset({ clientId }: { clientId: string }) {
  const [confirm, setConfirm] = useState(false);
  const reset = useServerFn(resetClientAccessCode);
  const m = useMutation({ mutationFn: reset, gcTime: 0, retry: false });
  return (
    <div className="my-4 border-y border-border py-4">
      {!m.data && (
        <>
          <Button
            variant="outline"
            className="rounded-xl"
            disabled={m.isPending}
            onClick={() => setConfirm(true)}
          >
            Reset Access Code
          </Button>
          {confirm && (
            <div className="mt-3">
              <p className="text-xs leading-6 text-muted-foreground">
                The old code will stop working for sign-in. Share the new code privately with this
                client.
              </p>
              <div className="mt-3 flex gap-2">
                <Button disabled={m.isPending} onClick={() => m.mutate({ data: { clientId } })}>
                  {m.isPending ? "Resetting…" : "Confirm reset"}
                </Button>
                <Button variant="ghost" disabled={m.isPending} onClick={() => setConfirm(false)}>
                  Cancel
                </Button>
              </div>
            </div>
          )}
        </>
      )}
      <ErrorText error={m.error} />
      {m.data && <ClientReadyCard client={m.data} />}
    </div>
  );
}
