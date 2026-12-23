import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Home, RotateCcw, UserRound } from "lucide-react";
import { z } from "zod";
import { toast } from "sonner";
import { Brand, ViewSwitch } from "@/components/forma/primitives";
import { ClientToday, VideoDemoDialog } from "@/components/forma/client-today";
import { Recover } from "@/components/forma/recover";
import { Profile } from "@/components/forma/profile";
import { CoachDashboard } from "@/components/forma/coach-dashboard";
import { cn } from "@/lib/utils";
import {
  countCompletedSets,
  initialLogs,
  toggleExerciseSet,
  type ActivityLog,
  type Adaptation,
  type AssignedPlan,
  type Exercise,
  type RecoverySession,
} from "@/lib/forma-data";

export const Route = createFileRoute("/")({
  validateSearch: z.object({
    view: z.string().optional(),
    tab: z.string().optional(),
  }),
  head: () => ({
    meta: [
      { title: "ONE PERCENT — Personal Performance Coaching" },
      {
        name: "description",
        content:
          "Adaptive training, guided recovery, and personal coaching in one refined performance experience.",
      },
      { property: "og:title", content: "ONE PERCENT — Personal Performance Coaching" },
      {
        property: "og:description",
        content:
          "Adaptive training, guided recovery, and personal coaching in one refined performance experience.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const initialPlans: AssignedPlan[] = [
  {
    id: "plan-travel",
    name: "Travel Strength · Full Body",
    client: "Alex Morgan",
    exercises: 4,
    created: "Assigned Monday",
    items: [],
  },
  {
    id: "plan-foundation",
    name: "Strength Foundation · Week 6",
    client: "Maya Rodriguez",
    exercises: 6,
    created: "Assigned 18 Dec",
    items: [],
  },
];

function Index() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const view = search.view === "coach" ? "coach" : "client";
  const activeTab = search.tab === "recover" || search.tab === "profile" ? search.tab : "today";
  const [completedSets, setCompletedSets] = useState<Record<string, number[]>>({});
  const [adaptation, setAdaptation] = useState<Adaptation>({
    time: 45,
    equipment: "Hotel Dumbbells",
    energy: "Medium",
    note: "",
  });
  const [selectedExercise, setSelectedExercise] = useState<Exercise | null>(null);
  const [logs, setLogs] = useState<ActivityLog[]>(initialLogs);
  const [assignedPlans, setAssignedPlans] = useState<AssignedPlan[]>(initialPlans);

  function switchView() {
    void navigate({
      to: ".",
      search: (previous) => ({
        ...previous,
        view: view === "client" ? "coach" : "client",
        tab: activeTab,
      }),
    });
  }

  function changeTab(tab: "today" | "recover" | "profile") {
    void navigate({
      to: ".",
      search: (previous) => ({ ...previous, view: "client", tab }),
    });
  }

  function adaptWorkout(next: Adaptation) {
    setAdaptation(next);
    toast.success("Workout adapted", {
      description: `${next.time} minutes · ${next.equipment} · ${next.energy} energy`,
    });
  }

  function completeWorkout() {
    const completed = countCompletedSets(completedSets);
    setLogs((current) => [
      {
        id: `workout-${Date.now()}`,
        title: "Travel Strength · Full Body",
        detail: `${adaptation.time} min · ${completed} sets completed`,
        date: "Today, just now",
        type: "workout",
      },
      ...current,
    ]);
    toast.success("Workout complete. Strong work.", {
      description: "Your session has been added to your history.",
    });
  }

  function completeRecovery(session: RecoverySession) {
    setLogs((current) => [
      {
        id: `recovery-${Date.now()}`,
        title: session.name,
        detail: "15 min · Recovery spin",
        date: "Today, just now",
        type: "recovery",
      },
      ...current,
    ]);
    toast.success("Recovery logged", {
      description: `${session.name} has been added to your history.`,
    });
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-40 border-b border-border/70 bg-background/80 backdrop-blur-xl">
        <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Brand />
          <div className="flex items-center gap-3">
            {view === "coach" ? (
              <span className="hidden items-center gap-1.5 text-[10px] text-muted-foreground sm:flex">
                <span className="size-1.5 rounded-full bg-primary" />
                Coach preview
              </span>
            ) : null}
            <ViewSwitch view={view} onSwitch={switchView} />
          </div>
        </div>
      </header>

      <main>
        {view === "coach" ? (
          <CoachDashboard
            latestAdaptation={adaptation}
            assignedPlans={assignedPlans}
            onAssignPlan={(plan) => setAssignedPlans((current) => [plan, ...current])}
          />
        ) : (
          <>
            {activeTab === "today" ? (
              <ClientToday
                completedSets={completedSets}
                duration={adaptation.time}
                adaptation={adaptation}
                onToggleSet={(exerciseId, setNumber) =>
                  setCompletedSets((current) => toggleExerciseSet(current, exerciseId, setNumber))
                }
                onAdapt={adaptWorkout}
                onOpenVideo={setSelectedExercise}
                onCompleteWorkout={completeWorkout}
                onOpenRecovery={() => changeTab("recover")}
              />
            ) : null}
            {activeTab === "recover" ? <Recover onComplete={completeRecovery} /> : null}
            {activeTab === "profile" ? <Profile logs={logs} /> : null}
          </>
        )}
      </main>

      {view === "client" ? (
        <nav
          aria-label="Client navigation"
          className="fixed inset-x-0 bottom-3 z-40 px-4 sm:bottom-5"
        >
          <div className="glass-nav mx-auto grid max-w-sm grid-cols-3 gap-1 rounded-2xl border border-border p-1.5">
            <ClientNavButton
              icon={Home}
              label="Today"
              active={activeTab === "today"}
              onClick={() => changeTab("today")}
            />
            <ClientNavButton
              icon={RotateCcw}
              label="Recover"
              active={activeTab === "recover"}
              onClick={() => changeTab("recover")}
            />
            <ClientNavButton
              icon={UserRound}
              label="Profile"
              active={activeTab === "profile"}
              onClick={() => changeTab("profile")}
            />
          </div>
        </nav>
      ) : null}

      <VideoDemoDialog exercise={selectedExercise} onClose={() => setSelectedExercise(null)} />
    </div>
  );
}

function ClientNavButton({
  icon: Icon,
  label,
  active,
  onClick,
}: {
  icon: typeof Home;
  label: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-current={active ? "page" : undefined}
      className={cn(
        "flex h-14 flex-col items-center justify-center gap-1.5 rounded-xl text-[10px] font-semibold transition-all",
        active
          ? "bg-primary text-primary-foreground"
          : "text-muted-foreground hover:bg-secondary/70 hover:text-foreground",
      )}
    >
      <Icon className="size-[18px]" strokeWidth={active ? 2.4 : 1.8} />
      {label}
    </button>
  );
}
