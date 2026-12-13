import { create } from "zustand";

export interface BackgroundProcessingTask {
  taskId: string;
  jobId: string;
  jobTitle: string;
  startedAt: number;
  duplicateCount?: number;
}

interface BackgroundProcessingSession {
  jobId: string;
  jobTitle: string;
  startedAt: number;
  duplicateCount?: number;
}

interface ProcessingTasksStore {
  sessionsByJobId: Record<string, BackgroundProcessingSession>;
  tasks: BackgroundProcessingTask[];
  startSession: (session: BackgroundProcessingSession) => void;
  registerTask: (task: BackgroundProcessingTask) => void;
  registerTasks: (tasks: BackgroundProcessingTask[]) => void;
  removeTask: (taskId: string) => void;
  clearTasksForJob: (jobId: string) => void;
  clearAll: () => void;
}

export const useProcessingTasksStore = create<ProcessingTasksStore>((set) => ({
  sessionsByJobId: {},
  tasks: [],

  startSession: (session) => {
    set((state) => ({
      sessionsByJobId: {
        ...state.sessionsByJobId,
        [session.jobId]: session,
      },
    }));
  },

  registerTask: (task) => {
    set((state) => {
      if (state.tasks.some((existing) => existing.taskId === task.taskId)) {
        return state;
      }
      return { tasks: [...state.tasks, task] };
    });
  },

  registerTasks: (tasks) => {
    set((state) => {
      const existingIds = new Set(state.tasks.map((t) => t.taskId));
      const next = tasks.filter((t) => t.taskId && !existingIds.has(t.taskId));
      if (next.length === 0) {
        return state;
      }
      return { tasks: [...state.tasks, ...next] };
    });
  },

  removeTask: (taskId) => {
    set((state) => ({
      tasks: state.tasks.filter((t) => t.taskId !== taskId),
    }));
  },

  clearTasksForJob: (jobId) => {
    set((state) => {
      const { [jobId]: _removed, ...rest } = state.sessionsByJobId;
      return {
        sessionsByJobId: rest,
        tasks: state.tasks.filter((t) => t.jobId !== jobId),
      };
    });
  },

  clearAll: () => set({ tasks: [], sessionsByJobId: {} }),
}));
