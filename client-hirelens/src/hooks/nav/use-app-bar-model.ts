import { usePostJobGate } from "@/hooks/nav/use-post-job-gate";
import { paths } from "@/routes/route-paths";

interface UseAppBarModelParams {
  onNavigate: (to: string) => void;
}

export function useAppBarModel({ onNavigate }: UseAppBarModelParams) {
  const gate = usePostJobGate();

  return {
    userdata: gate.userdata,
    showRecruiterActions: gate.showRecruiterActions,
    nav: {
      goHome: () => onNavigate(paths.dashboard()),
      goSignIn: () => onNavigate(paths.signIn()),
      bellNavigate: (href: string) => onNavigate(href),
    },
    gate,
  };
}
