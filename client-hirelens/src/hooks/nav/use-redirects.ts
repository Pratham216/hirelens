import { useAuth } from "@/hooks/session/use-auth-session";
import { paths } from "@/routes/route-paths";

export const useDashboardRedirect = () => {
  const { isAuthenticated } = useAuth();

  return { dashboardRedirectTo: isAuthenticated ? paths.postJob() : null };
};
