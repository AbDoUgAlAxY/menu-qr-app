const MAX_ATTEMPTS = 5;
const WINDOW_MS = 15 * 60 * 1000;

interface LoginAttempt {
  count: number;
  expiresAt: number;
}

const attempts = new Map<string, LoginAttempt>();

export function getClientIp(headers: Headers): string {
  const forwardedFor = headers.get("x-forwarded-for");

  if (forwardedFor) {
    return forwardedFor.split(",")[0]?.trim() || "unknown";
  }

  return headers.get("x-real-ip") ?? "unknown";
}

export function isLoginRateLimited(identifier: string): boolean {
  const attempt = attempts.get(identifier);

  if (!attempt) {
    return false;
  }

  if (attempt.expiresAt <= Date.now()) {
    attempts.delete(identifier);
    return false;
  }

  return attempt.count >= MAX_ATTEMPTS;
}

export function recordFailedLogin(identifier: string): void {
  const now = Date.now();
  const attempt = attempts.get(identifier);

  if (!attempt || attempt.expiresAt <= now) {
    attempts.set(identifier, {
      count: 1,
      expiresAt: now + WINDOW_MS,
    });
    return;
  }

  attempts.set(identifier, {
    count: attempt.count + 1,
    expiresAt: attempt.expiresAt,
  });
}

export function clearFailedLogins(identifier: string): void {
  attempts.delete(identifier);
}
