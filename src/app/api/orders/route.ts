import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";

/**
 * POST /api/orders — 从购物车创建订单
 * 事务内完成：校验库存 + 原子扣减 + 创建订单 + 清空购物车
 * 使用 stock >= quantity 条件更新防止并发超卖
 */
export async function POST() {
  const session = await getSession();
  if (!session.userId) {
    return NextResponse.json({ error: "请先登录" }, { status: 401 });
  }

  try {
    // 查购物车
    const cartItems = await prisma.cartItem.findMany({
      where: { userId: session.userId },
      include: {
        product: { select: { id: true, name: true, price: true, stock: true, status: true } },
      },
    });

    if (cartItems.length === 0) {
      return NextResponse.json({ error: "购物车为空" }, { status: 400 });
    }

    // 校验库存
    const outOfStock: string[] = [];
    let total = 0;
    const orderItemsData: { productId: number; price: number; quantity: number }[] = [];

    for (const item of cartItems) {
      if (item.product.status !== "ACTIVE") {
        outOfStock.push(`${item.product.name} 已下架`);
        continue;
      }
      if (item.quantity > item.product.stock) {
        outOfStock.push(`${item.product.name} 库存不足（需 ${item.quantity}，剩 ${item.product.stock}）`);
        continue;
      }
      orderItemsData.push({
        productId: item.productId,
        price: item.product.price,
        quantity: item.quantity,
      });
      total += item.product.price * item.quantity;
    }

    if (outOfStock.length > 0) {
      return NextResponse.json(
        { error: "部分商品无法下单", details: outOfStock },
        { status: 400 }
      );
    }

    // 事务：原子扣库存（防并发超卖）+ 建订单 + 清购物车
    const order = await prisma.$transaction(async (tx) => {
      // 用 stock >= quantity 条件 updateMany，影响 0 条则说明并发超卖
      for (const oi of orderItemsData) {
        const result = await tx.product.updateMany({
          where: { id: oi.productId, stock: { gte: oi.quantity } },
          data: { stock: { decrement: oi.quantity } },
        });
        if (result.count === 0) {
          throw new Error("STOCK_INSUFFICIENT");
        }
      }

      const created = await tx.order.create({
        data: {
          userId: session.userId!,
          status: "PENDING",
          total,
          items: { create: orderItemsData },
        },
        include: { items: true },
      });

      await tx.cartItem.deleteMany({
        where: { userId: session.userId! },
      });

      return created;
    });

    return NextResponse.json({ data: { id: order.id } });
  } catch (error) {
    if (error instanceof Error && error.message === "STOCK_INSUFFICIENT") {
      return NextResponse.json(
        { error: "库存不足，请返回购物车重新提交" },
        { status: 400 }
      );
    }
    return NextResponse.json({ error: "下单失败" }, { status: 500 });
  }
}

/**
 * GET /api/orders — 我的订单列表
 */
export async function GET() {
  const session = await getSession();
  if (!session.userId) {
    return NextResponse.json({ error: "请先登录" }, { status: 401 });
  }

  const orders = await prisma.order.findMany({
    where: { userId: session.userId },
    include: {
      items: {
        include: {
          product: { select: { id: true, name: true, image: true } },
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ data: orders });
}
