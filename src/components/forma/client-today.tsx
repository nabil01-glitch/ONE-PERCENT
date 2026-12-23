import { useEffect, useState } from "react";
import {
  ArrowRight,
  Check,
  ChevronRight,
  Clock3,
  Dumbbell,
  Flame,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Square,
  Zap,
} from "lucide-react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { ProgressRing, SectionHeading } from "@/components/forma/primitives";
import { cn } from "@/lib/utils";
import {
  countCompletedSets,
  formatTimer,
  heroWorkoutImage,
  type Adaptation,
  type Exercise,
} from "@/lib/forma-data";

type ClientTodayProps = {
  completedSets: Record<string, number[]>;
  duration: number;
  adaptation: Adaptation;
  onToggleSet: (exerciseId: string, setNumber: number) => void;
  onAdapt: (adaptation: Adaptation) => Promise<void>;
  adapting: boolean;
  canAdapt: boolean;
  onOpenVideo: (exercise: Exercise) => void;
  onCompleteWorkout: (elapsed: number) => Promise<void>;
  exercises: Exercise[];
  clientName: string;
  workoutName: string;
  coachNote: string;
  coachName: string;
  streak: number;
  weeklyCompleted: number;
  weeklyAssigned: number;
  activityDates: string[];
  readOnly: boolean;
  saving: boolean;
  onLogSet: (exerciseId: string, setNumber: number, reps: number, weight: number) => Promise<void>;
  setValues: Record<string, { reps: number; weight: number }>;
  onOpenRecovery: () => void;
};

