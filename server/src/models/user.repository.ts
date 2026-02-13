import { prisma } from '../utils/db';

export async function createUser(email: string, passwordHash: string) {
  return prisma.user.create({
    data: {
      email,
      passwordHash,
    },
  });
}

export async function findUserByEmail(email: string) {
  return prisma.user.findUnique({
    where: { email },
  });
}

export async function updateLastLogin(userId: string) {
  return prisma.user.update({
    where: { id: userId },
    data: { lastLoginAt: new Date() },
  });
}

