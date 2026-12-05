import { useEffect, useState } from 'react';
import { AppState } from 'react-native';

import { REFRESH_INTERVAL_MS } from '../../config';

/** Current time, refreshed periodically and whenever the app returns to the foreground. */
export function useNow(intervalMs: number = REFRESH_INTERVAL_MS): number {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), intervalMs);
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') setNow(Date.now());
    });
    return () => {
      clearInterval(id);
      subscription.remove();
    };
  }, [intervalMs]);
  return now;
}
