import { prisma } from '../utils/db';

export type AuthEventType =
  | 'login_success'
  | 'login_failure'
  | 'password_reset_requested'
  | 'password_reset_completed'
  | 'account_locked';

export async function createAuthLog(params: {
  userId?: string;
  eventType: AuthEventType;
  ip?: string | null;
  userAgent?: string | null;
}) {
  const { userId, eventType, ip, userAgent } = params;
  return prisma.authLog.create({
    data: {
      userId: userId ?? null,
      eventType,
      ip: ip ?? undefined,
      userAgent: userAgent ?? undefined,
    },
  });
}

