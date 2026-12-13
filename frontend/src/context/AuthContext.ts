import { createContext } from "react";
import type { LoginData, SignupData, User } from "../types/auth";

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  error: string;
  retry: () => void;
  login: (data: LoginData) => Promise<void>;
  signup: (data: SignupData) => Promise<void>;
  logout: () => Promise<void>;
  signingOut: boolean;
}

export const AuthContext = createContext<AuthContextValue | null>(null);
