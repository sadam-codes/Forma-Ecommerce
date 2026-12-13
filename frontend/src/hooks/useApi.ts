import { useCallback, useEffect, useRef, useState } from "react";
import { api, getErrorMessage } from "../api/axios";

export function useApi<T>(url: string | null, live = false) {
  const [result, setResult] = useState<{
    url: string | null;
    data?: T;
    error: string;
  }>({ url: null, error: "" });
  const [refreshing, setRefreshing] = useState(false);
  const controller = useRef<AbortController | null>(null);

  const fetchData = useCallback(() => {
    if (!url) return Promise.resolve();
    controller.current?.abort();
    const request = new AbortController();
    controller.current = request;
    return api
      .get<T>(url, { signal: request.signal })
      .then(({ data }) => {
        if (!request.signal.aborted) setResult({ url, data, error: "" });
      })
      .catch((error) => {
        if (!request.signal.aborted)
          setResult({ url, error: getErrorMessage(error) });
      })
      .finally(() => {
        if (!request.signal.aborted) setRefreshing(false);
      });
  }, [url]);

  useEffect(() => {
    const refresh = () => {
      if (!document.hidden) void fetchData();
    };
    void fetchData();
    if (live) {
      window.addEventListener("focus", refresh);
      window.addEventListener("products-updated", refresh);
    }
    const timer = live ? window.setInterval(refresh, 30000) : undefined;
    return () => {
      controller.current?.abort();
      window.removeEventListener("focus", refresh);
      window.removeEventListener("products-updated", refresh);
      window.clearInterval(timer);
    };
  }, [fetchData, live]);

  const reload = useCallback(() => {
    setRefreshing(true);
    return fetchData();
  }, [fetchData]);

  return {
    data: url ? result.data : undefined,
    error: result.url === url ? result.error : "",
    loading: Boolean(url) && (result.url !== url || refreshing),
    reload,
  };
}
