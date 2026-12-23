import { useEffect, useRef, useState } from "react";
import { Check, ChevronRight, Pause, Play, RotateCcw, Sparkles } from "lucide-react";
import { ProgressRing, SectionHeading } from "@/components/forma/primitives";
import { formatTimer, recoverySessions, type RecoverySession } from "@/lib/forma-data";
import { cn } from "@/lib/utils";

const SEGMENT_ANGLE = 360 / recoverySessions.length;
const WHEEL_DURATION = 3800;

function polarPoint(angle: number, radius: number) {
  const radians = (angle * Math.PI) / 180;
  return { x: 200 + radius * Math.cos(radians), y: 200 + radius * Math.sin(radians) };
}

function segmentPath(index: number) {
  const startAngle = -90 - SEGMENT_ANGLE / 2 + index * SEGMENT_ANGLE;
  const endAngle = startAngle + SEGMENT_ANGLE;
  const start = polarPoint(startAngle, 184);
  const end = polarPoint(endAngle, 184);
  return `M 200 200 L ${start.x} ${start.y} A 184 184 0 0 1 ${end.x} ${end.y} Z`;
}

export function Recover({
  onComplete,
  readOnly = false,
}: {
  onComplete: (session: RecoverySession) => Promise<void>;
  readOnly?: boolean;
}) {
  const [rotation, setRotation] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [selected, setSelected] = useState<RecoverySession | null>(null);
  const [secondsLeft, setSecondsLeft] = useState(900);
  const [timerRunning, setTimerRunning] = useState(false);
  const [completed, setCompleted] = useState(false);
  const spinTimeout = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (spinTimeout.current !== null) window.clearTimeout(spinTimeout.current);
    };
  }, []);

  useEffect(() => {
    setSecondsLeft(900);
    setTimerRunning(false);
    setCompleted(false);
  }, [selected]);

  useEffect(() => {
    if (!timerRunning) return;
    const interval = window.setInterval(() => {
      setSecondsLeft((current) => {
        if (current <= 1) {
          setTimerRunning(false);
          return 0;
        }
        return current - 1;
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [timerRunning]);

  function spin() {
    if (spinning) return;
    const nextIndex = Math.floor(Math.random() * recoverySessions.length);
    if (!recoverySessions[nextIndex]) return;
    const target = (360 - nextIndex * SEGMENT_ANGLE) % 360;
    const current = ((rotation % 360) + 360) % 360;
    const alignment = (target - current + 360) % 360;
    setSelected(null);
    setSpinning(true);
    setRotation((value) => value + 1800 + alignment);
    spinTimeout.current = window.setTimeout(() => {
      setSelected(recoverySessions[nextIndex] ?? null);
      setSpinning(false);
    }, WHEEL_DURATION);
  }

  async function completeRecovery() {
    if (!selected || completed || readOnly) return;
    try {
      await onComplete(selected);
      setCompleted(true);
      setTimerRunning(false);
    } catch {
      /* The parent displays the save error. */
    }
  }

  return (
    <div className="mx-auto w-full max-w-5xl px-4 pb-[calc(9rem_+_env(safe-area-inset-bottom))] pt-4 sm:px-6 sm:pt-7 lg:px-8">
      <header className="mx-auto max-w-xl text-center">
        <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-primary sm:mb-4">
          <Sparkles className="size-3" />
          15-minute recovery
        </div>
        <h1 className="text-3xl font-semibold leading-[1.1] tracking-[-0.05em] sm:text-5xl sm:leading-none">
          Recovery, without overthinking.
        </h1>
        <p className="mx-auto mt-3 max-w-md text-[13px] leading-5 text-muted-foreground sm:mt-4 sm:text-sm sm:leading-6">
          Give the wheel a spin. We’ll choose the right reset for your rest day—all you need is a
          little space.
        </p>
      </header>

      <section
        className="mt-4 flex flex-col items-center sm:mt-8"
        aria-label="Recovery session spinner"
      >
        <div className="relative w-full max-w-[min(320px,38dvh)] px-3 sm:max-w-[370px]">
          <div className="absolute inset-8 rounded-full bg-primary/5 blur-3xl" />
          <div className="absolute -top-1 left-1/2 z-20 -translate-x-1/2" aria-hidden="true">
            <svg width="34" height="42" viewBox="0 0 34 42">
              <path
                d="M17 38 L4 9 Q17 2 30 9 Z"
                fill="var(--primary)"
                stroke="var(--background)"
                strokeWidth="3"
                strokeLinejoin="round"
              />
              <circle cx="17" cy="11" r="3" fill="var(--primary-foreground)" />
            </svg>
          </div>
          <div
            className="relative aspect-square rounded-full border border-border bg-surface-deep shadow-[0_30px_100px_-30px_var(--volt-soft)]"
            style={{
              transform: `rotate(${rotation}deg)`,
              transition: `transform ${WHEEL_DURATION}ms cubic-bezier(0.12, 0.72, 0.12, 1)`,
            }}
            data-testid="recovery-wheel"
          >
            <svg viewBox="0 0 400 400" className="h-full w-full" aria-hidden="true">
              <circle
                cx="200"
                cy="200"
                r="190"
                fill="var(--surface-deep)"
                stroke="var(--border)"
                strokeWidth="2"
              />
              {recoverySessions.map((session, index) => {
                const middleAngle = -90 + index * SEGMENT_ANGLE;
                const label = polarPoint(middleAngle, 117);
                const isVolt = index % 2 === 0;
                const lines = session.shortName.split("\n");
                return (
                  <g key={session.id}>
                    <path
                      d={segmentPath(index)}
                      fill={isVolt ? "var(--wheel-light)" : "var(--wheel-dark)"}
                      stroke="var(--background)"
                      strokeWidth="2"
                    />
                    <text
                      x={label.x}
                      y={label.y}
                      transform={`rotate(${middleAngle + 90} ${label.x} ${label.y})`}
                      textAnchor="middle"
                      fill={isVolt ? "var(--primary-foreground)" : "var(--foreground)"}
                      fontSize="10.5"
                      fontWeight="650"
                      letterSpacing="0.25"
                    >
                      <tspan x={label.x} dy="-3">
                        {lines[0]}
                      </tspan>
                      <tspan x={label.x} dy="13">
                        {lines[1]}
                      </tspan>
                    </text>
                  </g>
                );
              })}
              <circle
                cx="200"
                cy="200"
                r="62"
                fill="var(--background)"
                stroke="var(--border)"
                strokeWidth="2"
              />
            </svg>
          </div>
          <div className="pointer-events-none absolute inset-0 z-10 grid place-items-center">
            <div className="grid size-[112px] place-items-center rounded-full border border-border bg-background text-center shadow-xl">
              <div>
                <Sparkles className="mx-auto mb-1.5 size-4 text-primary" />
                <div className="text-xl font-semibold tracking-[-0.04em] tabular-nums">15</div>
                <div className="text-[8px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                  Minutes
                </div>
              </div>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={spin}
          disabled={spinning}
          className="group mt-4 inline-flex h-12 min-w-56 items-center justify-center gap-2 rounded-2xl bg-primary px-7 text-sm font-bold text-primary-foreground transition-all hover:-translate-y-0.5 disabled:translate-y-0 disabled:opacity-65 sm:mt-7 sm:h-13"
        >
          <RotateCcw className={cn("size-4", spinning && "animate-spin")} />
          {spinning ? "Finding your reset…" : selected ? "Spin again" : "Spin the wheel"}
        </button>
        <p className="mt-2 text-[10px] text-muted-foreground sm:mt-3">
          8 guided sessions · No equipment needed
        </p>
      </section>

      {selected ? (
        <section className="animate-session-reveal mx-auto mt-10 max-w-3xl" aria-live="polite">
          <SectionHeading eyebrow="Your spin result" title="Today’s recovery session" />
          <div className="card-sheen overflow-hidden rounded-2xl border border-primary/20">
            <div className="grid gap-6 p-5 sm:grid-cols-[190px_minmax(0,1fr)] sm:p-7">
              <div className="flex flex-col items-center justify-center rounded-2xl border border-border bg-background/45 p-5">
                <ProgressRing
                  value={(secondsLeft / 900) * 100}
                  size={152}
                  stroke={6}
                  label={`${formatTimer(secondsLeft)} remaining`}
                >
                  <div className="text-center">
                    <div className="text-[32px] font-semibold tracking-[-0.05em] tabular-nums">
                      {formatTimer(secondsLeft)}
                    </div>
                    <div className="mt-1 text-[9px] font-medium uppercase tracking-[0.15em] text-muted-foreground">
                      {secondsLeft === 0 ? "Complete" : timerRunning ? "In progress" : "Ready"}
                    </div>
                  </div>
                </ProgressRing>
                <div className="mt-5 flex w-full gap-2">
                  <button
                    type="button"
                    onClick={() => setTimerRunning((value) => !value)}
                    disabled={secondsLeft === 0 || completed}
                    className="inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-xl bg-primary text-xs font-bold text-primary-foreground disabled:opacity-40"
                  >
                    {timerRunning ? (
                      <Pause className="size-3.5" />
                    ) : (
                      <Play className="size-3.5 fill-current" />
                    )}
                    {timerRunning ? "Pause" : secondsLeft < 900 ? "Resume" : "Start"}
                  </button>
                  <button
                    type="button"
                    aria-label="Reset recovery timer"
                    onClick={() => {
                      setSecondsLeft(900);
                      setTimerRunning(false);
                    }}
                    className="grid size-10 place-items-center rounded-xl border border-border bg-secondary text-muted-foreground transition-colors hover:text-foreground"
                  >
                    <RotateCcw className="size-3.5" />
                  </button>
                </div>
              </div>
              <div className="min-w-0">
                <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-primary">
                  Selected for you
                </p>
                <h2 className="mt-2 text-2xl font-semibold tracking-[-0.04em]">{selected.name}</h2>
                <p className="mt-3 text-xs leading-6 text-muted-foreground">
                  {selected.description}
                </p>
                <div className="mt-5 space-y-3">
                  {selected.cues.map((cue, index) => (
                    <div
                      key={cue.title}
                      className="grid grid-cols-[26px_minmax(0,1fr)_auto] items-start gap-3"
                    >
                      <span className="grid size-6 place-items-center rounded-full border border-border bg-secondary text-[9px] font-semibold text-primary tabular-nums">
                        {index + 1}
                      </span>
                      <div className="min-w-0">
                        <p className="text-xs font-semibold">{cue.title}</p>
                        <p className="mt-0.5 text-[11px] leading-5 text-muted-foreground">
                          {cue.detail}
                        </p>
                      </div>
                      <span className="text-[10px] text-muted-foreground tabular-nums">
                        {cue.duration}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            <div className="border-t border-border bg-background/25 p-4 sm:px-7">
              <button
                type="button"
                onClick={completeRecovery}
                disabled={completed || readOnly}
                className={cn(
                  "inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl text-sm font-bold transition-colors",
                  completed
                    ? "bg-primary/15 text-primary"
                    : "bg-primary text-primary-foreground hover:opacity-90",
                )}
              >
                {completed ? <Check className="size-4" /> : <ChevronRight className="size-4" />}
                {completed ? "Recovery logged" : "Complete recovery"}
              </button>
            </div>
          </div>
        </section>
      ) : (
        <div className="mx-auto mt-10 grid max-w-2xl grid-cols-3 gap-3 border-t border-border pt-6 text-center">
          {["Spin", "Move for 15 min", "Log your reset"].map((step, index) => (
            <div key={step}>
              <span className="mx-auto mb-2 grid size-6 place-items-center rounded-full bg-secondary text-[9px] font-semibold text-primary tabular-nums">
                0{index + 1}
              </span>
              <p className="text-[10px] text-muted-foreground sm:text-xs">{step}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
