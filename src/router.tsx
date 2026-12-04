import { QueryClient } from "@tanstack/react-query";
import { createRouter } from "@tanstack/react-router";
import { routeTree } from "./routeTree.gen";

export const getRouter = () => {
  const queryClient = new QueryClient();

  const router = createRouter({
    routeTree,
    context: { queryClient },
    scrollRestoration: true,
    // start loading a product when the user hovers/touches its link, and reuse it on click
    defaultPreload: "intent",
    defaultPreloadStaleTime: 30_000,
  });

  return router;
};
