import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "@/hooks/session/use-auth-session";
import { paths } from "@/routes/route-paths";

export function AuthProtectRoute() {
  const { isAuthenticated } = useAuth();
  if (!isAuthenticated) {
    return <Navigate replace to={paths.signIn()} />;
  }
  return <Outlet />;
}
