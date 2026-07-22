import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyPassword, setSession } from "@/lib/auth";

/**
 * POST /api/auth/login — 登录
 * 失败时统一返回模糊提示，防止撞库攻击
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

    // 用户不存在或密码错误均返回统一模糊提示，防止撞库
    if (!user || !(await verifyPassword(password, user.passwordHash))) {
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
