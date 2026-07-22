import { prisma } from "@/lib/prisma";
import { ProductForm } from "../../ProductForm";

interface EditProductPageProps {
  params: Promise<{ id: string }>;
}

/**
 * 编辑商品页 — 直接查数据库获取商品数据
 */
export default async function EditProductPage({ params }: EditProductPageProps) {
  const { id } = await params;
  const product = await prisma.product.findUnique({
    where: { id: Number(id) },
    include: { category: { select: { id: true, name: true } } },
  });

  if (!product) {
    return <div className="text-sm text-zinc-400 py-10">商品不存在</div>;
  }

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">编辑商品</h1>
      <ProductForm initial={product} />
    </div>
  );
}
