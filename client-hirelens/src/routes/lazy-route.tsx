import type { ReactNode } from "react";
import { lazy, Suspense, useMemo } from "react";
import { ErrorBoundary } from "@/components/feedback/error-boundary";
import { RouteLoadingFallback } from "@/components/primitives/ui-kit";
import { useLoaderTimeout } from "@/hooks/session/use-loader-timeout";
import {
  getLoadedRoutePage,
  loadRoutePage,
  type RoutePageFactory,
} from "@/routes/load-route-page.util";

interface LazyRouteProps {
  factory: RoutePageFactory;
  fallback?: ReactNode;
  fallbackDelayMs?: number;
}

const FALLBACK_DELAY_MS = 180;

function DelayedFallback({
  children,
  delayMs,
}: {
  children: ReactNode;
  delayMs: number;
}) {
  const show = useLoaderTimeout(true, delayMs);
  if (delayMs > 0 && !show) {
    return null;
  }
  return <>{children}</>;
}

export function LazyRoute({
  factory,
  fallback,
  fallbackDelayMs = FALLBACK_DELAY_MS,
}: LazyRouteProps) {
  const Page = useMemo(
    () =>
      lazy(() =>
        loadRoutePage(factory).then((Loaded) => ({ default: Loaded }))
      ),
    [factory]
  );

  // A page that was loaded before renders straight away, so switching
  // back to it never flashes a blank screen while React.lazy resolves.
  const Loaded = getLoadedRoutePage(factory);
  if (Loaded) {
    return (
      <ErrorBoundary>
        <Loaded />
      </ErrorBoundary>
    );
  }

  const fallbackNode = fallback ?? <RouteLoadingFallback />;

  return (
    <ErrorBoundary>
      <Suspense
        fallback={
          <DelayedFallback delayMs={fallbackDelayMs}>
            {fallbackNode}
          </DelayedFallback>
        }
      >
        <Page />
      </Suspense>
    </ErrorBoundary>
  );
}
