"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { formatPrice } from "@/types";

interface CartItem {
  id: number;
  productId: number;
  quantity: number;
  product: {
    id: number;
    name: string;
    price: number;
    image: string;
    stock: number;
  };
}

/**
 * 购物车客户端组件 — 列表 + 数量调整 + 删除 + 总价
 */
export function CartPageClient() {
  const router = useRouter();
  const [items, setItems] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [submitting, setSubmitting] = useState(false);

  // 加载购物车
  const fetchCart = useCallback(async () => {
    const res = await fetch("/api/cart");
    if (res.status === 401) {
      router.push("/login");
      return;
    }
    if (!res.ok) {
      setError("加载失败");
      return;
    }
    const json = await res.json();
    setItems(json.data);
    setLoading(false);
  }, [router]);

  useEffect(() => {
    fetchCart();
  }, [fetchCart]);

  // 修改数量
  const updateQuantity = async (id: number, quantity: number) => {
    const res = await fetch(`/api/cart/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ quantity }),
    });
    if (res.ok) {
      fetchCart();
    } else {
      const json = await res.json();
      setError(json.error || "更新失败");
      setTimeout(() => setError(""), 2000);
    }
  };

  // 删除项
  const removeItem = async (id: number) => {
    const res = await fetch(`/api/cart/${id}`, { method: "DELETE" });
    if (res.ok) {
      fetchCart();
    }
  };

  // 提交订单
  const handleSubmitOrder = async () => {
    setSubmitting(true);
    setError("");
    const res = await fetch("/api/orders", { method: "POST" });
    if (res.ok) {
      const json = await res.json();
      router.push(`/orders/${json.data.id}`);
    } else {
      const json = await res.json();
      setError(json.error || "下单失败");
      setSubmitting(false);
    }
  };

  // 总价
  const total = items.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  );

  if (loading) {
    return (
      <div className="flex justify-center py-20 text-zinc-400 text-sm">
        加载中…
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center py-20 text-zinc-400">
        <svg className="w-16 h-16 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
            d="M2.25 3h1.386c.51 0 .955.343 1.087.835l.383 1.437M7.5 14.25a3 3 0 00-3 3h15.75m-12.75-3h11.218c1.121-2.3 2.1-4.684 2.924-7.138a60.114 60.114 0 00-16.536-1.84M7.5 14.25L5.106 5.272M6 20.25a.75.75 0 11-1.5 0 .75.75 0 011.5 0zm12.75 0a.75.75 0 11-1.5 0 .75.75 0 011.5 0z" />
        </svg>
        <p className="text-sm mb-4">购物车是空的</p>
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
      {error && (
        <div className="bg-red-50 text-red-600 text-sm rounded-lg px-4 py-2.5">
          {error}
        </div>
      )}

      {/* 购物车列表 */}
      {items.map((item) => (
        <div
          key={item.id}
          className="flex items-center gap-4 bg-white rounded-xl border border-zinc-200 p-4"
        >
          {/* 图片占位 */}
          <div className="w-20 h-20 shrink-0 rounded-lg bg-zinc-100 flex items-center justify-center text-zinc-300">
            <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909M3.75 21h16.5A2.25 2.25 0 0022.5 18.75V5.25A2.25 2.25 0 0020.25 3H3.75A2.25 2.25 0 001.5 5.25v13.5A2.25 2.25 0 003.75 21z" />
            </svg>
          </div>

          {/* 商品信息 */}
          <div className="flex-1 min-w-0">
            <h3 className="text-sm font-medium text-zinc-900 truncate">
              {item.product.name}
            </h3>
            <p className="text-sm text-red-500 font-bold mt-1">
              ¥{formatPrice(item.product.price)}
            </p>
          </div>

          {/* 数量调整 */}
          <div className="flex items-center gap-1">
            <button
              onClick={() =>
                item.quantity > 1 && updateQuantity(item.id, item.quantity - 1)
              }
              disabled={item.quantity <= 1}
              className="w-7 h-7 rounded-lg border border-zinc-200 text-sm flex items-center justify-center hover:bg-zinc-50 disabled:opacity-30 disabled:cursor-not-allowed"
            >
              −
            </button>
            <span className="w-9 text-center text-sm">{item.quantity}</span>
            <button
              onClick={() => updateQuantity(item.id, item.quantity + 1)}
              className="w-7 h-7 rounded-lg border border-zinc-200 text-sm flex items-center justify-center hover:bg-zinc-50"
            >
              +
            </button>
          </div>

          {/* 小计 */}
          <div className="w-20 text-right text-sm font-medium text-zinc-900">
            ¥{formatPrice(item.product.price * item.quantity)}
          </div>

          {/* 删除 */}
          <button
            onClick={() => removeItem(item.id)}
            className="text-zinc-400 hover:text-red-500 transition-colors text-sm"
          >
            删除
          </button>
        </div>
      ))}

      {/* 底部结算栏 */}
      <div className="sticky bottom-0 bg-white border-t border-zinc-200 -mx-4 px-4 py-4">
        <div className="max-w-3xl mx-auto flex items-center justify-between">
          <div>
            <span className="text-sm text-zinc-500">合计 </span>
            <span className="text-xl font-bold text-red-500">
              ¥{formatPrice(total)}
            </span>
          </div>
          <button
            onClick={handleSubmitOrder}
            disabled={submitting}
            className="px-8 h-11 rounded-xl bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 disabled:opacity-50 transition-colors"
          >
            {submitting ? "提交中…" : "提交订单"}
          </button>
        </div>
      </div>
    </div>
  );
}
