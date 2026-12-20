const WINDOW_MS = 15 * 60 * 1000;
const MAX_FAILED_ATTEMPTS = 5;

type AttemptWindow = {
  startedAt: number;
  attempts: number;
};

// This in-memory limiter is per process/instance; distributed deployments need a shared store.
const attemptWindows = new Map<string, AttemptWindow>();

function activeWindow(key: string, now: number): AttemptWindow | undefined {
  const current = attemptWindows.get(key);
  if (!current) return undefined;
  if (now - current.startedAt >= WINDOW_MS || now < current.startedAt) {
    attemptWindows.delete(key);
    return undefined;
  }
  return current;
}

export function isRateLimited(key: string, now = Date.now()): boolean {
  return (activeWindow(key, now)?.attempts ?? 0) >= MAX_FAILED_ATTEMPTS;
}

export function recordFailedAttempt(key: string, now = Date.now()): boolean {
  const current = activeWindow(key, now);
  const next = current
    ? { ...current, attempts: current.attempts + 1 }
    : { startedAt: now, attempts: 1 };
  attemptWindows.set(key, next);
  return next.attempts >= MAX_FAILED_ATTEMPTS;
}

export function resetRateLimit(key: string): void {
  attemptWindows.delete(key);
}
