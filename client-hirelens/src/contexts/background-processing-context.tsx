import { createContext, useContext } from "react";

interface BackgroundProcessingContextType {
  registerBackgroundTask: (
    taskId: string,
    jobId: string,
    jobTitle: string,
    duplicateCount?: number
  ) => void;
  registerBackgroundTasks: (
    taskIds: string[],
    jobId: string,
    jobTitle: string,
    duplicateCount?: number
  ) => void;
  clearBackgroundTasks: (jobId?: string) => void;

  stopBackgroundPolling: (jobId?: string) => void;
}

export const BackgroundProcessingContext =
  createContext<BackgroundProcessingContextType | null>(null);

export const useBackgroundProcessingContext = () => {
  const context = useContext(BackgroundProcessingContext);
  if (!context) {
    throw new Error(
      "useBackgroundProcessingContext must be used within BackgroundProcessingProvider"
    );
  }
  return context;
};
