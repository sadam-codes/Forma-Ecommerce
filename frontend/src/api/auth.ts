import { api } from "./axios";
import type { LoginData, LoginResponse, SignupData, User } from "../types/auth";

export const authApi = {
  logout: () => api.post('/users/logout'),
  login: (data: LoginData) =>
    api
      .post<LoginResponse>("/users/login", data)
      .then((response) => response.data),
  signup: (data: SignupData) => api.post("/users/signup", data),
  profile: (id: string, signal: AbortSignal) =>
    api
      .get<User>(`/users/${encodeURIComponent(id)}`, { signal })
      .then((response) => response.data),
  users: () => api.get<User[]>("/users").then((response) => response.data),
};
