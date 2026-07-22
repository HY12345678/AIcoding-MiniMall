import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import { AdminSidebar } from "./AdminSidebar";

/**
 * 后台布局 — 验证 ADMIN 角色 + 侧边栏
 */
export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession();
  if (!session.userId || session.role !== "ADMIN") {
    redirect("/login");
  }

  return (
    <div className="flex min-h-screen bg-zinc-50">
      <AdminSidebar />
      <div className="flex-1 flex flex-col">
        {/* 顶部栏 */}
        <div className="h-14 bg-white border-b border-zinc-200 flex items-center justify-end px-6 gap-3">
          <a
            href="/"
            className="text-xs text-zinc-500 hover:text-blue-600 transition-colors flex items-center gap-1"
          >
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            返回商城
          </a>
        </div>
        <main className="flex-1 p-6">{children}</main>
      </div>
    </div>
  );
}
