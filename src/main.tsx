import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { RouterProvider } from "@tanstack/react-router";
import { getRouter } from "./router";
import { initPixel } from "./lib/pixel";
import "./styles.css";

initPixel(import.meta.env.VITE_META_PIXEL_ID as string | undefined);

const router = getRouter();

// Drop the prerendered tags once <HeadContent> has written the live ones, so there is never a second title or canonical.
// If the first page fails to load there are no live tags, so the prerendered ones stay.
const stop = router.subscribe("onResolved", () => {
  if (!document.querySelector("title:not([data-static-seo])")) return;
  stop();
  document.querySelectorAll("[data-static-seo]").forEach((el) => el.remove());
});

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>
);
