import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import type { Prisma } from "@prisma/client";

const PAGE_SIZE = 9;

/**
 * GET /api/products — 商品列表
 * 查询参数：search（模糊搜索名称）, category（按分类 slug 筛选）, page（分页，默认1）
 */
export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const search = searchParams.get("search") || undefined;
  const category = searchParams.get("category") || undefined;
  const page = Math.max(1, Number(searchParams.get("page")) || 1);

  // 构建查询条件
  const where: Prisma.ProductWhereInput = {
    status: "ACTIVE",
    ...(search && {
      name: { contains: search },
    }),
    ...(category && {
      category: { slug: category },
    }),
  };

  const [products, total] = await Promise.all([
    prisma.product.findMany({
      where,
      include: { category: { select: { id: true, name: true, slug: true } } },
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
    }),
    prisma.product.count({ where }),
  ]);

  return NextResponse.json({
    data: products,
    total,
    page,
    totalPages: Math.ceil(total / PAGE_SIZE),
  });
}
