import { createFileRoute, redirect } from "@tanstack/react-router";
export const Route = createFileRoute("/")({
  beforeLoad: () => {
    throw redirect({ to: "/auth" });
  },
  head: () => ({
    meta: [
      { title: "ONE PERCENT — Personal Performance Coaching" },
      {
        name: "description",
        content: "Personal training, guided recovery, and coaching that compounds.",
      },
      { property: "og:title", content: "ONE PERCENT — Personal Performance Coaching" },
      {
        property: "og:description",
        content: "Personal training, guided recovery, and coaching that compounds.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
});
