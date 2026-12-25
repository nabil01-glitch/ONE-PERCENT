# ONE PERCENT

Build a sophisticated, high-end mobile-first fitness coaching web app inspired by modern luxury fitness platforms (like Ladder, Whoop, and Apple Fitness+). Use a 'Performance Luxe' dark aesthetic: deep obsidian background (#0B0D10), elevated slate cards (#151921), subtle 1px borders (rgba(255,255,255,0.08)), clean Inter typography with tabular-nums on all timers/metrics, rounded-2xl cards, and crisp Electric Volt (#C8F135) primary accents.
Include a sleek frosted-glass bottom navigation bar (Client View) with 3 tabs + a subtle top-right 'Switch to Coach View' pill for previewing:
- Today (Client Home & Workout Player):
- Top welcome header with client readiness streak ring and a sleek 'Adapt Workout' pill button.
- Workout Overview card showing session title, estimated duration, and a bold 'Start Workout' CTA.
- Exercise list cards featuring a compact 16:9 video thumbnail on the left (with a play icon that opens a smooth YouTube demo modal), clean sets/reps/rest metadata, and satisfying animated checkboxes for set completion.
- When 'Adapt Workout' is tapped, slide up a polished bottom sheet (not a clunky chat box) with 1-tap pill selectors for Time (15m / 30m / 45m), Equipment (Bodyweight / Hotel Dumbbells / Full Gym), Energy (Low / Medium / High), plus an optional short note field.
- Recover (15-Min Rest Day Spin Wheel):
- Design a refined, minimalist spinning wheel (matte dark & volt segments, smooth deceleration animation, crisp pointer) featuring 6–8 15-minute active recovery sessions (e.g., 'Hotel Mobility Flow', 'Desk Posture Reset', 'Core & Stability', 'Jet Lag Decompression', 'Guided Walk + Breathwork').
- Once spun, smoothly reveal the selected session card with a circular 15-minute countdown timer ring, step-by-step exercise cues, and a 'Complete Recovery' button.
- Profile / History:
- Clean calendar streak strip, weekly consistency ring, and recent logged workouts/spins.
- Coach Dashboard (via top-right toggle for now):
- Designed for desktop or tablet/mobile: clean client roster table/cards showing weekly adherence %, recent AI workout adaptations (highlighted with a badge), an 'AI Weekly Brief' card, and a clean Workout Builder modal where I can create exercises with YouTube URLs and assign plans to clients.
Populate with realistic sample data for 2 clients (a traveling corporate consultant and a regular strength client)

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/59029285-62c2-4358-b3cf-21730ac15ada).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
