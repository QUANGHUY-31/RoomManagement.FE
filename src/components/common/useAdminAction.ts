import { isAxiosError } from "axios";
import { useEffect, useRef, useState } from "react";
import { apiError } from "../../api/apiError";

interface Recovery<T> {
  verifyUncertain?: boolean;
  onReloaded?: (record: T, uncertain: boolean) => void;
  onMissing?: () => void;
}

export function useAdminAction<T>(load: () => Promise<T>, loadFallback: string, initial?: T) {
  const [record, setRecord] = useState<T | null | undefined>(initial);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [checking, setChecking] = useState(false);
  const [saving, setSaving] = useState(false);
  const busy = useRef(false);
  const mounted = useRef(false);
  const afterReload = useRef<((fresh: T) => void) | undefined>(undefined);

  useEffect(() => {
    mounted.current = true;
    let current = true;
    if (initial === undefined) {
      load().then((fresh) => {
        if (current) setRecord(fresh);
      }).catch((failure: unknown) => {
        if (current) setLoadError(apiError(failure, loadFallback));
      });
    }
    return () => {
      current = false;
      mounted.current = false;
    };
  }, [initial, load, loadFallback]);

  async function reload() {
    setChecking(true);
    try {
      const fresh = await load();
      if (!mounted.current) return;
      setRecord(fresh);
      setLoadError(null);
      const notify = afterReload.current;
      afterReload.current = undefined;
      notify?.(fresh);
    } catch (failure) {
      if (mounted.current) setLoadError(apiError(failure, loadFallback));
    } finally {
      if (mounted.current) setChecking(false);
    }
  }

  async function check() {
    if (busy.current) return;
    busy.current = true;
    try {
      await reload();
    } finally {
      busy.current = false;
    }
  }

  async function run(operation: () => Promise<void>, fallback: string, recovery?: Recovery<T>) {
    if (busy.current || record == null || loadError) return;
    busy.current = true;
    setSaving(true);
    setError(null);
    try {
      await operation();
    } catch (failure) {
      if (!mounted.current) return;
      const status = isAxiosError(failure) ? failure.response?.status : undefined;
      const uncertain = !!recovery?.verifyUncertain && isAxiosError(failure) &&
        (status === undefined || status >= 500);
      setError(apiError(failure, fallback));
      if (status === 409 || uncertain) {
        afterReload.current = (fresh) => recovery?.onReloaded?.(fresh, uncertain);
        await reload();
      } else if (status === 404) {
        setRecord(null);
        setLoadError(apiError(failure, fallback));
        recovery?.onMissing?.();
      }
    } finally {
      busy.current = false;
      if (mounted.current) setSaving(false);
    }
  }

  return { record: record ?? null, error, loadError, loading: checking || (record === undefined && !loadError), saving, check, run };
}
