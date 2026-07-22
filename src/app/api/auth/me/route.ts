import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";

/**
 * GET /api/auth/me — 获取当前登录用户信息
 * 未登录返回 null
 */
export async function GET() {
  const user = await getCurrentUser();
  return NextResponse.json({ data: user });
}
