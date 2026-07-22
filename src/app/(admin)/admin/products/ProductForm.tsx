"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

interface Category { id: number; name: string; slug: string }

/** 商品表单 — 新建 + 编辑共用 */
export function ProductForm({ initial }: { initial?: Record<string, unknown> }) {
  const router = useRouter();
  const isEdit = !!initial;
  const [categories, setCategories] = useState<Category[]>([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [name, setName] = useState((initial?.name as string) || "");
  const [description, setDescription] = useState((initial?.description as string) || "");
  const [price, setPrice] = useState(initial?.price ? String(Number(initial.price) / 100) : "");
  const [stock, setStock] = useState(String(initial?.stock || 0));
  const [image, setImage] = useState((initial?.image as string) || "");
  const [categoryId, setCategoryId] = useState(String(initial?.categoryId || ""));
  const [status, setStatus] = useState((initial?.status as string) || "ACTIVE");

  useEffect(() => {
    fetch("/api/admin/categories")
      .then((r) => r.json())
      .then((j) => setCategories(j.data));
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !price || !categoryId) {
      setError("名称、价格、分类为必填项"); return;
    }

    setSaving(true); setError("");
    const body = {
      name, description,
      price: Math.round(Number(price) * 100),
      stock: Number(stock),
      image: image || "",
      categoryId: Number(categoryId),
      status,
    };

    const url = isEdit ? `/api/admin/products/${initial!.id}` : "/api/admin/products";
    const method = isEdit ? "PUT" : "POST";
    const res = await fetch(url, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });

    if (res.ok) {
      router.push("/admin/products");
      router.refresh();
    } else {
      const j = await res.json();
      setError(j.error || "保存失败");
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="max-w-lg space-y-4">
      {error && <div className="bg-red-50 text-red-600 text-sm rounded-lg px-4 py-2.5">{error}</div>}

      <div>
        <label className="block text-sm font-medium text-zinc-700 mb-1">名称 *</label>
        <input value={name} onChange={(e) => setName(e.target.value)}
          className="w-full h-10 px-3 rounded-lg border border-zinc-200 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none" />
      </div>

      <div>
        <label className="block text-sm font-medium text-zinc-700 mb-1">描述</label>
        <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={3}
          className="w-full px-3 py-2 rounded-lg border border-zinc-200 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none" />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-zinc-700 mb-1">价格（元）*</label>
          <input type="number" step="0.01" value={price} onChange={(e) => setPrice(e.target.value)}
            className="w-full h-10 px-3 rounded-lg border border-zinc-200 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none" />
        </div>
        <div>
          <label className="block text-sm font-medium text-zinc-700 mb-1">库存</label>
          <input type="number" value={stock} onChange={(e) => setStock(e.target.value)}
            className="w-full h-10 px-3 rounded-lg border border-zinc-200 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none" />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-zinc-700 mb-1">图片路径</label>
        <input value={image} onChange={(e) => setImage(e.target.value)} placeholder="/products/xxx.jpg"
          className="w-full h-10 px-3 rounded-lg border border-zinc-200 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none" />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-zinc-700 mb-1">分类 *</label>
          <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)}
            className="w-full h-10 px-3 rounded-lg border border-zinc-200 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none">
            <option value="">请选择</option>
            {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </div>
        {isEdit && (
          <div>
            <label className="block text-sm font-medium text-zinc-700 mb-1">状态</label>
            <select value={status} onChange={(e) => setStatus(e.target.value)}
              className="w-full h-10 px-3 rounded-lg border border-zinc-200 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none">
              <option value="ACTIVE">上架</option>
              <option value="ARCHIVED">下架</option>
            </select>
          </div>
        )}
      </div>

      <button type="submit" disabled={saving}
        className="px-6 h-10 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 disabled:opacity-50">
        {saving ? "保存中…" : isEdit ? "保存修改" : "创建商品"}
      </button>
    </form>
  );
}
