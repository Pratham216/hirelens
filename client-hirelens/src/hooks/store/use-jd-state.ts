import { useJdStore } from "@/store/stores/jd-store";

export function useJdState() {
  const jdState = useJdStore((state) => state.jdState);
  const setJdState = useJdStore((state) => state.setJdState);
  return { jdState, setJdState };
}
