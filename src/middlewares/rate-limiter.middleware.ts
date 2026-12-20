import rateLimit from 'express-rate-limit';
import type { Request } from 'express';
import { env } from '@/config/env.config';
import { AppError } from '@/utils/app-error';

export function resolveRateLimitMax(req: Pick<Request, 'headers'>): number {
  const authHeader = req.headers.authorization;
  const hasBearerAuth = typeof authHeader === 'string' && authHeader.startsWith('Bearer ');
  if (hasBearerAuth) {
    return Math.max(env.RATE_LIMIT_MAX, env.AUTHENTICATED_RATE_LIMIT_MAX);
  }
  return env.RATE_LIMIT_MAX;
}

export const baseRateLimiter = rateLimit({
  windowMs: env.RATE_LIMIT_WINDOW_MS,
  limit: req => resolveRateLimitMax(req),
  standardHeaders: true,
  legacyHeaders: false,
  handler: (_req, _res, next) => {
    next(new AppError('Too many requests from this IP, please try again later.', 429));
  },
  skip: () => env.NODE_ENV === 'test' || env.NODE_ENV === 'development',
});
