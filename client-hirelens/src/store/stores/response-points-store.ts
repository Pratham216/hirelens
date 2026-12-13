import { create } from "zustand";
import type { ResponsePoints } from "@/types/job";

interface ResponsePointsStore {
  responsePoints: ResponsePoints | null;
  setResponsePoints: (points: ResponsePoints | null) => void;
  resetResponsePoints: () => void;
}

export const useResponsePointsStore = create<ResponsePointsStore>((set) => ({
  responsePoints: null,
  setResponsePoints: (points) => set({ responsePoints: points }),
  resetResponsePoints: () => set({ responsePoints: null }),
}));
