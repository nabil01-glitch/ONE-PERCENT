import { Activity, CalendarDays, Check, Dumbbell, Flame, Leaf, TrendingUp } from "lucide-react";
import { ProgressRing, SectionHeading } from "@/components/forma/primitives";
import type { ActivityLog } from "@/lib/forma-data";
import { cn } from "@/lib/utils";

export function Profile({
  logs,
  name,
  streak,
  weeklyCompleted,
  weeklyAssigned,
  trainingSeconds,
  activityDates,
}: {
  logs: ActivityLog[];
  name: string;
  streak: number;
  weeklyCompleted: number;
  weeklyAssigned: number;
  trainingSeconds: number;
  activityDates: string[];
}) {
  const today = new Date();
  const monday = new Date(today);
  monday.setDate(today.getDate() - ((today.getDay() + 6) % 7));
  const week = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(monday);
    date.setDate(monday.getDate() + index);
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
    return {
      day: date.toLocaleDateString("en", { weekday: "narrow" }),
      date: date.getDate(),
      done: activityDates.includes(key),
      today: date.toDateString() === today.toDateString(),
    };
  });
  const consistency = weeklyAssigned
    ? Math.min(100, Math.round((weeklyCompleted / weeklyAssigned) * 100))
    : 0;
  return (
    <div className="mx-auto w-full max-w-5xl px-4 pb-[calc(9rem_+_env(safe-area-inset-bottom))] pt-7 sm:px-6 lg:px-8">
      <section className="flex items-center justify-between gap-4">
        <div>
          <p className="mb-2 text-[11px] font-medium uppercase tracking-[0.16em] text-muted-foreground">
            Your performance
          </p>
          <h1 className="text-3xl font-semibold tracking-[-0.05em] sm:text-4xl">
            Progress, compounded<span className="text-primary">.</span>
          </h1>
        </div>
        <div className="relative grid size-14 shrink-0 place-items-center rounded-2xl border border-primary/25 bg-primary/10 text-sm font-bold text-primary">
          {name
            .split(" ")
            .map((n) => n[0])
            .join("")
            .slice(0, 2)}
          <span className="absolute -bottom-1 -right-1 grid size-5 place-items-center rounded-full border-2 border-background bg-primary text-primary-foreground">
            <Check className="size-2.5" strokeWidth={3} />
          </span>
        </div>
      </section>

      <section className="mt-7 grid grid-cols-3 gap-2.5 sm:gap-4">
        <MetricCard
          icon={Dumbbell}
          value={String(logs.length)}
          label="Sessions"
          detail="Recent history"
        />
        <MetricCard
          icon={Flame}
          value={String(streak)}
          label="Day streak"
          detail="Current consistency"
        />
        <MetricCard
          icon={TrendingUp}
          value={`${(trainingSeconds / 3600).toFixed(1)}h`}
          label="Training"
          detail="Logged training"
        />
      </section>

      <div className="mt-6 grid items-start gap-5 md:grid-cols-[minmax(0,1.35fr)_minmax(260px,0.65fr)]">
        <div className="space-y-5">
          <section className="card-sheen rounded-2xl border border-border p-5 sm:p-6">
            <SectionHeading
              eyebrow={today.toLocaleDateString("en", { month: "long", year: "numeric" })}
              title="Your week"
              action={
                <span className="flex items-center gap-1.5 text-[10px] text-muted-foreground">
                  <CalendarDays className="size-3.5" />
                  This week
                </span>
              }
            />
            <div className="grid grid-cols-7 gap-1.5 sm:gap-3">
              {week.map((day) => (
                <div key={`${day.day}-${day.date}`} className="text-center">
                  <p
                    className={cn(
                      "mb-2 text-[9px] font-semibold",
                      day.today ? "text-primary" : "text-muted-foreground",
                    )}
                  >
                    {day.day}
                  </p>
                  <div
                    className={cn(
                      "mx-auto flex h-14 w-full max-w-12 flex-col items-center justify-center rounded-xl border tabular-nums sm:h-16",
                      day.today
                        ? "border-primary bg-primary text-primary-foreground"
                        : day.done
                          ? "border-border bg-secondary text-foreground"
                          : "border-border/60 bg-background/35 text-muted-foreground",
                    )}
                  >
                    <span className="text-xs font-semibold">{day.date}</span>
                    <span
                      className={cn(
                        "mt-1.5 size-1.5 rounded-full",
                        day.done
                          ? day.today
                            ? "bg-primary-foreground"
                            : "bg-primary"
                          : "bg-muted-foreground/20",
                      )}
                    />
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-5 flex items-center gap-2 rounded-xl bg-primary/5 p-3 text-[11px] text-muted-foreground">
              <Flame className="size-3.5 shrink-0 text-primary" />
              <span>
                <strong className="font-semibold text-foreground">{streak} days consistent.</strong>{" "}
                Every logged session adds to your momentum.
              </span>
            </div>
          </section>

          <section>
            <SectionHeading
              eyebrow="Your journal"
              title="Recent activity"
              action={
                <span className="text-[10px] text-muted-foreground tabular-nums">
                  {logs.length} entries
                </span>
              }
            />
            <div className="overflow-hidden rounded-2xl border border-border bg-card/60">
              {!logs.length && (
                <p className="p-6 text-center text-xs text-muted-foreground">
                  Your completed workouts and recovery sessions will appear here.
                </p>
              )}
              {logs.map((log, index) => (
                <article
                  key={log.id}
                  className={cn(
                    "flex items-center gap-3.5 p-4 sm:px-5",
                    index > 0 && "border-t border-border",
                  )}
                >
                  <div
                    className={cn(
                      "grid size-10 shrink-0 place-items-center rounded-xl",
                      log.type === "workout"
                        ? "bg-primary/10 text-primary"
                        : "bg-secondary text-muted-foreground",
                    )}
                  >
                    {log.type === "workout" ? (
                      <Dumbbell className="size-4" />
                    ) : (
                      <Leaf className="size-4" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="truncate text-sm font-semibold">{log.title}</h3>
                    <p className="mt-1 truncate text-[11px] text-muted-foreground">{log.detail}</p>
                  </div>
                  <time className="shrink-0 text-[10px] text-muted-foreground">{log.date}</time>
                </article>
              ))}
            </div>
          </section>
        </div>

        <aside className="space-y-5">
          <section className="card-sheen flex flex-col items-center rounded-2xl border border-border p-6 text-center">
            <p className="self-start text-[10px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
              Weekly consistency
            </p>
            <ProgressRing
              value={consistency}
              size={154}
              stroke={7}
              className="mt-5"
              label={`${consistency} percent weekly consistency`}
            >
              <div>
                <div className="text-3xl font-semibold tracking-[-0.05em] tabular-nums">
                  {consistency}
                  <span className="text-lg text-muted-foreground">%</span>
                </div>
                <div className="mt-1 text-[9px] uppercase tracking-[0.14em] text-muted-foreground">
                  {weeklyCompleted} of {weeklyAssigned} workouts
                </div>
              </div>
            </ProgressRing>
            <p className="mt-5 max-w-[220px] text-xs leading-5 text-muted-foreground">
              You’re building a routine that travels with you.
            </p>
            <div className="mt-5 w-full border-t border-border pt-4 text-left">
              <div className="flex justify-between text-[11px]">
                <span className="text-muted-foreground">Current plan</span>
                <span className="font-medium">This week</span>
              </div>
              <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-secondary">
                <div
                  className="h-full rounded-full bg-primary"
                  style={{ width: `${consistency}%` }}
                />
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-border bg-card/50 p-5">
            <Activity className="size-4 text-primary" />
            <h3 className="mt-3 text-sm font-semibold">Small wins. Real momentum.</h3>
            <p className="mt-2 text-xs leading-6 text-muted-foreground">
              You’ve logged {logs.filter((l) => l.type === "recovery").length} recovery sessions in
              your recent history. Small resets make a difference.
            </p>
          </section>
        </aside>
      </div>
    </div>
  );
}

function MetricCard({
  icon: Icon,
  value,
  label,
  detail,
}: {
  icon: typeof Dumbbell;
  value: string;
  label: string;
  detail: string;
}) {
  return (
    <div className="card-sheen rounded-2xl border border-border p-3.5 sm:p-5">
      <Icon className="size-4 text-primary" />
      <p className="mt-3 text-xl font-semibold tracking-[-0.04em] tabular-nums sm:text-2xl">
        {value}
      </p>
      <p className="mt-1 text-[10px] font-medium sm:text-xs">{label}</p>
      <p className="mt-1 hidden text-[9px] text-muted-foreground sm:block">{detail}</p>
    </div>
  );
}
