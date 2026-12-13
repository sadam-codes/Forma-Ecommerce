import { useCallback, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import axios from "axios";
import { api, getErrorMessage } from "../api/axios";
import type { LoginData, SignupData, User } from "../types/auth";
import { authApi } from "../api/auth";
import { AuthContext } from "./AuthContext";
import { useToast } from '../hooks/useToast';

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [signingOut, setSigningOut] = useState(false);
  const notify = useToast();
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);
  const [loading, setLoading] = useState(() =>
    Boolean(
      sessionStorage.getItem("accessToken") && sessionStorage.getItem("userId"),
    ),
  );
  const retry = useCallback(() => {
    setError("");
    setLoading(true);
    setAttempt(value => value + 1);
  }, []);

  const clearSession = useCallback(() => {
    sessionStorage.removeItem("accessToken");
    sessionStorage.removeItem("userId");
    setUser(null);
    setError("");
    setLoading(false);
  }, []);

  const logout = useCallback(async () => {
    setSigningOut(true);
    try {
      await authApi.logout();
      clearSession();
      notify('success', 'See you soon', 'You have signed out successfully.');
    } catch (error) {
      if (axios.isAxiosError(error) && error.response?.status === 401) clearSession();
      else notify('error', 'Could not sign out', getErrorMessage(error));
    } finally {
      setSigningOut(false);
    }
  }, [clearSession, notify]);

  useEffect(() => {
    const controller = new AbortController();
    const token = sessionStorage.getItem("accessToken");
    const userId = sessionStorage.getItem("userId");
    if (!token || !userId) return;
    authApi
      .profile(userId, controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) setUser(data);
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        if (axios.isAxiosError(error) && [401, 403, 404].includes(error.response?.status ?? 0)) clearSession();
        else setError(getErrorMessage(error));
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => {
      controller.abort();
    };
  }, [clearSession, attempt]);

  useEffect(() => {
    const interceptor = api.interceptors.response.use(
      (response) => response,
      (error) => {
        const token = sessionStorage.getItem("accessToken");
        if (
          error.response?.status === 401 &&
          token &&
          error.config?.headers?.Authorization === `Bearer ${token}` &&
          !error.config?.url?.includes("/login")
        )
          clearSession();
        return Promise.reject(error);
      },
    );
    return () => api.interceptors.response.eject(interceptor);
  }, [clearSession]);

  const login = useCallback(async (data: LoginData) => {
    const response = await authApi.login(data);
    sessionStorage.setItem("accessToken", response.accessToken);
    sessionStorage.setItem("userId", response.user.id);
    setUser(response.user);
  }, []);

  const signup = useCallback(async (data: SignupData) => {
    await authApi.signup(data);
  }, []);

  const value = useMemo(
    () => ({ user, loading, error, retry, login, signup, logout, signingOut }),
    [user, loading, error, retry, login, signup, logout, signingOut],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
