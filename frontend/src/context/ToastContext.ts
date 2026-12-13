import { createContext } from "react";

export type ToastType = "success" | "error";
export const ToastContext = createContext<
  ((type: ToastType, title: string, message?: string) => void) | null
>(null);
