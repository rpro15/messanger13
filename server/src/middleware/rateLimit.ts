import { Request, Response, NextFunction } from 'express';

// Simple in-memory rate limiting and lockout placeholder.
// For production, replace with Redis or a dedicated rate limiting service.

type Key = string;

const attempts: Record<Key, { count: number; firstAttemptAt: number; lockedUntil?: number }> = {};

const WINDOW_MS = 15 * 60 * 1000; // 15 minutes
const MAX_ATTEMPTS = 10;
const LOCKOUT_MS = 15 * 60 * 1000; // 15 minutes

export function loginRateLimit(req: Request, res: Response, next: NextFunction) {
  const ip = req.ip;
  const email: string | undefined = req.body?.email;
  const key = `${ip}:${email ?? 'unknown'}`;
  const now = Date.now();

  const entry = attempts[key];

  if (entry?.lockedUntil && entry.lockedUntil > now) {
    return res.status(423).json({ error: 'Account temporarily locked. Try again later.' });
  }

  if (!entry || now - entry.firstAttemptAt > WINDOW_MS) {
    attempts[key] = { count: 1, firstAttemptAt: now };
    return next();
  }

  entry.count += 1;

  if (entry.count > MAX_ATTEMPTS) {
    entry.lockedUntil = now + LOCKOUT_MS;
    return res.status(429).json({ error: 'Too many login attempts. Try again later.' });
  }

  return next();
}

