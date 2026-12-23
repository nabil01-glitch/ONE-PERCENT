import { useState } from "react";
import {
  ArrowUpRight,
  Bot,
  Check,
  ChevronRight,
  CircleGauge,
  Clock3,
  Dumbbell,
  Link2,
  Plus,
  Sparkles,
  Trash2,
  Users,
  Youtube,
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
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ProgressRing, SectionHeading } from "@/components/forma/primitives";
import { clients, type Adaptation, type AssignedPlan, type PlanExercise } from "@/lib/forma-data";
import { cn } from "@/lib/utils";

export function CoachDashboard({
  latestAdaptation,
  assignedPlans,
  onAssignPlan,
}: {
  latestAdaptation: Adaptation;
  assignedPlans: AssignedPlan[];
  onAssignPlan: (plan: AssignedPlan) => void;
}) {
  const [builderOpen, setBuilderOpen] = useState(false);
  const averageAdherence = Math.round(
    clients.reduce((total, client) => total + client.adherence, 0) / clients.length,
  );

  return (
    <div className="mx-auto w-full max-w-7xl px-4 pb-16 pt-7 sm:px-6 lg:px-8">
      <header className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="mb-2 text-[11px] font-medium uppercase tracking-[0.16em] text-primary">
            Coach workspace
          </p>
          <h1 className="text-3xl font-semibold tracking-[-0.05em] sm:text-4xl">
            Good evening, Nabil<span className="text-primary">.</span>
          </h1>
          <p className="mt-3 text-sm text-muted-foreground">
            Two clients are moving well. Here’s what needs your attention.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setBuilderOpen(true)}
          className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-primary px-5 text-sm font-bold text-primary-foreground transition-transform hover:-translate-y-0.5"
        >
          <Plus className="size-4" />
          New workout plan
        </button>
      </header>

      <section className="mt-7 grid grid-cols-3 gap-2.5 sm:gap-4">
        <CoachMetric icon={Users} value="2" label="Active clients" note="Both on track" />
        <CoachMetric
          icon={CircleGauge}
          value={`${averageAdherence}%`}
          label="Avg. adherence"
          note="+6% this week"
        />
        <CoachMetric icon={Sparkles} value="3" label="AI adaptations" note="Across 2 clients" />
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

          <div className="space-y-3 lg:hidden">
            {clients.map((client) => (
              <ClientMobileCard
                key={client.id}
                client={client}
                latestAdaptation={latestAdaptation}
              />
            ))}
          </div>

          <div className="hidden overflow-x-auto lg:block">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-border text-[9px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                  <th className="pb-3 pr-4">Client</th>
                  <th className="pb-3 pr-4">Adherence</th>
                  <th className="pb-3 pr-4">Current plan</th>
                  <th className="pb-3 pr-4">Latest adaptation</th>
                  <th className="pb-3">Last active</th>
                </tr>
              </thead>
              <tbody>
                {clients.map((client) => {
                  const adaptation =
                    client.id === "alex"
                      ? `${latestAdaptation.time}m · ${latestAdaptation.equipment} · ${latestAdaptation.energy} energy`
                      : client.adaptation;
                  return (
                    <tr key={client.id} className="border-b border-border last:border-0">
                      <td className="py-5 pr-4">
                        <div className="flex items-center gap-3">
                          <div className="grid size-9 shrink-0 place-items-center rounded-xl bg-secondary text-[10px] font-bold text-primary">
                            {client.initials}
                          </div>
                          <div className="min-w-0">
                            <p className="whitespace-nowrap text-xs font-semibold">{client.name}</p>
                            <p className="mt-1 max-w-40 truncate text-[10px] text-muted-foreground">
                              {client.context}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="py-5 pr-4">
                        <div className="flex items-center gap-2">
                          <div className="h-1.5 w-14 overflow-hidden rounded-full bg-secondary">
                            <div
                              className="h-full rounded-full bg-primary"
                              style={{ width: `${client.adherence}%` }}
                            />
                          </div>
                          <span className="text-xs font-semibold tabular-nums">
                            {client.adherence}%
                          </span>
                        </div>
                      </td>
                      <td className="max-w-36 py-5 pr-4">
                        <p className="truncate text-[11px]">{client.plan}</p>
                      </td>
                      <td className="max-w-44 py-5 pr-4">
                        <span className="inline-flex rounded-full bg-primary/10 px-2 py-1 text-[8px] font-bold uppercase tracking-[0.1em] text-primary">
                          AI adapted
                        </span>
                        <p className="mt-1.5 truncate text-[10px] text-muted-foreground">
                          {adaptation}
                        </p>
                      </td>
                      <td className="whitespace-nowrap py-5 text-[10px] text-muted-foreground">
                        {client.lastWorkout}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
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
                Sample insight
              </span>
            </div>
            <p className="mt-5 text-[10px] font-bold uppercase tracking-[0.17em] opacity-60">
              AI weekly brief
            </p>
            <h2 className="mt-2 text-2xl font-semibold leading-tight tracking-[-0.04em]">
              Consistency is climbing. Keep the next step small.
            </h2>
            <div className="mt-6 space-y-5">
              <BriefItem
                name="Alex"
                text="Adherence is up 8% despite three travel days. The 30-minute adaptations are working—keep that option available."
              />
              <BriefItem
                name="Maya"
                text="Five sessions completed with strong recovery scores. A 2.5 kg lower-body progression is appropriate next week."
              />
              <BriefItem
                name="Team"
                text="Recovery spins are up 20%. Keep two guided resets in each weekly rhythm."
              />
            </div>
            <div className="mt-6 border-t border-primary-foreground/15 pt-4 text-[10px] leading-5 opacity-65">
              Generated from sample adherence, adaptation, and recovery data for this preview.
            </div>
          </div>
        </aside>
      </div>

      <section className="mt-7">
        <SectionHeading
          eyebrow="Programming"
          title="Assigned workout plans"
          action={
            <span className="text-[10px] text-muted-foreground tabular-nums">
              {assignedPlans.length} plans
            </span>
          }
        />
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {assignedPlans.map((plan) => (
            <article
              key={plan.id}
              className="card-sheen group rounded-2xl border border-border p-5"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="grid size-10 place-items-center rounded-xl bg-primary/10 text-primary">
                  <Dumbbell className="size-4" />
                </div>
                <span className="rounded-full bg-secondary px-2.5 py-1 text-[9px] font-medium text-muted-foreground">
                  {plan.created}
                </span>
              </div>
              <h3 className="mt-4 text-base font-semibold tracking-[-0.025em]">{plan.name}</h3>
              <p className="mt-1.5 text-[11px] text-muted-foreground">
                Assigned to <span className="text-foreground">{plan.client}</span>
              </p>
              <div className="mt-5 flex items-center justify-between border-t border-border pt-4">
                <span className="text-[10px] text-muted-foreground tabular-nums">
                  {plan.exercises} exercises
                </span>
                <span className="flex items-center gap-1.5 text-[10px] font-medium text-primary">
                  <Youtube className="size-3.5" />
                  Video linked
                </span>
              </div>
              {plan.items.length > 0 ? (
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {plan.items.slice(0, 3).map((item) => (
                    <span
                      key={item.id}
                      className="rounded-md bg-secondary px-2 py-1 text-[9px] text-muted-foreground"
                    >
                      {item.name}
                    </span>
                  ))}
                  {plan.items.length > 3 ? (
                    <span className="rounded-md bg-secondary px-2 py-1 text-[9px] text-muted-foreground">
                      +{plan.items.length - 3}
                    </span>
                  ) : null}
                </div>
              ) : null}
            </article>
          ))}
        </div>
      </section>

      <WorkoutBuilder
        open={builderOpen}
        onOpenChange={setBuilderOpen}
        onSave={(plan) => {
          onAssignPlan(plan);
          setBuilderOpen(false);
        }}
      />
    </div>
  );
}

function CoachMetric({
  icon: Icon,
  value,
  label,
  note,
}: {
  icon: typeof Users;
  value: string;
  label: string;
  note: string;
}) {
  return (
    <div className="card-sheen rounded-2xl border border-border p-3.5 sm:p-5">
      <div className="flex items-center justify-between">
        <Icon className="size-4 text-primary" />
        <ArrowUpRight className="hidden size-3.5 text-muted-foreground sm:block" />
      </div>
      <p className="mt-3 text-xl font-semibold tracking-[-0.04em] tabular-nums sm:text-3xl">
        {value}
      </p>
      <p className="mt-1 text-[10px] font-medium sm:text-xs">{label}</p>
      <p className="mt-1 hidden text-[9px] text-muted-foreground sm:block">{note}</p>
    </div>
  );
}

function ClientMobileCard({
  client,
  latestAdaptation,
}: {
  client: (typeof clients)[number];
  latestAdaptation: Adaptation;
}) {
  const adaptation =
    client.id === "alex"
      ? `${latestAdaptation.time}m · ${latestAdaptation.equipment} · ${latestAdaptation.energy} energy`
      : client.adaptation;
  return (
    <article className="rounded-2xl border border-border bg-background/35 p-4">
      <div className="flex items-start gap-3">
        <div className="grid size-10 shrink-0 place-items-center rounded-xl bg-secondary text-[10px] font-bold text-primary">
          {client.initials}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <h3 className="truncate text-sm font-semibold">{client.name}</h3>
            <span className="text-sm font-semibold text-primary tabular-nums">
              {client.adherence}%
            </span>
          </div>
          <p className="mt-1 truncate text-[10px] text-muted-foreground">{client.context}</p>
        </div>
      </div>
      <div className="mt-3 h-1 overflow-hidden rounded-full bg-secondary">
        <div className="h-full rounded-full bg-primary" style={{ width: `${client.adherence}%` }} />
      </div>
      <div className="mt-4 rounded-xl bg-card p-3">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-2 py-1 text-[8px] font-bold uppercase tracking-[0.1em] text-primary">
            <Sparkles className="size-2.5" />
            AI adapted
          </span>
          <span className="text-[9px] text-muted-foreground">{client.adaptedAt}</span>
        </div>
        <p className="mt-2 text-[10px] text-muted-foreground">{adaptation}</p>
      </div>
      <div className="mt-3 flex items-center justify-between text-[10px]">
        <span className="truncate pr-2 text-muted-foreground">{client.plan}</span>
        <span className="shrink-0">{client.status}</span>
      </div>
    </article>
  );
}

function BriefItem({ name, text }: { name: string; text: string }) {
  return (
    <div className="grid grid-cols-[28px_minmax(0,1fr)] gap-3">
      <span className="grid size-7 place-items-center rounded-full border border-primary-foreground/20 text-[9px] font-bold">
        {name.slice(0, 1)}
      </span>
      <p className="text-[11px] leading-5 opacity-80">
        <strong className="font-bold">{name} · </strong>
        {text}
      </p>
    </div>
  );
}

function WorkoutBuilder({
  open,
  onOpenChange,
  onSave,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (plan: AssignedPlan) => void;
}) {
  const [name, setName] = useState("Travel Strength · Full Body");
  const [clientId, setClientId] = useState("alex");
  const [error, setError] = useState("");
  const [items, setItems] = useState<PlanExercise[]>([
    {
      id: "exercise-1",
      name: "Goblet Squat",
      sets: 3,
      reps: "10 reps",
      rest: "60s",
      youtubeUrl: "https://www.youtube.com/watch?v=MeIiIdhvXT4",
    },
  ]);

  function updateItem(id: string, field: keyof Omit<PlanExercise, "id">, value: string | number) {
    setItems((current) =>
      current.map((item) => (item.id === id ? { ...item, [field]: value } : item)),
    );
  }

  function addExercise() {
    setItems((current) => [
      ...current,
      {
        id: `exercise-${Date.now()}`,
        name: "",
        sets: 3,
        reps: "10 reps",
        rest: "60s",
        youtubeUrl: "",
      },
    ]);
  }

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const selectedClient = clients.find((client) => client.id === clientId);
    if (!name.trim() || !selectedClient) {
      setError("Add a plan name and choose a client.");
      return;
    }
    if (items.some((item) => !item.name.trim() || !item.youtubeUrl.trim())) {
      setError("Every exercise needs a name and a YouTube URL.");
      return;
    }
    const invalidUrl = items.some((item) => {
      try {
        const url = new URL(item.youtubeUrl);
        return (
          url.protocol !== "https:" ||
          (!url.hostname.includes("youtube.com") && url.hostname !== "youtu.be")
        );
      } catch {
        return true;
      }
    });
    if (invalidUrl) {
      setError("Use a full https:// YouTube or youtu.be link for each exercise.");
      return;
    }
    onSave({
      id: `plan-${Date.now()}`,
      name: name.trim(),
      client: selectedClient.name,
      exercises: items.length,
      created: "Assigned just now",
      items,
    });
    toast.success("Workout plan assigned", {
      description: `${name} is now assigned to ${selectedClient.name}.`,
    });
    setError("");
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[92vh] max-w-3xl gap-0 overflow-y-auto rounded-2xl border-border bg-card p-5 sm:p-7">
        <DialogHeader className="pr-8 text-left">
          <div className="mb-3 grid size-10 place-items-center rounded-xl bg-primary/10 text-primary">
            <Dumbbell className="size-5" />
          </div>
          <DialogTitle className="text-2xl tracking-[-0.04em]">Build a workout plan</DialogTitle>
          <DialogDescription className="mt-2">
            Create the session, link clear video demos, and assign it to a client.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="mt-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="plan-name" className="mb-2 block text-xs font-semibold">
                Plan name
              </label>
              <Input
                id="plan-name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                className="h-11 rounded-xl border-border bg-background/50"
              />
            </div>
            <div>
              <label htmlFor="assign-client" className="mb-2 block text-xs font-semibold">
                Assign to
              </label>
              <Select value={clientId} onValueChange={setClientId}>
                <SelectTrigger
                  id="assign-client"
                  className="h-11 rounded-xl border-border bg-background/50"
                >
                  <SelectValue placeholder="Choose a client" />
                </SelectTrigger>
                <SelectContent className="rounded-xl border-border bg-popover">
                  {clients.map((client) => (
                    <SelectItem key={client.id} value={client.id} className="rounded-lg">
                      {client.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="mt-6 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold">Exercises</h3>
              <p className="mt-1 text-[10px] text-muted-foreground tabular-nums">
                {items.length} in this plan
              </p>
            </div>
            <button
              type="button"
              onClick={addExercise}
              className="inline-flex h-9 items-center gap-1.5 rounded-full border border-primary/25 bg-primary/10 px-3 text-[11px] font-semibold text-primary"
            >
              <Plus className="size-3.5" />
              Add exercise
            </button>
          </div>

          <div className="mt-4 space-y-4">
            {items.map((item, index) => (
              <fieldset
                key={item.id}
                className="rounded-2xl border border-border bg-background/35 p-4"
              >
                <div className="mb-4 flex items-center justify-between">
                  <legend className="text-[10px] font-semibold uppercase tracking-[0.14em] text-primary tabular-nums">
                    Exercise {String(index + 1).padStart(2, "0")}
                  </legend>
                  <button
                    type="button"
                    aria-label={`Remove exercise ${index + 1}`}
                    disabled={items.length === 1}
                    onClick={() =>
                      setItems((current) => current.filter((exercise) => exercise.id !== item.id))
                    }
                    className="grid size-8 place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground disabled:opacity-25"
                  >
                    <Trash2 className="size-3.5" />
                  </button>
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <label
                      htmlFor={`${item.id}-name`}
                      className="mb-1.5 block text-[10px] font-medium text-muted-foreground"
                    >
                      Exercise name
                    </label>
                    <Input
                      id={`${item.id}-name`}
                      value={item.name}
                      onChange={(event) => updateItem(item.id, "name", event.target.value)}
                      placeholder="e.g. Bulgarian Split Squat"
                      className="h-10 rounded-xl border-border bg-card"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor={`${item.id}-sets`}
                      className="mb-1.5 block text-[10px] font-medium text-muted-foreground"
                    >
                      Sets
                    </label>
                    <Input
                      id={`${item.id}-sets`}
                      type="number"
                      min={1}
                      max={10}
                      value={item.sets}
                      onChange={(event) => updateItem(item.id, "sets", Number(event.target.value))}
                      className="h-10 rounded-xl border-border bg-card tabular-nums"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor={`${item.id}-reps`}
                      className="mb-1.5 block text-[10px] font-medium text-muted-foreground"
                    >
                      Reps
                    </label>
                    <Input
                      id={`${item.id}-reps`}
                      value={item.reps}
                      onChange={(event) => updateItem(item.id, "reps", event.target.value)}
                      className="h-10 rounded-xl border-border bg-card"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor={`${item.id}-rest`}
                      className="mb-1.5 block text-[10px] font-medium text-muted-foreground"
                    >
                      Rest
                    </label>
                    <Input
                      id={`${item.id}-rest`}
                      value={item.rest}
                      onChange={(event) => updateItem(item.id, "rest", event.target.value)}
                      className="h-10 rounded-xl border-border bg-card"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label
                      htmlFor={`${item.id}-youtube`}
                      className="mb-1.5 block text-[10px] font-medium text-muted-foreground"
                    >
                      YouTube demonstration URL
                    </label>
                    <div className="relative">
                      <Link2 className="pointer-events-none absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
                      <Input
                        id={`${item.id}-youtube`}
                        type="url"
                        value={item.youtubeUrl}
                        onChange={(event) => updateItem(item.id, "youtubeUrl", event.target.value)}
                        placeholder="https://www.youtube.com/watch?v=…"
                        className="h-10 rounded-xl border-border bg-card pl-9 text-xs"
                      />
                    </div>
                  </div>
                </div>
              </fieldset>
            ))}
          </div>

          {error ? (
            <p
              role="alert"
              className="mt-4 rounded-xl border border-destructive/30 bg-destructive/10 p-3 text-xs text-destructive"
            >
              {error}
            </p>
          ) : null}
          <div className="mt-6 flex flex-col-reverse gap-2 border-t border-border pt-5 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={() => onOpenChange(false)}
              className="h-11 rounded-xl border border-border px-5 text-sm font-medium text-muted-foreground"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-primary px-5 text-sm font-bold text-primary-foreground"
            >
              <Check className="size-4" />
              Save & assign plan
            </button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
