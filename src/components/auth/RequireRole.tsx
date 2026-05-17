import { Navigate, Outlet } from "react-router-dom";

type Props = {
  role: string;
};

export default function RequireRole({ role }: Props) {
  const userRole = localStorage.getItem("role");

  if (userRole !== role) {
    return <Navigate to="/rooms" replace />;
  }

  return <Outlet />;
}