import { prisma } from "@/lib/prisma";
import { ProductCard } from "@/components/shared/ProductCard";
import { SearchBar } from "@/components/shared/SearchBar";
import { Pagination } from "@/components/shared/Pagination";

const PAGE_SIZE = 9;

interface HomePageProps {
  searchParams: Promise<{ search?: string; category?: string; page?: string }>;
}

/**
 * 首页 — 商品网格展示 + 搜索 + 分类筛选 + 分页
 * 使用 Server Component 直接查询数据库
 */
export default async function HomePage({ searchParams }: HomePageProps) {
  const params = await searchParams;
  const search = params.search || undefined;
  const category = params.category || undefined;
  const page = Math.max(1, Number(params.page) || 1);

  // 并行获取分类和商品
  const [categories, productsData] = await Promise.all([
    prisma.category.findMany({
      include: {
        _count: {
          select: { products: { where: { status: "ACTIVE" } } },
        },
      },
      orderBy: { name: "asc" },
    }),
    prisma.product.findMany({
      where: {
        status: "ACTIVE",
        ...(search && { name: { contains: search } }),
        ...(category && { category: { slug: category } }),
      },
      select: { id: true, name: true, price: true, image: true, stock: true },
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
    }),
  ]);

  // 单独查询总数（filter 相同条件）
  const total = await prisma.product.count({
    where: {
      status: "ACTIVE",
      ...(search && { name: { contains: search } }),
      ...(category && { category: { slug: category } }),
    },
  });

  const totalPages = Math.ceil(total / PAGE_SIZE);

  return (
    <div className="space-y-6">
      {/* 搜索栏 + 分类标签 */}
      <SearchBar categories={categories} />

      {/* 商品网格 */}
      {productsData.length > 0 ? (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {productsData.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
          <Pagination page={page} totalPages={totalPages} />
        </>
      ) : (
        <div className="flex flex-col items-center justify-center py-20 text-zinc-400">
          <svg className="w-16 h-16 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
              d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
          </svg>
          <p className="text-sm">没有找到相关商品</p>
        </div>
      )}
    </div>
  );
}