export function ClientToday({
  completedSets,
  duration,
  adaptation,
  onToggleSet,
  onAdapt,
  adapting,
  canAdapt,
  onOpenVideo,
  onCompleteWorkout,
  onOpenRecovery,
  exercises,
  clientName,
  workoutName,
  coachNote,
  coachName,
  streak,
  weeklyCompleted,
  weeklyAssigned,
  activityDates,
  readOnly,
  saving,
  onLogSet,
  setValues,
}: ClientTodayProps) {
  const [adaptOpen, setAdaptOpen] = useState(false);
  const [editingSet, setEditingSet] = useState<{ exercise: Exercise; number: number } | null>(null);
  const [loggedReps, setLoggedReps] = useState(10);
  const [loggedWeight, setLoggedWeight] = useState(0);
  const [logError, setLogError] = useState("");
  const [workoutActive, setWorkoutActive] = useState(false);
  const [paused, setPaused] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const visibleExercises = exercises;
  const totalSets = visibleExercises.reduce((total, exercise) => total + exercise.sets, 0);
  const completedVisible = visibleExercises.reduce(
    (total, exercise) => total + (completedSets[exercise.id] ?? []).length,
    0,
  );
  const workoutProgress = totalSets ? Math.round((completedVisible / totalSets) * 100) : 0;

  useEffect(() => {
    if (!workoutActive || paused) return;
    const interval = window.setInterval(() => setElapsed((value) => value + 1), 1000);
    return () => window.clearInterval(interval);
  }, [workoutActive, paused]);

  function startWorkout() {
    setWorkoutActive(true);
    setPaused(false);
    toast.success(workoutActive ? "Workout resumed" : "Your workout is live", {
      description: "Complete each set as you move through the session.",
    });
    document
      .getElementById("exercise-list")
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  async function finishWorkout() {
    try {
      await onCompleteWorkout(elapsed);
    } catch {
      return;
    }
    setWorkoutActive(false);
    setPaused(false);
    setElapsed(0);
  }

  return (
    <div className="mx-auto w-full max-w-6xl px-4 pb-[calc(9rem_+_env(safe-area-inset-bottom))] pt-7 sm:px-6 lg:px-8">
      <section className="mb-7 flex items-center justify-between gap-4">
        <div className="min-w-0">
          <p className="mb-2 text-[11px] font-medium uppercase tracking-[0.16em] text-muted-foreground">
            {new Date().toLocaleDateString("en-GB", {
              weekday: "long",
              day: "numeric",
              month: "long",
            })}
          </p>
          <h1 className="text-[28px] font-semibold leading-tight tracking-[-0.045em] sm:text-4xl">
            Welcome, {clientName.split(" ")[0]}
            <span className="text-primary">.</span>
          </h1>
          <button
            type="button"
            onClick={() => setAdaptOpen(true)}
            disabled={!canAdapt || adapting || !exercises.length}
            className="mt-4 inline-flex h-9 items-center gap-2 rounded-full border border-primary/25 bg-primary/10 px-4 text-xs font-semibold text-primary transition-colors hover:bg-primary/15"
          >
            <Sparkles className="size-3.5" aria-hidden="true" />
            Adapt workout
            <ChevronRight className="size-3.5" aria-hidden="true" />
          </button>
        </div>
        <div className="flex flex-col items-center gap-2">
          <ProgressRing
            value={
              weeklyAssigned
                ? Math.min(100, Math.round((weeklyCompleted / weeklyAssigned) * 100))
                : 0
            }
            size={86}
            label="Weekly consistency"
          >
            <div className="text-center">
              <div className="text-xl font-semibold tabular-nums">
                {weeklyAssigned
                  ? Math.min(100, Math.round((weeklyCompleted / weeklyAssigned) * 100))
                  : 0}
                %
              </div>
              <div className="text-[8px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                Consistency
              </div>
            </div>
          </ProgressRing>
          <div className="flex items-center gap-1 text-[10px] font-medium text-muted-foreground">
            <Flame className="size-3 text-primary" aria-hidden="true" />
            <span className="tabular-nums">{streak} day streak</span>
          </div>
        </div>
      </section>

      <div className="grid items-start gap-7 lg:grid-cols-[minmax(0,1.65fr)_minmax(280px,0.75fr)]">
        <div className="min-w-0">
          <section className="relative min-h-[370px] overflow-hidden rounded-2xl border border-border bg-card shadow-[var(--shadow-card)] sm:min-h-[400px]">
            <img
              src={heroWorkoutImage}
              alt="Athlete performing a dumbbell deadlift in a dark hotel gym"
              className="absolute inset-0 h-full w-full object-cover object-[68%_center]"
              loading="eager"
              fetchPriority="high"
            />
            <div className="absolute inset-0 hidden bg-linear-to-r from-background via-background/80 to-background/5 sm:block" />
            <div className="absolute inset-0 bg-linear-to-t from-background via-background/35 to-background/5 sm:via-transparent sm:to-transparent" />
            <div className="absolute left-5 top-5 flex items-center gap-2 rounded-full border border-border bg-background/60 px-3 py-1.5 backdrop-blur-md sm:left-7 sm:top-7">
              <span className="size-1.5 rounded-full bg-primary" />
              <span className="text-[9px] font-semibold uppercase tracking-[0.18em]">
                Today · Full body
              </span>
            </div>
            <div className="relative flex min-h-[370px] max-w-md flex-col justify-end p-5 sm:min-h-[400px] sm:p-7">
              <p className="mb-2 text-xs font-medium text-primary">
                {exercises.length ? "YOUR ASSIGNED WORKOUT" : "YOUR NEXT CHAPTER"}
              </p>
              <h2 className="text-3xl font-semibold leading-[1.04] tracking-[-0.05em] sm:text-[40px]">
                {workoutName}
              </h2>
              <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-muted-foreground">
                <span className="flex items-center gap-1.5">
                  <Clock3 className="size-3.5" aria-hidden="true" />
                  <span className="tabular-nums">{duration} min</span>
                </span>
                <span className="flex items-center gap-1.5">
                  <Dumbbell className="size-3.5" aria-hidden="true" />
                  {visibleExercises.length} movements
                </span>
                <span className="flex items-center gap-1.5">
                  <Zap className="size-3.5" aria-hidden="true" />
                  {adaptation.energy} energy
                </span>
              </div>
              {workoutActive ? (
                <div className="mt-6 rounded-2xl border border-primary/20 bg-background/75 p-3.5 backdrop-blur-md">
                  <div className="mb-3 flex items-center justify-between">
                    <div className="flex items-center gap-2 text-xs font-medium">
                      <span
                        className={cn(
                          "size-2 rounded-full bg-primary",
                          !paused && "animate-soft-pulse",
                        )}
                      />
                      {paused ? "Session paused" : "Session in progress"}
                    </div>
                    <span className="text-xl font-semibold tabular-nums">
                      {formatTimer(elapsed)}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => (paused ? startWorkout() : setPaused(true))}
                      className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-border bg-secondary text-sm font-semibold transition-colors hover:bg-accent"
                    >
                      {paused ? <Play className="size-4" /> : <Pause className="size-4" />}
                      {paused ? "Resume" : "Pause"}
                    </button>
                    <button
                      type="button"
                      onClick={finishWorkout}
                      disabled={completedVisible === 0 || saving || readOnly}
                      className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-primary text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-40"
                    >
                      <Square className="size-3.5" />
                      Finish workout
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={startWorkout}
                  disabled={!exercises.length || readOnly}
                  className="group mt-6 inline-flex h-13 w-full items-center justify-between rounded-2xl bg-primary px-5 text-sm font-bold text-primary-foreground transition-transform hover:-translate-y-0.5 sm:w-64"
                >
                  <span className="flex items-center gap-2">
                    <Play className="size-4 fill-current" />
                    {exercises.length ? "Start workout" : "No workout assigned"}
                  </span>
                  <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
                </button>
              )}
            </div>
          </section>

          <section id="exercise-list" className="mt-8 scroll-mt-6">
            <SectionHeading
              eyebrow="Your session"
              title="Today’s movements"
              action={
                <span className="text-xs font-medium text-muted-foreground tabular-nums">
                  {completedVisible}/{totalSets} sets
                </span>
              }
            />
            <div className="mb-4 h-1 overflow-hidden rounded-full bg-secondary">
              <div
                className="h-full rounded-full bg-primary transition-[width] duration-500"
                style={{ width: `${workoutProgress}%` }}
              />
            </div>
            <div className="space-y-3">
              {visibleExercises.map((exercise, index) => {
                const exerciseCompleted = completedSets[exercise.id] ?? [];
                const allDone = exerciseCompleted.length === exercise.sets;
                return (
                  <article
                    key={exercise.id}
                    className={cn(
                      "card-sheen rounded-2xl border border-border p-3 transition-colors sm:p-4",
                      allDone && "border-primary/25",
                    )}
                  >
                    <div className="grid grid-cols-[108px_minmax(0,1fr)] gap-3 sm:grid-cols-[156px_minmax(0,1fr)] sm:gap-5">
                      <button
                        type="button"
                        onClick={() => onOpenVideo(exercise)}
                        className="group relative aspect-video self-start overflow-hidden rounded-xl border border-border bg-secondary"
                        aria-label={`Play ${exercise.name} video demonstration`}
                      >
                        <img
                          src={exercise.image}
                          alt=""
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                          loading="lazy"
                        />
                        <span className="absolute inset-0 bg-background/20 transition-colors group-hover:bg-background/5" />
                        <span className="absolute left-1/2 top-1/2 grid size-8 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border border-primary/40 bg-background/75 text-primary backdrop-blur-md transition-transform group-hover:scale-110">
                          <Play className="ml-0.5 size-3.5 fill-current" aria-hidden="true" />
                        </span>
                        <span className="absolute bottom-1.5 right-1.5 rounded bg-background/75 px-1.5 py-0.5 text-[8px] font-medium tabular-nums">
                          00:45
                        </span>
                      </button>
                      <div className="min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="mb-1 text-[9px] font-semibold uppercase tracking-[0.15em] text-muted-foreground tabular-nums">
                              0{index + 1} · {exercise.focus}
                            </p>
                            <h3 className="truncate text-sm font-semibold tracking-[-0.02em] sm:text-base">
                              {exercise.name}
                            </h3>
                          </div>
                          {allDone ? (
                            <span className="grid size-5 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground">
                              <Check className="size-3" />
                            </span>
                          ) : null}
                        </div>
                        <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-[10px] text-muted-foreground sm:text-xs">
                          <span className="tabular-nums">{exercise.sets} sets</span>
                          <span>{exercise.reps}</span>
                          <span className="tabular-nums">{exercise.rest}</span>
                        </div>
                        <div className="mt-3 flex items-center gap-2">
                          <span className="mr-0.5 text-[8px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                            Sets
                          </span>
                          {Array.from({ length: exercise.sets }, (_, setIndex) => {
                            const setNumber = setIndex + 1;
                            const isComplete = exerciseCompleted.includes(setNumber);
                            return (
                              <button
                                key={setNumber}
                                type="button"
                                aria-label={`${isComplete ? "Unmark" : "Mark"} ${exercise.name} set ${setNumber} ${isComplete ? "incomplete" : "complete"}`}
                                aria-pressed={isComplete}
                                disabled={readOnly || saving}
                                onClick={() => {
                                  if (isComplete) {
                                    onToggleSet(exercise.id, setNumber);
                                    return;
                                  }
                                  const previous = setValues[`${exercise.id}-${setNumber}`];
                                  setLoggedReps(
                                    previous?.reps ?? (Number.parseInt(exercise.reps) || 10),
                                  );
                                  setLoggedWeight(previous?.weight ?? 0);
                                  setLogError("");
                                  setEditingSet({ exercise, number: setNumber });
                                }}
                                className={cn(
                                  "grid size-7 place-items-center rounded-lg border text-[10px] font-semibold tabular-nums transition-all",
                                  isComplete
                                    ? "animate-check-pop border-primary bg-primary text-primary-foreground shadow-[0_0_16px_var(--volt-soft)]"
                                    : "border-border bg-secondary/60 text-muted-foreground hover:border-primary/40 hover:text-foreground",
                                )}
                              >
                                {isComplete ? (
                                  <Check className="size-3.5" strokeWidth={3} />
                                ) : (
                                  setNumber
                                )}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
            {completedVisible > 0 ? (
              <p className="mt-4 text-center text-[11px] text-muted-foreground">
                {completedVisible === totalSets
                  ? "Every set complete. Excellent work."
                  : `${totalSets - completedVisible} sets remaining · tap a set to track it`}
              </p>
            ) : null}
          </section>
        </div>

        <aside className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
          <section className="card-sheen rounded-2xl border border-border p-5">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                  Weekly rhythm
                </p>
                <h3 className="mt-2 text-lg font-semibold tracking-tight">
                  {weeklyCompleted} of {weeklyAssigned} sessions
                </h3>
              </div>
              <span className="rounded-full bg-primary/10 px-2.5 py-1 text-[10px] font-semibold text-primary tabular-nums">
                {weeklyAssigned
                  ? Math.min(100, Math.round((weeklyCompleted / weeklyAssigned) * 100))
                  : 0}
                %
              </span>
            </div>
            <div className="mt-6 flex h-20 items-end justify-between gap-2">
              {Array.from({ length: 7 }, (_, index) => {
                const date = new Date();
                date.setDate(date.getDate() - ((date.getDay() + 6) % 7) + index);
                const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
                return activityDates.includes(key) ? 80 : 10;
              }).map((height, index) => (
                <div key={index} className="flex h-full flex-1 flex-col justify-end gap-2">
                  <div
                    className={cn(
                      "w-full rounded-full",
                      height > 10 ? "bg-primary" : "bg-secondary",
                    )}
                    style={{ height: `${height}%` }}
                  />
                  <span
                    className={cn(
                      "text-center text-[9px] font-medium",
                      index === 2 && "text-primary",
                    )}
                  >
                    {["M", "T", "W", "T", "F", "S", "S"][index]}
                  </span>
                </div>
              ))}
            </div>
          </section>

          <button
            type="button"
            onClick={onOpenRecovery}
            className="group relative overflow-hidden rounded-2xl border border-primary/20 bg-primary p-5 text-left text-primary-foreground transition-transform hover:-translate-y-0.5"
          >
            <RotateCcw className="absolute -right-5 -top-5 size-28 opacity-10 transition-transform duration-500 group-hover:rotate-45" />
            <p className="text-[10px] font-bold uppercase tracking-[0.16em] opacity-65">
              Recovery day?
            </p>
            <h3 className="mt-2 text-xl font-semibold tracking-[-0.035em]">
              Let the wheel decide.
            </h3>
            <p className="mt-2 max-w-[220px] text-xs leading-relaxed opacity-70">
              Eight guided 15-minute resets. One effortless choice.
            </p>
            <span className="mt-5 inline-flex items-center gap-2 text-xs font-bold">
              Spin to recover{" "}
              <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-1" />
            </span>
          </button>

          <section className="rounded-2xl border border-border bg-card/50 p-5 sm:col-span-2 lg:col-span-1">
            <div className="flex items-center gap-2 text-xs font-semibold">
              <Sparkles className="size-3.5 text-primary" />
              Coach note
            </div>
            <p className="mt-3 text-xs leading-6 text-muted-foreground">
              {coachNote || "Your coach’s notes for this session will appear here."}
            </p>
            <div className="mt-4 flex items-center gap-2">
              <div className="grid size-7 place-items-center rounded-full bg-secondary text-[9px] font-bold">
                {coachName
                  .split(" ")
                  .map((n) => n[0])
                  .join("")
                  .slice(0, 2)}
              </div>
              <span className="text-[10px] font-medium">{coachName} · Your coach</span>
            </div>
          </section>
        </aside>
      </div>

      {editingSet ? (
        <Dialog open onOpenChange={(open) => !open && setEditingSet(null)}>
          <DialogContent className="max-w-sm rounded-2xl border-border bg-card p-6">
            <DialogHeader className="text-left">
              <DialogTitle>Log set {editingSet.number}</DialogTitle>
              <DialogDescription>
                {editingSet.exercise.name} · Record your actual reps and weight.
              </DialogDescription>
            </DialogHeader>
            <form
              className="space-y-4"
              onSubmit={async (event) => {
                event.preventDefault();
                try {
                  await onLogSet(
                    editingSet.exercise.id,
                    editingSet.number,
                    loggedReps,
                    loggedWeight,
                  );
                  setEditingSet(null);
                } catch (error) {
                  setLogError(
                    error instanceof Error ? error.message : "Your set could not be saved.",
                  );
                }
              }}
            >
              <div>
                <label htmlFor="set-reps" className="mb-2 block text-xs">
                  Reps completed
                </label>
                <input
                  id="set-reps"
                  type="number"
                  min={0}
                  max={1000}
                  required
                  value={loggedReps}
                  onChange={(e) => setLoggedReps(Number(e.target.value))}
                  className="h-11 w-full rounded-xl border border-border bg-background px-3 text-sm tabular-nums"
                />
              </div>
              <div>
                <label htmlFor="set-weight" className="mb-2 block text-xs">
                  Weight (kg)
                </label>
                <input
                  id="set-weight"
                  type="number"
                  min={0}
                  max={999999}
                  step="0.25"
                  required
                  value={loggedWeight}
                  onChange={(e) => setLoggedWeight(Number(e.target.value))}
                  className="h-11 w-full rounded-xl border border-border bg-background px-3 text-sm tabular-nums"
                />
              </div>
              {logError && (
                <p role="alert" className="text-xs text-destructive">
                  {logError}
                </p>
              )}
              <button
                type="submit"
                disabled={saving}
                className="h-11 w-full rounded-xl bg-primary text-sm font-bold text-primary-foreground disabled:opacity-50"
              >
                Save completed set
              </button>
            </form>
          </DialogContent>
        </Dialog>
      ) : null}
      <AdaptWorkoutSheet
        open={adaptOpen}
        onOpenChange={setAdaptOpen}
        adaptation={adaptation}
        busy={adapting}
        onApply={async (next) => {
          await onAdapt(next);
          setAdaptOpen(false);
        }}
      />
    </div>
  );
}

function AdaptWorkoutSheet({
  open,
  onOpenChange,
  adaptation,
  onApply,
  busy,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  adaptation: Adaptation;
  onApply: (adaptation: Adaptation) => Promise<void>;
  busy: boolean;
}) {
  const [aiError, setAIError] = useState("");
  const [time, setTime] = useState(adaptation.time);
  const [equipment, setEquipment] = useState(adaptation.equipment);
  const [energy, setEnergy] = useState(adaptation.energy);
  const [note, setNote] = useState(adaptation.note);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bottom-0 top-auto max-h-[92vh] w-full max-w-xl translate-y-0 gap-0 overflow-y-auto rounded-b-none rounded-t-3xl border-border bg-card p-5 pb-7 data-[state=open]:slide-in-from-bottom-8 sm:bottom-auto sm:top-[50%] sm:translate-y-[-50%] sm:rounded-b-3xl sm:p-7">
        <div className="mx-auto mb-5 h-1 w-10 rounded-full bg-muted-foreground/30 sm:hidden" />
        <DialogHeader className="pr-8 text-left">
          <div className="mb-3 grid size-10 place-items-center rounded-xl bg-primary/10 text-primary">
            <Sparkles className="size-5" />
          </div>
          <DialogTitle className="text-2xl tracking-[-0.04em]">
            Make today work for you.
          </DialogTitle>
          <DialogDescription className="mt-2 leading-relaxed">
            Tune your session in a few taps. Your coach will see the adaptation.
          </DialogDescription>
        </DialogHeader>
        <div className="mt-6 space-y-5">
          <OptionGroup
            label="Time available"
            options={["15m", "30m", "45m"]}
            value={`${time}m`}
            onChange={(value) => setTime(Number.parseInt(value))}
          />
          <OptionGroup
            label="Equipment"
            options={["Bodyweight", "Hotel Dumbbells", "Full Gym"]}
            value={equipment}
            onChange={setEquipment}
          />
          <OptionGroup
            label="Energy level"
            options={["Low", "Medium", "High"]}
            value={energy}
            onChange={setEnergy}
          />
          <div>
            <div className="mb-2.5 flex items-center justify-between">
              <label htmlFor="adaptation-note" className="text-xs font-semibold">
                Anything your coach should know?{" "}
                <span className="font-normal text-muted-foreground">Optional</span>
              </label>
              <span className="text-[10px] text-muted-foreground tabular-nums">
                {note.length}/120
              </span>
            </div>
            <Textarea
              id="adaptation-note"
              value={note}
              maxLength={120}
              onChange={(event) => setNote(event.target.value)}
              placeholder="e.g. Tight hips after a long flight"
              className="min-h-20 resize-none rounded-xl border-border bg-background/50 text-sm"
            />
          </div>
        </div>
        <button
          type="button"
          disabled={busy}
          onClick={async () => {
            setAIError("");
            try {
              await onApply({ time, equipment, energy, note });
            } catch (e) {
              setAIError(e instanceof Error ? e.message : "Please try again.");
            }
          }}
          className="mt-6 inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-primary text-sm font-bold text-primary-foreground transition-opacity hover:opacity-90"
        >
          <Sparkles className="size-4" />
          {busy ? "Gemini is adapting your workout…" : "Adapt my workout"}
        </button>
        {busy && (
          <p role="status" className="mt-3 text-xs text-primary">
            Checking movement patterns, equipment and your time cap…
          </p>
        )}
        {aiError && (
          <p role="alert" className="mt-3 text-xs text-destructive">
            {aiError}
          </p>
        )}
        <p className="mt-3 text-center text-[10px] text-muted-foreground">
          Your original plan stays available with your coach.
        </p>
      </DialogContent>
    </Dialog>
  );
}

function OptionGroup({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: string[];
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <div role="group" aria-label={label}>
      <p className="mb-2.5 text-xs font-semibold">{label}</p>
      <div className="flex flex-wrap gap-2">
        {options.map((option) => (
          <button
            key={option}
            type="button"
            aria-pressed={value === option}
            onClick={() => onChange(option)}
            className={cn(
              "min-h-10 rounded-full border px-4 text-xs font-medium transition-all",
              value === option
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border bg-background/50 text-muted-foreground hover:border-primary/30 hover:text-foreground",
            )}
          >
            {option}
          </button>
        ))}
      </div>
    </div>
  );
}

export function VideoDemoDialog({
  exercise,
  onClose,
}: {
  exercise: Exercise | null;
  onClose: () => void;
}) {
  if (!exercise) return null;
  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-3xl gap-0 overflow-hidden rounded-2xl border-border bg-card p-0">
        <DialogHeader className="p-5 pr-12 text-left sm:p-6 sm:pr-12">
          <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-primary">
            Movement demonstration
          </p>
          <DialogTitle className="mt-1 text-xl tracking-tight">{exercise.name}</DialogTitle>
          <DialogDescription>
            {exercise.focus} · {exercise.reps}
          </DialogDescription>
        </DialogHeader>
        <div className="aspect-video w-full bg-surface-deep">
          {exercise.youtubeId ? (
            <iframe
              className="h-full w-full"
              src={`https://www.youtube-nocookie.com/embed/${exercise.youtubeId}?autoplay=1&rel=0`}
              title={`${exercise.name} demonstration`}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
            />
          ) : (
            <p className="grid h-full place-items-center p-8 text-center text-sm text-muted-foreground">
              No verified video for this adapted movement. Follow the coaching cue or ask your coach
              for a demonstration.
            </p>
          )}
        </div>
        <div className="flex items-center justify-between gap-4 p-4 text-[10px] text-muted-foreground sm:px-6">
          <span>Watch the full movement before your first set.</span>
          <span className="shrink-0 tabular-nums">
            {exercise.sets} sets · {exercise.rest}
          </span>
        </div>
      </DialogContent>
    </Dialog>
  );
}
