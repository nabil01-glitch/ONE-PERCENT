import { createFileRoute } from "@tanstack/react-router";
import { PortalLogin } from "@/components/forma/portal-login";
export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "ONE PERCENT — Your Coaching Portal" },
      { name: "description", content: "Your private personal training and recovery portal." },
      { property: "og:title", content: "ONE PERCENT — Your Coaching Portal" },
      {
        property: "og:description",
        content: "Your private personal training and recovery portal.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: () => <PortalLogin portal="client" />,
});
