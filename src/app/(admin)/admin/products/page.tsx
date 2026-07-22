"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { formatPrice } from "@/types";

interface Product {
  id: number; name: string; price: number; stock: number;
  status: string; image: string;
  category: { id: number; name: string };
}

const statusLabel: Record<string, string> = { ACTIVE: "上架", ARCHIVED: "下架" };

/**
 * 商品管理 — 表格列表
 */
export default function AdminProductsPage() {
  const router = useRouter();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const fetchProducts = useCallback(async (p: number) => {
    const res = await fetch(`/api/admin/products?page=${p}`);
    if (res.status === 403) { router.push("/login"); return; }
    const json = await res.json();
    setProducts(json.data);
    setPage(json.page);
    setTotalPages(json.totalPages);
    setLoading(false);
  }, [router]);

  useEffect(() => { fetchProducts(1); }, [fetchProducts]);

  const handleDelete = async (id: number) => {
    if (!confirm("确定删除该商品？")) return;
    await fetch(`/api/admin/products/${id}`, { method: "DELETE" });
    fetchProducts(page);
  };

  if (loading) return <div className="text-sm text-zinc-400 py-10">加载中…</div>;

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-2xl font-bold">商品管理</h1>
        <Link
          href="/admin/products/new"
          className="px-4 py-2 text-sm rounded-lg bg-blue-600 text-white hover:bg-blue-700"
        >
          + 新增商品
        </Link>
      </div>

      <div className="bg-white rounded-xl border border-zinc-200 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-zinc-50 border-b border-zinc-200">
            <tr>
              <th className="text-left px-4 py-3 font-medium text-zinc-500">ID</th>
              <th className="text-left px-4 py-3 font-medium text-zinc-500">名称</th>
              <th className="text-left px-4 py-3 font-medium text-zinc-500">分类</th>
              <th className="text-right px-4 py-3 font-medium text-zinc-500">价格</th>
              <th className="text-right px-4 py-3 font-medium text-zinc-500">库存</th>
              <th className="text-center px-4 py-3 font-medium text-zinc-500">状态</th>
              <th className="text-center px-4 py-3 font-medium text-zinc-500">操作</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-100">
            {products.map((p) => (
              <tr key={p.id} className="hover:bg-zinc-50">
                <td className="px-4 py-3 text-zinc-400">{p.id}</td>
                <td className="px-4 py-3 font-medium">{p.name}</td>
                <td className="px-4 py-3 text-zinc-500">{p.category.name}</td>
                <td className="px-4 py-3 text-right text-red-500 font-medium">
                  ¥{formatPrice(p.price)}
                </td>
                <td className="px-4 py-3 text-right">{p.stock}</td>
                <td className="px-4 py-3 text-center">
                  <span className={`text-xs px-2 py-0.5 rounded-full ${
                    p.status === "ACTIVE" ? "bg-green-100 text-green-700" : "bg-zinc-100 text-zinc-500"
                  }`}>
                    {statusLabel[p.status] || p.status}
                  </span>
                </td>
                <td className="px-4 py-3 text-center">
                  <div className="flex justify-center gap-2">
                    <Link
                      href={`/admin/products/${p.id}/edit`}
                      className="text-blue-600 hover:underline text-xs"
                    >
                      编辑
                    </Link>
                    <button
                      onClick={() => handleDelete(p.id)}
                      className="text-red-500 hover:underline text-xs"
                    >
                      删除
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* 分页 */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 mt-4">
          <button
            onClick={() => fetchProducts(page - 1)}
            disabled={page <= 1}
            className="px-3 py-1.5 text-sm rounded-lg border border-zinc-200 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-zinc-50"
          >
            上一页
          </button>
          <span className="text-sm text-zinc-500">
            {page} / {totalPages}
          </span>
          <button
            onClick={() => fetchProducts(page + 1)}
            disabled={page >= totalPages}
            className="px-3 py-1.5 text-sm rounded-lg border border-zinc-200 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-zinc-50"
          >
            下一页
          </button>
        </div>
      )}
    </div>
  );
}
