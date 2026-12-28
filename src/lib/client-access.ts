import { z } from "zod";

export const coachingTracks = ["Corporate Traveler", "1-on-1 Hybrid", "General Fitness"] as const;
export const addClientSchema = z.object({
  fullName: z.string().trim().min(1).max(120),
  email: z
    .string()
    .trim()
    .email()
    .max(254)
    .transform((v) => v.toLowerCase()),
  track: z.enum(coachingTracks),
});
export function assertPortalRole(role: string | null | undefined, portal: "coach" | "client") {
  if (role !== portal) throw new Error("Unauthorized");
}
function secureIndex(max: number): number {
  const values = new Uint8Array(1);
  const limit = 256 - (256 % max);
  do {
    crypto.getRandomValues(values);
  } while (values[0]! >= limit);
  return values[0]! % max;
}
export function generatePersonalAccessCode(index: (max: number) => number = secureIndex): string {
  const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  const digits = "0123456789";
  const alphabet = letters + digits;
  const result = [letters[index(26)]!, digits[index(10)]!];
  for (let i = 2; i < 8; i++) result.push(alphabet[index(36)]!);
  for (let i = result.length - 1; i > 0; i--) {
    const j = index(i + 1);
    [result[i], result[j]] = [result[j]!, result[i]!];
  }
  return result.join("");
}
export type ClientReady = { email: string; fullName: string; accessCode: string };
export function welcomeMessage(client: ClientReady, loginUrl: string) {
  return `Welcome to ONE PERCENT, ${client.fullName}!\n\nYour private coaching portal is ready.\nLogin: ${loginUrl}\nEmail: ${client.email}\nPersonal Access Code: ${client.accessCode}\n\nKeep your access code private. Enter it exactly as shown.`;
}
