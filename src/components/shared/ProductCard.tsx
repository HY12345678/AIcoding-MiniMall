import Link from "next/link";
import { formatPrice } from "@/types";

interface ProductCardProps {
  product: {
    id: number;
    name: string;
    price: number;
    image: string;
    stock: number;
  };
}

/**
 * 商品卡片组件 — 用于商品网格展示
 */
export function ProductCard({ product }: ProductCardProps) {
  return (
    <Link
      href={`/products/${product.id}`}
      className="group rounded-xl border border-zinc-200 overflow-hidden bg-white transition-shadow hover:shadow-md"
    >
      {/* 商品图片 */}
      <div className="aspect-square bg-zinc-100 flex items-center justify-center text-zinc-400 text-sm">
        {/* 图片占位 — 后续替换为真实图片 */}
        <svg className="w-16 h-16" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
            d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909M3.75 21h16.5A2.25 2.25 0 0022.5 18.75V5.25A2.25 2.25 0 0020.25 3H3.75A2.25 2.25 0 001.5 5.25v13.5A2.25 2.25 0 003.75 21z" />
        </svg>
      </div>
      <div className="p-3 space-y-1.5">
        <h3 className="text-sm font-medium text-zinc-900 truncate group-hover:text-blue-600 transition-colors">
          {product.name}
        </h3>
        <div className="flex items-center justify-between">
          <span className="text-base font-bold text-red-500">
            ¥{formatPrice(product.price)}
          </span>
          {product.stock > 0 ? (
            <span className="text-xs text-zinc-400">库存 {product.stock}</span>
          ) : (
            <span className="text-xs text-red-400">已售罄</span>
          )}
        </div>
      </div>
    </Link>
  );
}
