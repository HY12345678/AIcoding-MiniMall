import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";

/**
 * GET /api/admin/products — 商品列表（含分类信息、含下架）
 */
export async function GET(request: NextRequest) {
  try { await requireAdmin(); } catch { return NextResponse.json({ error: "无权限" }, { status: 403 }); }

  const { searchParams } = request.nextUrl;
  const search = searchParams.get("search") || undefined;
  const category = searchParams.get("category") || undefined;
  const page = Math.max(1, Number(searchParams.get("page")) || 1);
  const pageSize = 10;

  const where = {
    ...(search && { name: { contains: search } }),
    ...(category && { category: { slug: category } }),
  };

  const [products, total] = await Promise.all([
    prisma.product.findMany({
      where,
      include: { category: { select: { id: true, name: true } } },
      orderBy: { updatedAt: "desc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
    prisma.product.count({ where }),
  ]);

  return NextResponse.json({
    data: products, total, page, totalPages: Math.ceil(total / pageSize),
  });
}

/**
 * POST /api/admin/products — 创建商品
 */
export async function POST(request: NextRequest) {
  try { await requireAdmin(); } catch { return NextResponse.json({ error: "无权限" }, { status: 403 }); }

  try {
    const body = await request.json();
    const { name, description, price, image, stock, categoryId } = body;

    if (!name || price === undefined || price === null || !categoryId) {
      return NextResponse.json({ error: "名称、价格、分类为必填项" }, { status: 400 });
    }

    const priceNum = Number(price);
    if (!Number.isFinite(priceNum) || priceNum < 0) {
      return NextResponse.json({ error: "价格不合法" }, { status: 400 });
    }

    const stockNum = Number(stock);
    if (stock !== undefined && stock !== null && (!Number.isFinite(stockNum) || stockNum < 0)) {
      return NextResponse.json({ error: "库存不合法" }, { status: 400 });
    }

    const product = await prisma.product.create({
      data: {
        name,
        description: description || "",
        price: priceNum,
        image: image || "",
        stock: Number.isFinite(stockNum) ? stockNum : 0,
        categoryId: Number(categoryId),
        status: "ACTIVE",
      },
    });

    return NextResponse.json({ data: product });
  } catch {
    return NextResponse.json({ error: "创建失败" }, { status: 500 });
  }
}
