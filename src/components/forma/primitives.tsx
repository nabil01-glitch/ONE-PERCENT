import { Activity, ArrowLeftRight } from "lucide-react";
import { cn } from "@/lib/utils";

export function Brand({ compact = false }: { compact?: boolean }) {
  return (
    <div className="flex items-center gap-3" aria-label="ONE PERCENT Performance Club">
      <div className="relative grid size-9 place-items-center rounded-xl border border-primary/30 bg-primary text-primary-foreground shadow-[0_0_30px_var(--volt-soft)]">
        <Activity className="size-5" strokeWidth={2.4} aria-hidden="true" />
      </div>
      <div className={cn(compact && "hidden sm:block")}>
        <div className="text-[15px] font-bold tracking-[0.18em]">ONE PERCENT</div>
        <div className="mt-0.5 text-[8px] font-medium tracking-[0.22em] text-muted-foreground">
          PERFORMANCE CLUB
        </div>
      </div>
    </div>
  );
}

export function ViewSwitch({ view, onSwitch }: { view: "client" | "coach"; onSwitch: () => void }) {
  return (
    <button
      type="button"
      onClick={onSwitch}
      className="group flex h-9 items-center gap-2 rounded-full border border-border bg-card/70 px-3.5 text-xs font-medium text-muted-foreground transition-all hover:border-primary/30 hover:text-foreground"
      aria-label={view === "client" ? "Switch to Coach View" : "Switch to Client View"}
    >
      <ArrowLeftRight
        className="size-3.5 transition-transform group-hover:rotate-180"
        aria-hidden="true"
      />
      <span>{view === "client" ? "Coach view" : "Client view"}</span>
    </button>
  );
}

export function ProgressRing({
  value,
  size = 84,
  stroke = 5,
  children,
  className,
  label,
}: {
  value: number;
  size?: number;
  stroke?: number;
  children: React.ReactNode;
  className?: string;
  label: string;
}) {
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.max(0, Math.min(100, value));
  return (
    <div
      className={cn("relative shrink-0", className)}
      style={{ width: size, height: size }}
      role="img"
      aria-label={label}
    >
      <svg width={size} height={size} className="-rotate-90" aria-hidden="true">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="var(--border)"
          strokeWidth={stroke}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="var(--primary)"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - clamped / 100)}
          className="transition-[stroke-dashoffset] duration-700"
        />
      </svg>
      <div className="absolute inset-0 grid place-items-center">{children}</div>
    </div>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  action,
}: {
  eyebrow?: string;
  title: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="mb-4 flex items-end justify-between gap-4">
      <div>
        {eyebrow ? (
          <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
            {eyebrow}
          </p>
        ) : null}
        <h2 className="text-lg font-semibold tracking-[-0.025em]">{title}</h2>
      </div>
      {action}
    </div>
  );
}
