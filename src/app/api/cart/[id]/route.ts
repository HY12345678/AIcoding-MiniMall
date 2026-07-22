import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";

/**
 * PUT /api/cart/[id] — 修改购物车项数量
 * Body: { quantity: number }
 */
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session.userId) {
    return NextResponse.json({ error: "请先登录" }, { status: 401 });
  }

  try {
    const { id } = await params;
    const cartItemId = Number(id);
    const { quantity } = await request.json();

    if (!quantity || quantity < 1) {
      return NextResponse.json({ error: "数量无效" }, { status: 400 });
    }

    // 校验该项属于当前用户
    const item = await prisma.cartItem.findUnique({
      where: { id: cartItemId },
      include: { product: { select: { stock: true } } },
    });

    if (!item || item.userId !== session.userId) {
      return NextResponse.json({ error: "购物车项不存在" }, { status: 404 });
    }

    // 库存检查
    if (quantity > item.product.stock) {
      return NextResponse.json(
        { error: `库存不足，当前库存 ${item.product.stock} 件` },
        { status: 400 }
      );
    }

    await prisma.cartItem.update({
      where: { id: cartItemId },
      data: { quantity },
    });

    return NextResponse.json({ data: null });
  } catch {
    return NextResponse.json({ error: "更新失败" }, { status: 500 });
  }
}

/**
 * DELETE /api/cart/[id] — 删除购物车项
 */
export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session.userId) {
    return NextResponse.json({ error: "请先登录" }, { status: 401 });
  }

  try {
    const { id } = await params;
    const cartItemId = Number(id);

    // 校验该项属于当前用户
    const item = await prisma.cartItem.findUnique({
      where: { id: cartItemId },
    });

    if (!item || item.userId !== session.userId) {
      return NextResponse.json({ error: "购物车项不存在" }, { status: 404 });
    }

    await prisma.cartItem.delete({ where: { id: cartItemId } });

    return NextResponse.json({ data: null });
  } catch {
    return NextResponse.json({ error: "删除失败" }, { status: 500 });
  }
}
