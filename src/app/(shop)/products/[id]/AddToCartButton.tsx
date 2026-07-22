"use client";

import { useState } from "react";

interface AddToCartButtonProps {
  productId: number;
  disabled: boolean;
}

/**
 * "加入购物车"按钮 — Client Component
 * 点击后调用 API 加购，显示成功提示
 */
export function AddToCartButton({ productId, disabled }: AddToCartButtonProps) {
  const [loading, setLoading] = useState(false);
  const [added, setAdded] = useState(false);

  const handleAddToCart = async () => {
    setLoading(true);
    try {
      // 购物车 API 尚未实现，后续补充
      const res = await fetch("/api/cart/add", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId, quantity: 1 }),
      });
      if (res.ok) {
        setAdded(true);
        setTimeout(() => setAdded(false), 2000);
      }
    } catch {
      // 暂不处理
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      onClick={handleAddToCart}
      disabled={disabled || loading}
      className={`w-full h-12 rounded-xl text-sm font-medium transition-all ${
        added
          ? "bg-green-600 text-white"
          : disabled
            ? "bg-zinc-200 text-zinc-400 cursor-not-allowed"
            : "bg-blue-600 text-white hover:bg-blue-700 active:scale-[0.98]"
      }`}
    >
      {added ? "✓ 已加入购物车" : disabled ? "暂时缺货" : loading ? "添加中…" : "加入购物车"}
    </button>
  );
}
