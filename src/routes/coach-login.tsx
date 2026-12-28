import { createFileRoute } from "@tanstack/react-router";
import { PortalLogin } from "@/components/forma/portal-login";
export const Route = createFileRoute("/coach-login")({
  head: () => ({
    meta: [
      { title: "Coach Sign In — ONE PERCENT" },
      { name: "description", content: "Private ONE PERCENT Coach workspace sign-in." },
      { property: "og:title", content: "Coach Sign In — ONE PERCENT" },
      { property: "og:description", content: "Private ONE PERCENT Coach workspace sign-in." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: () => <PortalLogin portal="coach" />,
});
