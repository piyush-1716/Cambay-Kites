import { createFileRoute, redirect } from "@tanstack/react-router";

// The wishlist was removed; old links and bookmarks land on the home page.
export const Route = createFileRoute("/wishlist")({
  beforeLoad: () => {
    throw redirect({ to: "/" });
  },
});
