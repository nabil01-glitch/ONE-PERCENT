import { Activity, CalendarDays, Check, Dumbbell, Flame, Leaf, TrendingUp } from "lucide-react";
import { ProgressRing, SectionHeading } from "@/components/forma/primitives";
import type { ActivityLog } from "@/lib/forma-data";
import { cn } from "@/lib/utils";

const week = [
  { day: "M", date: 21, done: true },
  { day: "T", date: 22, done: true },
  { day: "W", date: 23, done: true, today: true },
  { day: "T", date: 24, done: false },
  { day: "F", date: 25, done: false },
  { day: "S", date: 26, done: false },
  { day: "S", date: 27, done: false },
];

export function Profile({ logs }: { logs: ActivityLog[] }) {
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
          AM
          <span className="absolute -bottom-1 -right-1 grid size-5 place-items-center rounded-full border-2 border-background bg-primary text-primary-foreground">
            <Check className="size-2.5" strokeWidth={3} />
          </span>
        </div>
      </section>

      <section className="mt-7 grid grid-cols-3 gap-2.5 sm:gap-4">
        <MetricCard icon={Dumbbell} value="18" label="Sessions" detail="This month" />
        <MetricCard icon={Flame} value="6" label="Day streak" detail="Personal best" />
        <MetricCard icon={TrendingUp} value="4.8h" label="Training" detail="+12% vs Nov" />
      </section>

      <div className="mt-6 grid items-start gap-5 md:grid-cols-[minmax(0,1.35fr)_minmax(260px,0.65fr)]">
        <div className="space-y-5">
          <section className="card-sheen rounded-2xl border border-border p-5 sm:p-6">
            <SectionHeading
              eyebrow="December 2026"
              title="Your week"
              action={
                <span className="flex items-center gap-1.5 text-[10px] text-muted-foreground">
                  <CalendarDays className="size-3.5" />
                  Week 52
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
                <strong className="font-semibold text-foreground">6 days consistent.</strong> One
                more session matches your best week.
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
              value={80}
              size={154}
              stroke={7}
              className="mt-5"
              label="80 percent weekly consistency"
            >
              <div>
                <div className="text-3xl font-semibold tracking-[-0.05em] tabular-nums">
                  80<span className="text-lg text-muted-foreground">%</span>
                </div>
                <div className="mt-1 text-[9px] uppercase tracking-[0.14em] text-muted-foreground">
                  4 of 5 workouts
                </div>
              </div>
            </ProgressRing>
            <p className="mt-5 max-w-[220px] text-xs leading-5 text-muted-foreground">
              You’re building a routine that travels with you.
            </p>
            <div className="mt-5 w-full border-t border-border pt-4 text-left">
              <div className="flex justify-between text-[11px]">
                <span className="text-muted-foreground">Current plan</span>
                <span className="font-medium">Week 4 of 8</span>
              </div>
              <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-secondary">
                <div className="h-full w-1/2 rounded-full bg-primary" />
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-border bg-card/50 p-5">
            <Activity className="size-4 text-primary" />
            <h3 className="mt-3 text-sm font-semibold">Small wins. Real momentum.</h3>
            <p className="mt-2 text-xs leading-6 text-muted-foreground">
              You’ve logged 2 recovery sessions this week. That’s your best recovery rhythm yet.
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
