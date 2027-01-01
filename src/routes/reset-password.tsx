import { createFileRoute } from "@tanstack/react-router";
import { ResetPassword } from "@/components/forma/reset-password";
export const Route = createFileRoute("/reset-password")({
  head: () => ({
    meta: [
      { title: "Reset password — ONE PERCENT" },
      { name: "description", content: "Securely reset your ONE PERCENT password." },
      { property: "og:title", content: "Reset password — ONE PERCENT" },
      { property: "og:description", content: "Securely reset your ONE PERCENT password." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ResetPassword,
});
