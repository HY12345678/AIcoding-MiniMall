import { prisma } from "@/lib/prisma";
import { formatPrice } from "@/types";
import { AddToCartButton } from "./AddToCartButton";

interface ProductDetailPageProps {
  params: Promise<{ id: string }>;
}

/**
 * 商品详情页 — 大图 + 信息 + 加入购物车
 * 使用 Server Component 直接查询数据库
 */
export default async function ProductDetailPage({ params }: ProductDetailPageProps) {
  const { id } = await params;
  const productId = Number(id);

  if (Number.isNaN(productId)) {
    return <ErrorView message="无效的商品 ID" />;
  }

  const product = await prisma.product.findUnique({
    where: { id: productId },
    include: { category: { select: { id: true, name: true, slug: true } } },
  });

  if (!product) {
    return <ErrorView message="商品不存在" />;
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
      {/* 左侧：商品图片 */}
      <div className="aspect-square bg-white rounded-xl border border-zinc-200 flex items-center justify-center text-zinc-300">
        <svg className="w-24 h-24" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
            d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909M3.75 21h16.5A2.25 2.25 0 0022.5 18.75V5.25A2.25 2.25 0 0020.25 3H3.75A2.25 2.25 0 001.5 5.25v13.5A2.25 2.25 0 003.75 21z" />
        </svg>
      </div>

      {/* 右侧：商品信息 */}
      <div className="space-y-5">
        {/* 分类面包屑 */}
        <div className="text-sm text-zinc-500">
          {product.category.name}
        </div>

        <h1 className="text-2xl font-bold text-zinc-900">{product.name}</h1>

        {/* 价格 */}
        <div className="flex items-baseline gap-1">
          <span className="text-3xl font-bold text-red-500">
            ¥{formatPrice(product.price)}
          </span>
          <span className="text-sm text-zinc-400">
            / 件
          </span>
        </div>

        {/* 库存 */}
        <div className="text-sm">
          {product.stock > 0 ? (
            <span className="text-zinc-500">库存 {product.stock} 件</span>
          ) : (
            <span className="text-red-500 font-medium">暂时缺货</span>
          )}
        </div>

        {/* 描述 */}
        <div className="pt-4 border-t border-zinc-100">
          <h3 className="text-sm font-medium text-zinc-700 mb-2">商品描述</h3>
          <p className="text-sm text-zinc-500 leading-relaxed">{product.description}</p>
        </div>

        {/* 加入购物车 */}
        <AddToCartButton productId={product.id} disabled={product.stock === 0} />
      </div>
    </div>
  );
}

/** 错误/空状态展示 */
function ErrorView({ message }: { message: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-zinc-400">
      <svg className="w-16 h-16 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
          d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />
      </svg>
      <p className="text-sm">{message}</p>
    </div>
  );
}
