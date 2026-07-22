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
  const [error, setError] = useState(false);

  const handleAddToCart = async () => {
    setLoading(true);
    setError(false);
    try {
      const res = await fetch("/api/cart", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId, quantity: 1 }),
      });
      if (res.ok) {
        setAdded(true);
        setTimeout(() => setAdded(false), 2000);
      } else if (res.status === 401) {
        window.location.href = "/login";
      } else {
        setError(true);
      }
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  };

  const buttonText = added
    ? "✓ 已加入购物车"
    : error
      ? "添加失败，请重试"
      : disabled
        ? "暂时缺货"
        : loading
          ? "添加中…"
          : "加入购物车";

  const buttonClass = added
    ? "bg-green-600 text-white"
    : error
      ? "bg-red-500 text-white hover:bg-red-600"
      : disabled
        ? "bg-zinc-200 text-zinc-400 cursor-not-allowed"
        : "bg-blue-600 text-white hover:bg-blue-700 active:scale-[0.98]";

  return (
    <button
      onClick={handleAddToCart}
      disabled={disabled || loading}
      className={`w-full h-12 rounded-xl text-sm font-medium transition-all ${buttonClass}`}
    >
      {buttonText}
    </button>
  );
}
