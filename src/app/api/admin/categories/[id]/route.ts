import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";

/**
 * DELETE /api/admin/categories/[id] — 删除分类（有关联商品时阻止）
 */
export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try { await requireAdmin(); } catch { return NextResponse.json({ error: "无权限" }, { status: 403 }); }

  const { id } = await params;

  const count = await prisma.product.count({
    where: { categoryId: Number(id) },
  });
  if (count > 0) {
    return NextResponse.json(
      { error: `该分类下还有 ${count} 个商品，无法删除` },
      { status: 400 }
    );
  }

  await prisma.category.delete({ where: { id: Number(id) } });
  return NextResponse.json({ data: null });
}
