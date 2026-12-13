import { create } from "zustand";
import type { CriteriaState } from "@/types/job";

interface CriteriaStore {
  criteriaState: CriteriaState;
  setCriteriaState: (
    state: CriteriaState | ((prev: CriteriaState) => CriteriaState)
  ) => void;
  resetCriteriaState: () => void;
}

const defaultCriteriaState: CriteriaState = {
  experience: [],
  education: [],
  technical: [],
  softskill: [],
  preview: "",
  jobTitle: "",
  jobDescriptionHTML: "",
};

export const useCriteriaStore = create<CriteriaStore>((set) => ({
  criteriaState: defaultCriteriaState,
  setCriteriaState: (state) =>
    set((prev) => ({
      criteriaState: typeof state === "function" ? state(prev.criteriaState) : state,
    })),
  resetCriteriaState: () => set({ criteriaState: defaultCriteriaState }),
}));
