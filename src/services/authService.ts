import axiosClient from "../api/axiosClient";
import { clearSession } from "./session";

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
  clearSession();

  window.location.href = "/login";
};