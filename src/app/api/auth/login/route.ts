import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyPassword, setSession } from "@/lib/auth";

// 有效的 bcrypt 哈希（60 字符）—— 用户不存在时也执行 bcrypt 计算，防时序攻击
const DUMMY_HASH = "$2b$10$W7iC7pJkOXiG8dlHjtS0DeBJiCZbUrxQq/BUchXGU8IY1S.mG8P/q";

/**
 * POST /api/auth/login — 登录
 * 失败时统一返回模糊提示 + 恒定时间比对，防止撞库和时序攻击
 */
export async function POST(request: NextRequest) {
  try {
    const { email, password } = await request.json();

    // 参数校验
    if (!email || !password) {
      return NextResponse.json({ error: "邮箱和密码不能为空" }, { status: 400 });
    }

    const trimmedEmail = email.trim().toLowerCase();

    // 查找用户
    const user = await prisma.user.findUnique({
      where: { email: trimmedEmail },
    });

    // 时序攻击防御：用户不存在时也用 bcrypt 对比虚拟哈希，使响应时间不可区分
    const passwordValid = user
      ? await verifyPassword(password, user.passwordHash)
      : await verifyPassword(password, DUMMY_HASH);

    if (!user || !passwordValid) {
      return NextResponse.json({ error: "邮箱或密码错误" }, { status: 401 });
    }

    // 写入 session
    await setSession(user.id, user.role);

    return NextResponse.json({
      data: { id: user.id, email: user.email, name: user.name, role: user.role },
    });
  } catch {
    return NextResponse.json({ error: "登录失败，请稍后重试" }, { status: 500 });
  }
}
