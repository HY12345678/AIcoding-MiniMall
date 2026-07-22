import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";

/**
 * GET /api/orders/[id] — 订单详情（需订单归属当前用户）
 */
export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session.userId) {
    return NextResponse.json({ error: "请先登录" }, { status: 401 });
  }

  const { id } = await params;
  const order = await prisma.order.findUnique({
    where: { id: Number(id) },
    include: {
      items: {
        include: {
          product: { select: { id: true, name: true, image: true } },
        },
      },
    },
  });

  if (!order || order.userId !== session.userId) {
    return NextResponse.json({ error: "订单不存在" }, { status: 404 });
  }

  return NextResponse.json({ data: order });
}

/**
 * PUT /api/orders/[id] — 模拟支付（PENDING → PAID）
 */
export async function PUT(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session.userId) {
    return NextResponse.json({ error: "请先登录" }, { status: 401 });
  }

  const { id } = await params;
  const order = await prisma.order.findUnique({
    where: { id: Number(id) },
  });

  if (!order || order.userId !== session.userId) {
    return NextResponse.json({ error: "订单不存在" }, { status: 404 });
  }

  if (order.status !== "PENDING") {
    return NextResponse.json({ error: "当前状态不可支付" }, { status: 400 });
  }

  const updated = await prisma.order.update({
    where: { id: Number(id) },
    data: { status: "PAID" },
  });

  return NextResponse.json({ data: updated });
}
