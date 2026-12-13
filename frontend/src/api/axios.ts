import axios from "axios";

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "/api/v1",
  timeout: 15000,
});

api.interceptors.request.use((config) => {
  const token = sessionStorage.getItem("accessToken");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export function getErrorMessage(error: unknown): string {
  if (!axios.isAxiosError(error)) return "Something went wrong. Please try again.";
  if (!error.response) return "We couldn’t reach the server. Please try again in a moment.";
  if (error.response.status === 429)
    return "Too many attempts. Please wait a minute and try again.";
  if (error.response.status >= 500)
    return "The server is having a moment. Please try again shortly.";
  const message = error.response.data?.message;
  if (Array.isArray(message)) return message.join(" ");
  return typeof message === "string" ? message : "Something went wrong. Please try again.";
}
