import { OrdersClient } from "./OrdersClient";

/**
 * 我的订单页面
 */
export default function OrdersPage() {
  return (
    <div className="max-w-3xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">我的订单</h1>
      <OrdersClient />
    </div>
  );
}
