import { isAxiosError } from "axios";

interface ProblemDetails {
  detail?: string;
  message?: string;
  title?: string;
  errors?: Record<string, string[]>;
}

export function apiError(error: unknown, fallback: string) {
  if (!isAxiosError<ProblemDetails | string>(error)) return fallback;

  const data = error.response?.data;
  if (typeof data === "string") {
    const message = data.trim();
    return message.length <= 300 && /^[^<\r\n]+$/.test(message) ? message : fallback;
  }

  const validation = Object.values(data?.errors ?? {}).flat().filter(Boolean);
  return validation.join(" · ") || data?.detail || data?.message || data?.title || fallback;
}
