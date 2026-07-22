"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { formatPrice } from "@/types";

interface OrderItem {
  id: number; price: number; quantity: number;
  product: { id: number; name: string };
}

interface Order {
  id: number; status: string; total: number; createdAt: string;
  user: { id: number; name: string; email: string };
  items: OrderItem[];
}

const statusLabel: Record<string, string> = {
  PENDING: "待付款", PAID: "已支付", SHIPPED: "已发货", COMPLETED: "已完成", CANCELLED: "已取消",
};

const nextStatus: Record<string, string[]> = {
  PENDING: ["PAID", "CANCELLED"],
  PAID: ["SHIPPED"],
  SHIPPED: ["COMPLETED"],
};

/**
 * 订单管理 — 表格列表 + 状态流转
 */
export default function AdminOrdersPage() {
  const router = useRouter();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchOrders = useCallback(async () => {
    const res = await fetch("/api/admin/orders");
    if (res.status === 403) { router.push("/login"); return; }
    const json = await res.json();
    setOrders(json.data);
    setLoading(false);
  }, [router]);

  useEffect(() => { fetchOrders(); }, [fetchOrders]);

  const updateStatus = async (id: number, status: string) => {
    await fetch(`/api/admin/orders/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    fetchOrders();
  };

  if (loading) return <div className="text-sm text-zinc-400 py-10">加载中…</div>;

  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">订单管理</h1>
      <div className="bg-white rounded-xl border border-zinc-200 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-zinc-50 border-b border-zinc-200">
            <tr>
              <th className="text-left px-4 py-3 font-medium text-zinc-500">订单号</th>
              <th className="text-left px-4 py-3 font-medium text-zinc-500">用户</th>
              <th className="text-left px-4 py-3 font-medium text-zinc-500">商品</th>
              <th className="text-right px-4 py-3 font-medium text-zinc-500">金额</th>
              <th className="text-center px-4 py-3 font-medium text-zinc-500">状态</th>
              <th className="text-center px-4 py-3 font-medium text-zinc-500">操作</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-100">
            {orders.map((o) => (
              <tr key={o.id} className="hover:bg-zinc-50">
                <td className="px-4 py-3 text-zinc-400">#{o.id}</td>
                <td className="px-4 py-3">
                  <p className="font-medium">{o.user.name}</p>
                  <p className="text-xs text-zinc-400">{o.user.email}</p>
                </td>
                <td className="px-4 py-3">
                  <div className="flex flex-wrap gap-1">
                    {o.items.map((item) => (
                      <span key={item.id} className="text-xs bg-zinc-100 px-1.5 py-0.5 rounded">
                        {item.product.name} × {item.quantity}
                      </span>
                    ))}
                  </div>
                </td>
                <td className="px-4 py-3 text-right text-red-500 font-medium">
                  ¥{formatPrice(o.total)}
                </td>
                <td className="px-4 py-3 text-center">
                  <span className={`text-xs px-2 py-0.5 rounded-full ${
                    o.status === "PAID" ? "bg-green-100 text-green-700"
                    : o.status === "PENDING" ? "bg-amber-100 text-amber-700"
                    : o.status === "SHIPPED" ? "bg-blue-100 text-blue-700"
                    : o.status === "CANCELLED" ? "bg-red-100 text-red-600"
                    : "bg-zinc-100 text-zinc-500"
                  }`}>
                    {statusLabel[o.status] || o.status}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <div className="flex justify-center gap-1">
                    {(nextStatus[o.status] || []).map((ns) => (
                      <button
                        key={ns}
                        onClick={() => updateStatus(o.id, ns)}
                        className="text-xs px-2 py-1 rounded bg-blue-50 text-blue-600 hover:bg-blue-100"
                      >
                        {statusLabel[ns]}
                      </button>
                    ))}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
