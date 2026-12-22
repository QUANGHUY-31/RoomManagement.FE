import { useCallback, useEffect, useRef, useState } from "react";
import { billError } from "../../services/billService";

export function useBillData<T>(
  load: (signal: AbortSignal) => Promise<T>,
  interval = 8000,
  shouldPoll?: (data: T) => boolean,
) {
  const [snapshot, setSnapshot] = useState<{
    load: typeof load;
    data: T | null;
    error: string | null;
    receivedAt: number;
  }>();
  const request = useRef<AbortController | null>(null);
  const lastData = useRef<T | null>(null);

  const updateData = useCallback((update: (data: T) => T) => {
    if (lastData.current === null) return;
    const data = update(lastData.current);
    lastData.current = data;
    setSnapshot((previous) => previous?.load === load ? { ...previous, data } : previous);
  }, [load]);

  const refresh = useCallback(async () => {
    request.current?.abort();
    const job = new AbortController();
    request.current = job;
    try {
      const data = await load(job.signal);
      if (job.signal.aborted) return;
      lastData.current = data;
      setSnapshot({ load, data, error: null, receivedAt: performance.now() });
    } catch (error) {
      if (job.signal.aborted) return;
      const message = billError(error, "Không tải được dữ liệu hóa đơn.");
      setSnapshot((previous) => ({
        load,
        data: previous?.load === load ? previous.data : null,
        error: message,
        receivedAt: previous?.load === load ? previous.receivedAt : performance.now(),
      }));
    } finally {
      if (request.current === job) request.current = null;
    }
  }, [load]);

  useEffect(() => {
    lastData.current = null;
    void refresh();
    const onVisible = () => {
      if (document.visibilityState === "visible" && !request.current) void refresh();
    };
    const timer = window.setInterval(() => {
      if (!shouldPoll || lastData.current === null || shouldPoll(lastData.current)) onVisible();
    }, interval);
    window.addEventListener("focus", onVisible);
    window.addEventListener("pageshow", onVisible);
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      request.current?.abort();
      request.current = null;
      window.clearInterval(timer);
      window.removeEventListener("focus", onVisible);
      window.removeEventListener("pageshow", onVisible);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [interval, refresh, shouldPoll]);

  const current = snapshot?.load === load ? snapshot : undefined;
  return {
    data: current?.data ?? null,
    error: current?.error ?? null,
    receivedAt: current?.receivedAt ?? null,
    loading: !current,
    refresh,
    updateData,
  };
}
