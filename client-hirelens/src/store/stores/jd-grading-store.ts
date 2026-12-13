import { create } from "zustand";

interface JdGradingItem {
  skill: string;
  priority: "Very Important" | "Important" | "Good to Have";
  rating: number;
  shortFormOfSkill: string;
}

export interface JdGradingState {
  experience: JdGradingItem[];
  technicalSkills: JdGradingItem[];
  education: JdGradingItem[];
  softSkills: JdGradingItem[];
  idealCandidateSummary: string;
}

interface JdGradingStore {
  jdGrading: JdGradingState;
  setJdGrading: (
    grading: JdGradingState | ((prev: JdGradingState) => JdGradingState)
  ) => void;
  resetJdGrading: () => void;
}

const defaultJdGradingState: JdGradingState = {
  experience: [
    {
      skill: "3-4 years of full-time experience in full-stack development",
      priority: "Very Important",
      rating: 10,
      shortFormOfSkill: "",
    },
  ],
  technicalSkills: [
    {
      skill: "JavaScript",
      priority: "Very Important",
      rating: 10,
      shortFormOfSkill: "",
    },
  ],
  education: [
    {
      skill: "Bachelor's degree in Computer Science or related fields",
      priority: "Important",
      rating: 7,
      shortFormOfSkill: "",
    },
  ],
  softSkills: [
    {
      skill: "Strong collaboration skills",
      priority: "Very Important",
      rating: 10,
      shortFormOfSkill: "",
    },
  ],
  idealCandidateSummary: "",
};

export const useJdGradingStore = create<JdGradingStore>((set) => ({
  jdGrading: defaultJdGradingState,
  setJdGrading: (grading) =>
    set((prev) => ({
      jdGrading:
        typeof grading === "function" ? grading(prev.jdGrading) : grading,
    })),
  resetJdGrading: () => set({ jdGrading: defaultJdGradingState }),
}));
