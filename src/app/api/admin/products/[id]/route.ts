import { NextRequest, NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";

const VALID_STATUSES = ["ACTIVE", "ARCHIVED"];

/**
 * GET /api/admin/products/[id] — 商品详情
 */
export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try { await requireAdmin(); } catch { return NextResponse.json({ error: "无权限" }, { status: 403 }); }

  const { id } = await params;
  const product = await prisma.product.findUnique({
    where: { id: Number(id) },
    include: { category: { select: { id: true, name: true } } },
  });
  if (!product) return NextResponse.json({ error: "商品不存在" }, { status: 404 });
  return NextResponse.json({ data: product });
}

/**
 * PUT /api/admin/products/[id] — 更新商品
 */
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try { await requireAdmin(); } catch { return NextResponse.json({ error: "无权限" }, { status: 403 }); }

  const { id } = await params;
  const body = await request.json();
  const { name, description, price, image, stock, categoryId, status } = body;

  // status 校验
  if (status !== undefined && !VALID_STATUSES.includes(status)) {
    return NextResponse.json({ error: "状态值无效" }, { status: 400 });
  }

  // price 校验
  if (price !== undefined && price !== null) {
    const priceNum = Number(price);
    if (!Number.isFinite(priceNum) || priceNum < 0) {
      return NextResponse.json({ error: "价格不合法" }, { status: 400 });
    }
  }

  const updated = await prisma.product.update({
    where: { id: Number(id) },
    data: {
      ...(name !== undefined && { name }),
      ...(description !== undefined && { description }),
      ...(price !== undefined && price !== null && { price: Number(price) }),
      ...(image !== undefined && { image }),
      ...(stock !== undefined && stock !== null && { stock: Number(stock) }),
      ...(categoryId !== undefined && { categoryId: Number(categoryId) }),
      ...(status !== undefined && { status }),
    },
  });

  return NextResponse.json({ data: updated });
}

/**
 * DELETE /api/admin/products/[id] — 删除商品
 * 捕获外键约束错误，提示用户先清理关联数据
 */
export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try { await requireAdmin(); } catch { return NextResponse.json({ error: "无权限" }, { status: 403 }); }

  const { id } = await params;
  try {
    await prisma.product.delete({ where: { id: Number(id) } });
    return NextResponse.json({ data: null });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2003") {
      return NextResponse.json(
        { error: "该商品已被订单或购物车引用，无法直接删除，请先将其下架" },
        { status: 400 }
      );
    }
    return NextResponse.json({ error: "删除失败" }, { status: 500 });
  }
}
