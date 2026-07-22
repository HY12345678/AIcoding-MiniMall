import Link from "next/link";

/**
 * 前台布局 — 顶部导航栏 + 内容区 + 页脚
 */
export default function ShopLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex flex-col min-h-screen bg-zinc-50">
      {/* 导航栏 */}
      <header className="sticky top-0 z-40 bg-white border-b border-zinc-200 shadow-sm">
        <div className="max-w-6xl mx-auto flex items-center justify-between h-14 px-4">
          <Link href="/" className="text-lg font-bold text-blue-600">
            MiniMall
          </Link>
          <nav className="flex items-center gap-4 text-sm text-zinc-600">
            <Link href="/cart" className="hover:text-blue-600 transition-colors">
              购物车
            </Link>
            <Link href="/orders" className="hover:text-blue-600 transition-colors">
              我的订单
            </Link>
            <Link href="/login" className="hover:text-blue-600 transition-colors">
              登录
            </Link>
          </nav>
        </div>
      </header>

      {/* 主内容 */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 py-6">
        {children}
      </main>

      {/* 页脚 */}
      <footer className="border-t border-zinc-200 bg-white py-6 text-center text-sm text-zinc-400">
        MiniMall — 基于 Next.js 16 构建的微型电商演示项目
      </footer>
    </div>
  );
}
