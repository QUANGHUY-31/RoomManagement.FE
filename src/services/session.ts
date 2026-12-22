import type { UserRole } from "../types/auth";

export function getSession(): { token: string; role: UserRole } | null {
  const token = localStorage.getItem("token");
  const role = localStorage.getItem("role");

  return token && (role === "Admin" || role === "Tenant") ? { token, role } : null;
}

export function clearSession() {
  localStorage.removeItem("token");
  localStorage.removeItem("role");
}

export function homePath(role: UserRole) {
  return role === "Admin" ? "/dashboard" : "/my-room";
}

export function loginPath(pathname: string, search: string) {
  return pathname === "/payment-result"
    ? "/login?returnTo=" + encodeURIComponent(pathname + search)
    : "/login";
}
