import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  HeadContent,
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
} from "@tanstack/react-router";

import { CartBar } from "@/components/site/CartBar";
import { CartSidebar } from "@/components/site/CartSidebar";
import { LoginModal } from "@/components/site/LoginModal";
import { AUTH_ENABLED } from "@/config/features";
import { CartProvider } from "@/lib/cart";
import { AuthProvider } from "@/lib/auth";
import { Toaster } from "@/components/ui/sonner";
import { useIsMobile } from "@/hooks/use-mobile";
import { NotFoundHead } from "@/components/seo/NotFoundHead";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <NotFoundHead />
      <div className="max-w-md text-center">
        <p className="text-6xl" aria-hidden>🪁</p>
        <h1 lang="gu" className="mt-3 text-4xl font-bold text-[#E8590C]">પતંગ કપાઈ ગઈ!</h1>
        <h2 className="mt-3 text-xl font-semibold text-foreground">This page's kite got cut</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          The page you're looking for doesn't exist or has been moved. (404)
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Back to home
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: { error: Error; reset: () => void }) {
  console.error(error);
  const router = useRouter();

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          This page didn't load
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Something went wrong on our end. You can try refreshing or head back home.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Try again
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            Go home
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  const isMobile = useIsMobile();

  return (
    <QueryClientProvider client={queryClient}>
        <HeadContent />
        <CartProvider>
          <AuthProvider>
            <Outlet />
            <CartBar />
            <CartSidebar />
            {/* Login popup is only mounted when login is enabled (config/features.ts) */}
            {AUTH_ENABLED && <LoginModal />}
            {/* Phones: below the header, so it never covers the cart drawer's checkout button */}
            <Toaster position={isMobile ? "top-center" : "bottom-left"} mobileOffset={{ top: 72 }} offset={{ bottom: 96 }} richColors />
          </AuthProvider>
        </CartProvider>
    </QueryClientProvider>
  );
}
