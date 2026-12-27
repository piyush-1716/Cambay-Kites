import { createFileRoute, redirect } from "@tanstack/react-router";

// The festival page was removed; old links and Google results land on the kites.
export const Route = createFileRoute("/festival-collections")({
  beforeLoad: () => {
    throw redirect({ to: "/category/$slug", params: { slug: "kites" } });
  },
});
