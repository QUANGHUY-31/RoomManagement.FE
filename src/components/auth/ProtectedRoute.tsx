import { Navigate, useLocation } from "react-router-dom";
import { getSession, loginPath } from "../../services/session";

interface Props {
  children: React.ReactNode;
}

export default function ProtectedRoute({ children }: Props) {
  const location = useLocation();
  if (!getSession()) {
    return <Navigate to={loginPath(location.pathname, location.search)} replace />;
  }

  return <>{children}</>;
}