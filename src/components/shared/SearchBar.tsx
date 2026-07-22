"use client";

import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { useEffect, useState, useCallback, useRef } from "react";

interface Category {
  id: number;
  name: string;
  slug: string;
  _count: { products: number };
}

interface SearchBarProps {
  categories: Category[];
}

/**
 * 搜索栏 + 分类标签切换组件
 */
export function SearchBar({ categories }: SearchBarProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const currentSearch = searchParams.get("search") || "";
  const currentCategory = searchParams.get("category") || "";
  const [keyword, setKeyword] = useState(currentSearch);

  // 用 ref 保存当前分类，避免防抖 timer 触发时读到过时的闭包值
  const currentCategoryRef = useRef(currentCategory);
  currentCategoryRef.current = currentCategory;

  // 关键词变化后 300ms 防抖搜索
  useEffect(() => {
    const timer = setTimeout(() => {
      updateParams(keyword, currentCategoryRef.current);
    }, 300);
    return () => clearTimeout(timer);
  }, [keyword]);

  const updateParams = useCallback(
    (search: string, category: string) => {
      const params = new URLSearchParams();
      if (search) params.set("search", search);
      if (category) params.set("category", category);
      router.push(`${pathname}?${params.toString()}`);
    },
    [pathname, router]
  );

  const handleCategoryClick = (slug: string) => {
    const newCategory = slug === currentCategory ? "" : slug;
    updateParams(keyword, newCategory);
  };

  return (
    <div className="space-y-4">
      {/* 搜索框 */}
      <div className="relative">
        <input
          type="text"
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
          placeholder="搜索商品名称…"
          className="w-full h-11 pl-10 pr-4 rounded-xl border border-zinc-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-shadow"
        />
        <svg
          className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400"
          fill="none" viewBox="0 0 24 24" stroke="currentColor"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
            d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
        </svg>
      </div>

      {/* 分类标签 */}
      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => updateParams(keyword, "")}
          className={`px-3 py-1.5 text-sm rounded-full transition-colors ${
            !currentCategory
              ? "bg-blue-600 text-white"
              : "bg-zinc-100 text-zinc-600 hover:bg-zinc-200"
          }`}
        >
          全部
        </button>
        {categories.map((cat) => (
          <button
            key={cat.id}
            onClick={() => handleCategoryClick(cat.slug)}
            className={`px-3 py-1.5 text-sm rounded-full transition-colors ${
              currentCategory === cat.slug
                ? "bg-blue-600 text-white"
                : "bg-zinc-100 text-zinc-600 hover:bg-zinc-200"
            }`}
          >
            {cat.name} ({cat._count.products})
          </button>
        ))}
      </div>
    </div>
  );
}
