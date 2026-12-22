import { Navigate, Outlet } from "react-router-dom";
import { getSession, homePath } from "../../services/session";
import type { UserRole } from "../../types/auth";

export function RoleHome() {
  const session = getSession();
  return <Navigate to={session ? homePath(session.role) : "/login"} replace />;
}

export default function RequireRole({ role }: { role: UserRole }) {
  const session = getSession();

  if (!session) return <Navigate to="/login" replace />;
  if (session.role !== role) return <Navigate to={homePath(session.role)} replace />;

  return <Outlet />;
}
