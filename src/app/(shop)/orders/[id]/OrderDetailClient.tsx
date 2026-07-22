"use client";

import { useEffect, useState, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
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

const statusConfig: Record<string, { label: string; className: string }> = {
  PENDING:    { label: "待付款",   className: "bg-amber-100 text-amber-700" },
  PAID:       { label: "已支付",   className: "bg-green-100 text-green-700" },
  SHIPPED:    { label: "已发货",   className: "bg-blue-100 text-blue-700" },
  COMPLETED:  { label: "已完成",   className: "bg-zinc-100 text-zinc-600" },
};

/**
 * 订单详情客户端组件
 */
export function OrderDetailClient() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [paying, setPaying] = useState(false);
  const [error, setError] = useState("");

  const fetchOrder = useCallback(async () => {
    const res = await fetch(`/api/orders/${id}`);
    if (res.status === 401) { router.push("/login"); return; }
    if (!res.ok) { setError("订单不存在"); setLoading(false); return; }
    const json = await res.json();
    setOrder(json.data);
    setLoading(false);
  }, [id, router]);

  useEffect(() => { fetchOrder(); }, [fetchOrder]);

  /** 模拟支付 */
  const handlePay = async () => {
    setPaying(true);
    setError("");
    const res = await fetch(`/api/orders/${id}`, { method: "PUT" });
    if (res.ok) {
      fetchOrder();
    } else {
      const json = await res.json();
      setError(json.error || "支付失败");
    }
    setPaying(false);
  };

  if (loading) {
    return <div className="flex justify-center py-20 text-zinc-400 text-sm">加载中…</div>;
  }

  if (!order) {
    return (
      <div className="flex flex-col items-center py-20 text-zinc-400">
        <p className="text-sm">{error || "订单不存在"}</p>
      </div>
    );
  }

  const status = statusConfig[order.status] || statusConfig.PENDING;

  return (
    <div className="space-y-6">
      {/* 状态 + 操作 */}
      <div className="bg-white rounded-xl border border-zinc-200 p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <span className="text-sm text-zinc-500">订单号 #{order.id}</span>
            <span className={`ml-3 text-xs px-2 py-0.5 rounded-full font-medium ${status.className}`}>
              {status.label}
            </span>
          </div>
          <span className="text-sm text-zinc-400">
            {new Date(order.createdAt).toLocaleString("zh-CN")}
          </span>
        </div>

        {error && (
          <div className="bg-red-50 text-red-600 text-sm rounded-lg px-4 py-2.5 mb-4">
            {error}
          </div>
        )}

        {order.status === "PENDING" && (
          <button
            onClick={handlePay}
            disabled={paying}
            className="w-full h-11 rounded-xl bg-red-500 text-white text-sm font-medium hover:bg-red-600 disabled:opacity-50 transition-colors"
          >
            {paying ? "支付中…" : "去支付"}
          </button>
        )}
        {order.status === "PAID" && (
          <p className="text-sm text-zinc-400 text-center">等待卖家发货…</p>
        )}
        {order.status === "SHIPPED" && (
          <p className="text-sm text-zinc-400 text-center">商品运输中，请留意收货</p>
        )}
        {order.status === "COMPLETED" && (
          <p className="text-sm text-zinc-400 text-center">交易完成</p>
        )}
      </div>

      {/* 商品明细 */}
      <div className="bg-white rounded-xl border border-zinc-200 p-6">
        <h3 className="text-sm font-medium text-zinc-700 mb-4">商品明细</h3>
        <div className="space-y-3">
          {order.items.map((item) => (
            <div key={item.id} className="flex items-center gap-3">
              <div className="w-12 h-12 shrink-0 rounded-lg bg-zinc-100 flex items-center justify-center text-zinc-300">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                    d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909M3.75 21h16.5A2.25 2.25 0 0022.5 18.75V5.25A2.25 2.25 0 0020.25 3H3.75A2.25 2.25 0 001.5 5.25v13.5A2.25 2.25 0 003.75 21z" />
                </svg>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm text-zinc-900 truncate">{item.product.name}</p>
              </div>
              <span className="text-sm text-zinc-500">¥{formatPrice(item.price)} × {item.quantity}</span>
              <span className="text-sm font-medium text-zinc-900 w-20 text-right">
                ¥{formatPrice(item.price * item.quantity)}
              </span>
            </div>
          ))}
        </div>
        <div className="mt-4 pt-4 border-t border-zinc-100 flex justify-between items-center">
          <span className="text-sm text-zinc-500">合计</span>
          <span className="text-xl font-bold text-red-500">¥{formatPrice(order.total)}</span>
        </div>
      </div>

      {/* 返回 */}
      <button
        onClick={() => router.push("/orders")}
        className="text-sm text-zinc-500 hover:text-zinc-700 transition-colors"
      >
        ← 返回订单列表
      </button>
    </div>
  );
}
