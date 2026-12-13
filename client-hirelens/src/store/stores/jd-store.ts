import { create } from "zustand";
import { DEFAULT_JD_FORM_STATE, type JDFormState } from "@/types/jd-upload";

interface JdStore {
  jdState: JDFormState;
  setJdState: (
    state: JDFormState | ((prev: JDFormState) => JDFormState)
  ) => void;
  resetJdState: () => void;
}

export const useJdStore = create<JdStore>((set) => ({
  jdState: DEFAULT_JD_FORM_STATE,
  setJdState: (state) =>
    set((prev) => ({
      jdState: typeof state === "function" ? state(prev.jdState) : state,
    })),
  resetJdState: () => set({ jdState: DEFAULT_JD_FORM_STATE }),
}));
