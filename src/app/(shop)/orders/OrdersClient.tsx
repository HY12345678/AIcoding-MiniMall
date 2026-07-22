"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { formatPrice } from "@/types";

interface OrderItem {
  id: number;
  price: number;
  quantity: number;
  product: { id: number; name: string; image: string };
}

interface Order {
  id: number;
  status: string;
  total: number;
  createdAt: string;
  items: OrderItem[];
}

/** 订单状态 → 中文标签 + 颜色 */
const statusConfig: Record<string, { label: string; className: string }> = {
  PENDING:    { label: "待付款", className: "bg-amber-100 text-amber-700" },
  PAID:       { label: "已支付", className: "bg-green-100 text-green-700" },
  SHIPPED:    { label: "已发货", className: "bg-blue-100 text-blue-700" },
  COMPLETED:  { label: "已完成", className: "bg-zinc-100 text-zinc-600" },
};

/**
 * 订单列表客户端组件
 */
export function OrdersClient() {
  const router = useRouter();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchOrders = useCallback(async () => {
    const res = await fetch("/api/orders");
    if (res.status === 401) {
      router.push("/login");
      return;
    }
    const json = await res.json();
    setOrders(json.data);
    setLoading(false);
  }, [router]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  if (loading) {
    return (
      <div className="flex justify-center py-20 text-zinc-400 text-sm">
        加载中…
      </div>
    );
  }

  if (orders.length === 0) {
    return (
      <div className="flex flex-col items-center py-20 text-zinc-400">
        <svg className="w-16 h-16 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
            d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
        <p className="text-sm mb-4">暂无订单</p>
        <button
          onClick={() => router.push("/")}
          className="px-4 py-2 text-sm rounded-lg bg-blue-600 text-white hover:bg-blue-700 transition-colors"
        >
          去逛逛
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {orders.map((order) => {
        const status = statusConfig[order.status] || statusConfig.PENDING;
        return (
          <Link
            key={order.id}
            href={`/orders/${order.id}`}
            className="block bg-white rounded-xl border border-zinc-200 p-4 hover:border-blue-300 transition-colors"
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm text-zinc-500">
                订单号 #{order.id}
              </span>
              <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${status.className}`}>
                {status.label}
              </span>
            </div>
            <div className="flex flex-wrap gap-2 mb-3">
              {order.items.slice(0, 4).map((item) => (
                <div key={item.id} className="w-12 h-12 rounded-lg bg-zinc-100 flex items-center justify-center text-zinc-300">
                  <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                      d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909M3.75 21h16.5A2.25 2.25 0 0022.5 18.75V5.25A2.25 2.25 0 0020.25 3H3.75A2.25 2.25 0 001.5 5.25v13.5A2.25 2.25 0 003.75 21z" />
                  </svg>
                </div>
              ))}
              {order.items.length > 4 && (
                <span className="text-xs text-zinc-400 self-center ml-1">
                  +{order.items.length - 4}
                </span>
              )}
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-zinc-500">
                {new Date(order.createdAt).toLocaleDateString("zh-CN")}
              </span>
              <span className="font-bold text-red-500">
                ¥{formatPrice(order.total)}
              </span>
            </div>
          </Link>
        );
      })}
    </div>
  );
}
