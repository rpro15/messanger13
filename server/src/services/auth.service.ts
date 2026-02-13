import { hashPassword, verifyPassword } from '../utils/password';
import { signAccessToken } from '../utils/jwt';
import { createUser, findUserByEmail, updateLastLogin } from '../models/user.repository';
import { createAuthLog } from '../models/auth-log.repository';

export async function registerUser(params: {
  email: string;
  password: string;
  ip?: string | null;
  userAgent?: string | null;
}) {
  const { email, password, ip, userAgent } = params;

  const existing = await findUserByEmail(email);
  if (existing) {
    throw Object.assign(new Error('Email already in use'), { status: 400 });
  }

  const passwordHash = await hashPassword(password);
  const user = await createUser(email, passwordHash);

  await createAuthLog({
    userId: user.id,
    eventType: 'login_success',
    ip,
    userAgent,
  });

  const token = signAccessToken({ sub: user.id, email: user.email });
  await updateLastLogin(user.id);

  return { user, token };
}

export async function loginUser(params: {
  email: string;
  password: string;
  ip?: string | null;
  userAgent?: string | null;
}) {
  const { email, password, ip, userAgent } = params;

  const user = await findUserByEmail(email);
  if (!user) {
    await createAuthLog({ eventType: 'login_failure', ip, userAgent });
    throw Object.assign(new Error('Invalid credentials'), { status: 401 });
  }

  const ok = await verifyPassword(password, user.passwordHash);
  if (!ok) {
    await createAuthLog({ userId: user.id, eventType: 'login_failure', ip, userAgent });
    throw Object.assign(new Error('Invalid credentials'), { status: 401 });
  }

  await createAuthLog({ userId: user.id, eventType: 'login_success', ip, userAgent });
  const token = signAccessToken({ sub: user.id, email: user.email });
  await updateLastLogin(user.id);

  return { user, token };
}

