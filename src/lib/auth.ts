import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import type { User } from "@prisma/client";

const SALT_ROUNDS = 10;

/** 哈希密码 */
export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, SALT_ROUNDS);
}

/** 验证密码 */
export async function verifyPassword(
  password: string,
  hash: string
): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

/** 把用户信息写入 httpOnly session cookie */
export async function setSession(
  userId: number,
  role: string
): Promise<void> {
  const session = await getSession();
  session.userId = userId;
  session.role = role;
  await session.save();
}

/** 清除 session cookie（退出登录） */
export async function clearSession(): Promise<void> {
  const session = await getSession();
  session.destroy();
}

/** 获取当前登录用户的完整信息，未登录返回 null */
export async function getCurrentUser(): Promise<Omit<User, "passwordHash"> | null> {
  const session = await getSession();
  if (!session.userId) return null;

  const user = await prisma.user.findUnique({
    where: { id: session.userId },
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
      createdAt: true,
      updatedAt: true,
    },
  });

  return user;
}

/** 校验管理员权限，非管理员抛出 Response 可读的错误 */
export async function requireAdmin(): Promise<void> {
  const session = await getSession();
  if (!session.userId || session.role !== "ADMIN") {
    throw new Error("FORBIDDEN");
  }
}
