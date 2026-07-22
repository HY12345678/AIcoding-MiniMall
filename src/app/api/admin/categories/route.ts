import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";

/**
 * GET /api/admin/categories — 分类列表（含商品数量）
 */
export async function GET() {
  try { await requireAdmin(); } catch { return NextResponse.json({ error: "无权限" }, { status: 403 }); }

  const categories = await prisma.category.findMany({
    include: { _count: { select: { products: true } } },
    orderBy: { name: "asc" },
  });

  return NextResponse.json({ data: categories });
}

/**
 * POST /api/admin/categories — 创建分类
 */
export async function POST(request: NextRequest) {
  try { await requireAdmin(); } catch { return NextResponse.json({ error: "无权限" }, { status: 403 }); }

  const { name, slug, description } = await request.json();

  if (!name || !slug) {
    return NextResponse.json({ error: "名称和标识为必填项" }, { status: 400 });
  }

  const existing = await prisma.category.findUnique({ where: { slug } });
  if (existing) {
    return NextResponse.json({ error: "标识已被占用" }, { status: 409 });
  }

  const category = await prisma.category.create({
    data: { name, slug, description: description || "" },
  });

  return NextResponse.json({ data: category });
}
