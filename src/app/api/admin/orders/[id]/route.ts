import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";

/** 合法的状态流转：当前状态 → 允许的下一状态 */
const ALLOWED_TRANSITIONS: Record<string, string[]> = {
  PENDING: ["PAID", "CANCELLED"],
  PAID: ["SHIPPED"],
  SHIPPED: ["COMPLETED"],
};

/**
 * PUT /api/admin/orders/[id] — 更新订单状态
 * Body: { status: string }
 * 仅允许合法流转：PENDING→PAID/CANCELLED, PAID→SHIPPED, SHIPPED→COMPLETED
 */
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try { await requireAdmin(); } catch { return NextResponse.json({ error: "无权限" }, { status: 403 }); }

  const { id } = await params;
  const { status } = await request.json();

  // 查询当前状态
  const order = await prisma.order.findUnique({
    where: { id: Number(id) },
    select: { status: true },
  });
  if (!order) {
    return NextResponse.json({ error: "订单不存在" }, { status: 404 });
  }

  // 检查是否为合法流转
  const allowed = ALLOWED_TRANSITIONS[order.status];
  if (!allowed || !allowed.includes(status)) {
    return NextResponse.json(
      { error: `不允许从 ${order.status} 变更到 ${status}` },
      { status: 400 }
    );
  }

  const updated = await prisma.order.update({
    where: { id: Number(id) },
    data: { status },
  });

  return NextResponse.json({ data: updated });
}
