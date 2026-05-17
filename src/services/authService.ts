import axiosClient from "../api/axiosClient";

import type {
  LoginRequest,
  LoginResponse,
  RegisterRequest,
  RegisterResponse,
} from "../types/auth";

export const login = (data: LoginRequest) =>
  axiosClient.post<LoginResponse>("/auth/login", data);

export const register = (data: RegisterRequest) =>
  axiosClient.post<RegisterResponse>("/auth/register", data);

export const logout = () => {
  localStorage.removeItem("token");
  localStorage.removeItem("role");

  window.location.href = "/login";
};