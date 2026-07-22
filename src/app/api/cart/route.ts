import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";

/**
 * GET /api/cart — 获取当前用户购物车（需登录）
 * 返回购物车行项，含关联商品详情
 */
export async function GET() {
  const session = await getSession();
  if (!session.userId) {
    return NextResponse.json({ error: "请先登录" }, { status: 401 });
  }

  const items = await prisma.cartItem.findMany({
    where: { userId: session.userId },
    include: {
      product: {
        select: {
          id: true, name: true, price: true, image: true, stock: true,
        },
      },
    },
    orderBy: { id: "asc" },
  });

  return NextResponse.json({ data: items });
}

/**
 * POST /api/cart — 加入购物车
 * Body: { productId: number, quantity?: number }
 * 已存在则累加数量，检查库存
 */
export async function POST(request: NextRequest) {
  const session = await getSession();
  if (!session.userId) {
    return NextResponse.json({ error: "请先登录" }, { status: 401 });
  }

  try {
    const { productId, quantity = 1 } = await request.json();

    if (!productId || quantity < 1) {
      return NextResponse.json({ error: "参数无效" }, { status: 400 });
    }

    // 查商品库存
    const product = await prisma.product.findUnique({
      where: { id: productId },
      select: { id: true, stock: true, status: true },
    });

    if (!product || product.status !== "ACTIVE") {
      return NextResponse.json({ error: "商品不存在或已下架" }, { status: 404 });
    }

    const existing = await prisma.cartItem.findUnique({
      where: {
        userId_productId: {
          userId: session.userId,
          productId,
        },
      },
    });

    const newQuantity = (existing?.quantity || 0) + quantity;

    // 库存检查
    if (newQuantity > product.stock) {
      return NextResponse.json(
        { error: `库存不足，当前库存 ${product.stock} 件` },
        { status: 400 }
      );
    }

    await prisma.cartItem.upsert({
      where: {
        userId_productId: {
          userId: session.userId,
          productId,
        },
      },
      create: {
        userId: session.userId,
        productId,
        quantity: newQuantity,
      },
      update: {
        quantity: newQuantity,
      },
    });

    return NextResponse.json({ data: null });
  } catch {
    return NextResponse.json({ error: "添加失败" }, { status: 500 });
  }
}
