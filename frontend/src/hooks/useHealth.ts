/**
 * `useHealth` — one-shot backend health/config probe used to warn the teacher
 * if the OpenAI key is missing before they hit the mic.
 */
import { useEffect, useState } from 'react';
import { fetchHealth } from '@/services/api';
import type { HealthResponse } from '@/types';

interface HealthState {
  loading: boolean;
  health: HealthResponse | null;
  reachable: boolean;
}

export function useHealth(): HealthState {
  const [state, setState] = useState<HealthState>({
    loading: true,
    health: null,
    reachable: true,
  });

  useEffect(() => {
    let cancelled = false;
    fetchHealth()
      .then((health) => {
        if (!cancelled) setState({ loading: false, health, reachable: true });
      })
      .catch(() => {
        if (!cancelled) setState({ loading: false, health: null, reachable: false });
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return state;
}
