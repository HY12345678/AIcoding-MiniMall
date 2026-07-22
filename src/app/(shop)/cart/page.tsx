import { CartPageClient } from "./CartPageClient";

/**
 * 购物车页面
 */
export default function CartPage() {
  return (
    <div className="max-w-3xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">购物车</h1>
      <CartPageClient />
    </div>
  );
}
