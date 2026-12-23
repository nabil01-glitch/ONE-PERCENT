import heroImage from "@/assets/forma-hero-deadlift.jpg.asset.json";
import squatImage from "@/assets/forma-goblet-squat.jpg.asset.json";
import pushupImage from "@/assets/forma-tempo-pushup.jpg.asset.json";
import rowImage from "@/assets/forma-one-arm-row.jpg.asset.json";

export type Exercise = {
  id: string;
  name: string;
  focus: string;
  sets: number;
  reps: string;
  rest: string;
  youtubeId: string;
  image: string;
};

export type Adaptation = {
  time: number;
  equipment: string;
  energy: string;
  note: string;
};

export type ActivityLog = {
  id: string;
  title: string;
  detail: string;
  date: string;
  type: "workout" | "recovery";
};

export type PlanExercise = {
  id: string;
  name: string;
  sets: number;
  reps: string;
  rest: string;
  youtubeUrl: string;
};

export type AssignedPlan = {
  id: string;
  name: string;
  client: string;
  exercises: number;
  created: string;
  items: PlanExercise[];
};

export const exercises: Exercise[] = [
  {
    id: "goblet-squat",
    name: "Goblet Squat",
    focus: "Lower body · Controlled tempo",
    sets: 3,
    reps: "10 reps",
    rest: "60s rest",
    youtubeId: "MeIiIdhvXT4",
    image: squatImage.url,
  },
  {
    id: "tempo-push-up",
    name: "Tempo Push-Up",
    focus: "Chest & triceps · 3 sec down",
    sets: 3,
    reps: "8 reps",
    rest: "45s rest",
    youtubeId: "IODxDxX7oi4",
    image: pushupImage.url,
  },
  {
    id: "one-arm-row",
    name: "One-Arm Dumbbell Row",
    focus: "Back · 1 sec pause at top",
    sets: 3,
    reps: "10 / side",
    rest: "60s rest",
    youtubeId: "roCP6wCXPqo",
    image: rowImage.url,
  },
  {
    id: "romanian-deadlift",
    name: "Romanian Deadlift",
    focus: "Posterior chain · Soft knees",
    sets: 3,
    reps: "12 reps",
    rest: "75s rest",
    youtubeId: "JCXUYuzwNrM",
    image: heroImage.url,
  },
];

export const heroWorkoutImage = heroImage.url;

export type RecoverySession = {
  id: string;
  name: string;
  shortName: string;
  description: string;
  cues: { title: string; detail: string; duration: string }[];
};

