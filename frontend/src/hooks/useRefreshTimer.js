import { useState, useEffect, useCallback, useRef } from 'react';

export function useRefreshTimer(onRefresh, intervalSeconds = 30) {
  const [countdown, setCountdown] = useState(intervalSeconds);
  const [lastRefresh, setLastRefresh] = useState(null);
  const mounted = useRef(false);

  const doRefresh = useCallback(async () => {
    await onRefresh();
    setLastRefresh(new Date());
    setCountdown(intervalSeconds);
  }, [onRefresh, intervalSeconds]);

  // Fetch immediately on mount — don't wait for countdown
  useEffect(() => {
    if (!mounted.current) {
      mounted.current = true;
      doRefresh();
    }
  }, [doRefresh]);

  // Countdown — fires doRefresh when it hits 0
  useEffect(() => {
    if (countdown <= 0) {
      doRefresh();
      return;
    }
    const id = setTimeout(() => setCountdown(c => c - 1), 1000);
    return () => clearTimeout(id);
  }, [countdown, doRefresh]);

  return { countdown, lastRefresh, refresh: doRefresh };
}
