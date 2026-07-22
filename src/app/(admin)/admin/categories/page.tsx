"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";

interface Category {
  id: number; name: string; slug: string; description: string | null;
  _count: { products: number };
}

/**
 * 分类管理 — 列表 + 新增表单
 */
export default function AdminCategoriesPage() {
  const router = useRouter();
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  // 新增表单
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [desc, setDesc] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const fetchCategories = useCallback(async () => {
    const res = await fetch("/api/admin/categories");
    if (res.status === 403) { router.push("/login"); return; }
    const json = await res.json();
    setCategories(json.data);
    setLoading(false);
  }, [router]);

  useEffect(() => { fetchCategories(); }, [fetchCategories]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !slug) { setError("名称和标识为必填项"); return; }
    setSaving(true); setError("");

    const res = await fetch("/api/admin/categories", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, slug, description: desc }),
    });

    if (res.ok) {
      setName(""); setSlug(""); setDesc("");
      fetchCategories();
    } else {
      const j = await res.json();
      setError(j.error || "创建失败");
    }
    setSaving(false);
  };

  const handleDelete = async (id: number) => {
    if (!confirm("确定删除该分类？")) return;
    const res = await fetch(`/api/admin/categories/${id}`, { method: "DELETE" });
    if (res.ok) {
      fetchCategories();
    } else {
      const j = await res.json();
      alert(j.error);
    }
  };

  if (loading) return <div className="text-sm text-zinc-400 py-10">加载中…</div>;

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">分类管理</h1>

      {/* 新增表单 */}
      <form onSubmit={handleCreate} className="bg-white rounded-xl border border-zinc-200 p-4 mb-6">
        <h3 className="text-sm font-medium mb-3">新增分类</h3>
        {error && <div className="bg-red-50 text-red-600 text-sm rounded-lg px-4 py-2.5 mb-3">{error}</div>}
        <div className="flex gap-3 items-end">
          <div className="flex-1">
            <label className="block text-xs text-zinc-500 mb-1">名称 *</label>
            <input value={name} onChange={(e) => setName(e.target.value)}
              className="w-full h-9 px-3 rounded-lg border border-zinc-200 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none" />
          </div>
          <div className="flex-1">
            <label className="block text-xs text-zinc-500 mb-1">标识（slug）*</label>
            <input value={slug} onChange={(e) => setSlug(e.target.value)} placeholder="如 electronics"
              className="w-full h-9 px-3 rounded-lg border border-zinc-200 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none" />
          </div>
          <div className="flex-1">
            <label className="block text-xs text-zinc-500 mb-1">描述</label>
            <input value={desc} onChange={(e) => setDesc(e.target.value)}
              className="w-full h-9 px-3 rounded-lg border border-zinc-200 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none" />
          </div>
          <button type="submit" disabled={saving}
            className="h-9 px-4 rounded-lg bg-blue-600 text-white text-sm hover:bg-blue-700 disabled:opacity-50">
            {saving ? "创建中…" : "创建"}
          </button>
        </div>
      </form>

      {/* 分类列表 */}
      <div className="bg-white rounded-xl border border-zinc-200 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-zinc-50 border-b border-zinc-200">
            <tr>
              <th className="text-left px-4 py-3 font-medium text-zinc-500">名称</th>
              <th className="text-left px-4 py-3 font-medium text-zinc-500">标识</th>
              <th className="text-left px-4 py-3 font-medium text-zinc-500">描述</th>
              <th className="text-center px-4 py-3 font-medium text-zinc-500">商品数</th>
              <th className="text-center px-4 py-3 font-medium text-zinc-500">操作</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-100">
            {categories.map((c) => (
              <tr key={c.id} className="hover:bg-zinc-50">
                <td className="px-4 py-3 font-medium">{c.name}</td>
                <td className="px-4 py-3 text-zinc-500">{c.slug}</td>
                <td className="px-4 py-3 text-zinc-400">{c.description || "—"}</td>
                <td className="px-4 py-3 text-center">{c._count.products}</td>
                <td className="px-4 py-3 text-center">
                  <button
                    onClick={() => handleDelete(c.id)}
                    disabled={c._count.products > 0}
                    className="text-xs text-red-500 hover:underline disabled:text-zinc-300 disabled:no-underline"
                  >
                    删除
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
