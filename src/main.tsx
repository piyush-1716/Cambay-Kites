import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { RouterProvider } from "@tanstack/react-router";
import { getRouter } from "./router";
import { initPixel } from "./lib/pixel";
import "./styles.css";

initPixel(import.meta.env.VITE_META_PIXEL_ID as string | undefined);

const router = getRouter();

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>
);
