import { Request, Response, NextFunction } from 'express';
import { registerUser, loginUser } from '../services/auth.service';

export async function registerHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const { email, password } = req.body ?? {};
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    const { user, token } = await registerUser({
      email,
      password,
      ip: req.ip,
      userAgent: req.headers['user-agent'] ?? null,
    });

    return res.status(201).json({
      userId: user.id,
      email: user.email,
      token,
    });
  } catch (err) {
    return next(err);
  }
}

export async function loginHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const { email, password } = req.body ?? {};
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    const { user, token } = await loginUser({
      email,
      password,
      ip: req.ip,
      userAgent: req.headers['user-agent'] ?? null,
    });

    return res.status(200).json({
      token,
      user: {
        id: user.id,
        email: user.email,
      },
    });
  } catch (err) {
    return next(err);
  }
}

export async function logoutHandler(_req: Request, res: Response) {
  // Stateless JWT logout is handled client-side by forgetting the token.
  return res.status(204).send();
}

