import { beforeEach, describe, expect, it } from "vitest";
import {
  isRateLimited,
  recordFailedAttempt,
  resetRateLimit,
} from "../../../src/lib/auth/rate-limit";

describe("login rate limiter", () => {
  const key = "student@example.edu\u0000192.0.2.1";
  const now = 1_800_000_000_000;

  beforeEach(() => resetRateLimit(key));

  it("allows five failures, then blocks further attempts during the 15-minute window", () => {
    for (let attempt = 1; attempt < 5; attempt += 1) {
      expect(recordFailedAttempt(key, now + attempt)).toBe(false);
    }

    expect(recordFailedAttempt(key, now + 5)).toBe(true);
    expect(isRateLimited(key, now + 6)).toBe(true);
  });

  it("clears the limit after the window expires or credentials succeed", () => {
    for (let attempt = 0; attempt < 5; attempt += 1) {
      recordFailedAttempt(key, now + attempt);
    }

    expect(isRateLimited(key, now + 15 * 60 * 1000)).toBe(false);
    recordFailedAttempt(key, now + 15 * 60 * 1000 + 1);
    resetRateLimit(key);
    expect(isRateLimited(key, now + 15 * 60 * 1000 + 2)).toBe(false);
  });
});
