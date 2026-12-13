import { QueryClientProvider } from "@tanstack/react-query";
import { MotionConfig } from "motion/react";
import type React from "react";
import { MaintenancePage } from "@/components/content/maintenance-page";
import { ErrorBoundary } from "@/components/feedback/error-boundary";
import { Snackbar } from "@/components/feedback/snackbar";
import { ENV } from "@/config/env";
import { createAppQueryClient } from "@/config/query-client";
import { BackgroundProcessingContext } from "@/contexts/background-processing-context";
import { useFavoritesQuery } from "@/hooks/flow/use-favorites";
import { useUserData } from "@/hooks/query/use-user";
import AppRoutes from "@/routes/app-routes";
import { useGlobalBackgroundProcessing } from "./hooks/progress/background-tasks-helpers";

const SMOOTH_TRANSITION = {
  duration: 0.24,
  ease: [0.22, 1, 0.36, 1],
} as const;

const queryClient = createAppQueryClient({ refetchOnWindowFocus: false });

const App: React.FC = () => {
  if (ENV.MAINTENANCE_MODE) {
    return <MaintenancePage />;
  }

  return (
    <ErrorBoundary>
      <MotionConfig reducedMotion="user" transition={SMOOTH_TRANSITION}>
        <QueryClientProvider client={queryClient}>
          <AppBoot />
        </QueryClientProvider>
      </MotionConfig>
    </ErrorBoundary>
  );
};

export default App;

function AppBoot() {
  useUserData();
  useFavoritesQuery();

  const {
    registerBackgroundTask,
    registerBackgroundTasks,
    clearBackgroundTasks,
    stopBackgroundPolling,
  } = useGlobalBackgroundProcessing();

  return (
    <BackgroundProcessingContext.Provider
      value={{
        registerBackgroundTask,
        registerBackgroundTasks,
        clearBackgroundTasks,
        stopBackgroundPolling,
      }}
    >
      <Snackbar>
        <AppRoutes />
      </Snackbar>
    </BackgroundProcessingContext.Provider>
  );
}
