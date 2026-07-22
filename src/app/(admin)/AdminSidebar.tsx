"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/admin", label: "仪表盘", icon: "📊" },
  { href: "/admin/products", label: "商品管理", icon: "📦" },
  { href: "/admin/orders", label: "订单管理", icon: "📋" },
  { href: "/admin/categories", label: "分类管理", icon: "🏷️" },
];

/**
 * 后台侧边栏导航
 */
export function AdminSidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-52 bg-white border-r border-zinc-200 shrink-0">
      <div className="h-14 flex items-center px-4 font-bold text-blue-600 border-b border-zinc-100">
        MiniMall 后台
      </div>
      <nav className="p-3 space-y-1">
        {links.map((link) => {
          // 仪表盘精确匹配，其他路径前缀匹配
          const active = link.href === "/admin"
            ? pathname === "/admin"
            : pathname === link.href || pathname.startsWith(link.href + "/");
          return (
            <Link
              key={link.href}
              href={link.href}
              className={`flex items-center gap-2 px-3 py-2 text-sm rounded-lg transition-colors ${
                active
                  ? "bg-blue-50 text-blue-700 font-medium"
                  : "text-zinc-600 hover:bg-zinc-100"
              }`}
            >
              <span>{link.icon}</span>
              {link.label}
            </Link>
          );
        })}
      </nav>
      <div className="absolute bottom-4 left-4">
        <Link href="/" className="text-xs text-zinc-400 hover:text-zinc-600">
          ← 返回商城
        </Link>
      </div>
    </aside>
  );
}