export const recoverySessions: RecoverySession[] = [
  {
    id: "hotel-mobility",
    name: "Hotel Mobility Flow",
    shortName: "Hotel\nMobility",
    description: "A quiet full-body reset designed for small spaces and long travel days.",
    cues: [
      {
        title: "90/90 hip switches",
        detail: "Move slowly and keep your chest tall.",
        duration: "3 min",
      },
      {
        title: "World’s greatest stretch",
        detail: "Reach long through your back leg.",
        duration: "4 min",
      },
      {
        title: "Thoracic rotations",
        detail: "Follow your hand with your eyes.",
        duration: "4 min",
      },
      {
        title: "Deep squat breathing",
        detail: "Use a chair for support if needed.",
        duration: "4 min",
      },
    ],
  },
  {
    id: "desk-reset",
    name: "Desk Posture Reset",
    shortName: "Desk\nReset",
    description: "Unwind rounded shoulders and restore easy movement after screen time.",
    cues: [
      {
        title: "Chin tucks",
        detail: "Glide your head back without looking down.",
        duration: "3 min",
      },
      {
        title: "Doorway chest opener",
        detail: "Keep your ribs gently stacked.",
        duration: "4 min",
      },
      { title: "Wall slides", detail: "Move only through a pain-free range.", duration: "4 min" },
      {
        title: "Standing extension",
        detail: "Breathe into the front of your body.",
        duration: "4 min",
      },
    ],
  },
  {
    id: "core-stability",
    name: "Core & Stability",
    shortName: "Core &\nStability",
    description: "Low-intensity trunk work to reconnect breath, balance, and control.",
    cues: [
      {
        title: "Crocodile breathing",
        detail: "Expand gently through your lower ribs.",
        duration: "3 min",
      },
      { title: "Dead bug", detail: "Keep your lower back comfortably heavy.", duration: "4 min" },
      { title: "Bird dog", detail: "Reach long rather than lifting high.", duration: "4 min" },
      { title: "Side-lying rotation", detail: "Let your breath set the pace.", duration: "4 min" },
    ],
  },
  {
    id: "jet-lag",
    name: "Jet Lag Decompression",
    shortName: "Jet Lag\nReset",
    description: "Gentle circulation and grounded breathing for changing time zones.",
    cues: [
      {
        title: "Legs up the wall",
        detail: "Relax your arms and unclench your jaw.",
        duration: "4 min",
      },
      {
        title: "Easy spinal waves",
        detail: "Articulate slowly from head to hips.",
        duration: "3 min",
      },
      {
        title: "Calf & ankle flow",
        detail: "Alternate rocks with slow circles.",
        duration: "4 min",
      },
      { title: "Extended exhale", detail: "Make each exhale a little longer.", duration: "4 min" },
    ],
  },
  {
    id: "walk-breathe",
    name: "Guided Walk + Breathwork",
    shortName: "Walk +\nBreathe",
    description: "An easy outdoor walk with simple cues to settle your nervous system.",
    cues: [
      {
        title: "Find your easy pace",
        detail: "Keep your shoulders loose and gaze wide.",
        duration: "4 min",
      },
      { title: "Nasal breathing", detail: "Use a rhythm that feels unforced.", duration: "4 min" },
      {
        title: "Sensory reset",
        detail: "Notice three sounds and three colors.",
        duration: "3 min",
      },
      {
        title: "Slow finish",
        detail: "Gradually ease your pace before stopping.",
        duration: "4 min",
      },
    ],
  },
  {
    id: "hips-hamstrings",
    name: "Hips & Hamstrings",
    shortName: "Hips &\nHamstrings",
    description: "A soothing sequence for stiff hips and the back of your legs.",
    cues: [
      {
        title: "Supine figure four",
        detail: "Keep your neck and shoulders relaxed.",
        duration: "4 min",
      },
      {
        title: "Half-kneeling hip opener",
        detail: "Squeeze your back glute gently.",
        duration: "4 min",
      },
      {
        title: "Hamstring flossing",
        detail: "Use a towel and avoid forcing range.",
        duration: "4 min",
      },
      {
        title: "Supported forward fold",
        detail: "Rest your hands and soften your knees.",
        duration: "3 min",
      },
    ],
  },
  {
    id: "spine-decompress",
    name: "Spine Decompression",
    shortName: "Spine\nDecompress",
    description: "Create space through your spine with gentle traction and rotation.",
    cues: [
      {
        title: "Child’s pose side reach",
        detail: "Breathe into your lower side ribs.",
        duration: "4 min",
      },
      { title: "Cat cow", detail: "Let each vertebra join the movement.", duration: "3 min" },
      { title: "Open book", detail: "Keep your knees quietly stacked.", duration: "4 min" },
      { title: "Standing hang", detail: "Support your hands on your thighs.", duration: "4 min" },
    ],
  },
  {
    id: "gentle-full-body",
    name: "Gentle Full Body",
    shortName: "Gentle\nFull Body",
    description: "A balanced, low-stress flow for days when you need less intensity.",
    cues: [
      {
        title: "Neck & shoulder rolls",
        detail: "Keep every circle small and easy.",
        duration: "3 min",
      },
      { title: "Standing side bend", detail: "Reach through your fingertips.", duration: "4 min" },
      { title: "Low lunge flow", detail: "Use a cushion beneath your knee.", duration: "4 min" },
      { title: "Rest & breathe", detail: "Let your whole body feel supported.", duration: "4 min" },
    ],
  },
];

export const clients = [
  {
    id: "alex",
    name: "Alex Morgan",
    initials: "AM",
    context: "Corporate consultant · Frequent traveler",
    location: "New York · GMT−5",
    adherence: 86,
    adaptation: "30m · Hotel dumbbells · Medium energy",
    adaptedAt: "Today, 06:58",
    plan: "Travel Strength · Full Body",
    lastWorkout: "Today, 07:42",
    status: "On track",
  },
  {
    id: "maya",
    name: "Maya Rodriguez",
    initials: "MR",
    context: "Strength client · 4-day program",
    location: "London · GMT+0",
    adherence: 94,
    adaptation: "45m · Full gym · High energy",
    adaptedAt: "Monday, 18:20",
    plan: "Strength Foundation · Week 6",
    lastWorkout: "Yesterday, 18:05",
    status: "Excellent",
  },
];

export const initialLogs: ActivityLog[] = [
  {
    id: "log-1",
    title: "Lower Body Strength",
    detail: "42 min · 12 sets completed",
    date: "Mon, Dec 21",
    type: "workout",
  },
  {
    id: "log-2",
    title: "Desk Posture Reset",
    detail: "15 min · Recovery spin",
    date: "Sun, Dec 20",
    type: "recovery",
  },
  {
    id: "log-3",
    title: "Travel Full Body",
    detail: "30 min · Adapted for hotel gym",
    date: "Fri, Dec 18",
    type: "workout",
  },
  {
    id: "log-4",
    title: "Guided Walk + Breathwork",
    detail: "15 min · Recovery spin",
    date: "Wed, Dec 16",
    type: "recovery",
  },
];

export function toggleExerciseSet(
  completed: Record<string, number[]>,
  exerciseId: string,
  setNumber: number,
): Record<string, number[]> {
  const current = completed[exerciseId] ?? [];
  const next = current.includes(setNumber)
    ? current.filter((set) => set !== setNumber)
    : [...current, setNumber];
  return { ...completed, [exerciseId]: next };
}

export function countCompletedSets(completed: Record<string, number[]>): number {
  return Object.values(completed).reduce((total, sets) => total + sets.length, 0);
}

export function formatTimer(totalSeconds: number): string {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}
