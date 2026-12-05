import { describe, expect, it } from 'vitest';
import { resolveRateLimitMax } from '@/middlewares/rate-limiter.middleware';
import { env } from '@/config/env.config';

describe('baseRateLimiter limit resolution (BUG-S2-1)', () => {
  it('applies higher authenticated ceiling for Bearer-authenticated requests', () => {
    const authLimit = resolveRateLimitMax({
      headers: { authorization: 'Bearer test-jwt-token' },
    });
    expect(authLimit).toBeGreaterThanOrEqual(1500);
    expect(authLimit).toBe(Math.max(env.RATE_LIMIT_MAX, env.AUTHENTICATED_RATE_LIMIT_MAX));
  });

  it('applies standard RATE_LIMIT_MAX for unauthenticated requests', () => {
    const publicLimit = resolveRateLimitMax({ headers: {} });
    expect(publicLimit).toBe(env.RATE_LIMIT_MAX);
  });
});

