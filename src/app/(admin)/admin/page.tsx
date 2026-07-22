import { prisma } from "@/lib/prisma";
import { formatPrice } from "@/types";

/**
 * 后台仪表盘 — 统计卡片 + 图表 + 近期订单
 */
export default async function AdminDashboard() {
  const [productCount, orderCount, userCount, revenue, statusBreakdown, recentOrders, categoryStats] =
    await Promise.all([
      prisma.product.count(),
      prisma.order.count(),
      prisma.user.count(),
      prisma.order.aggregate({
        _sum: { total: true },
        where: { status: { not: "CANCELLED" } },
      }),
      // 订单状态分布
      prisma.order.groupBy({
        by: ["status"],
        _count: true,
      }),
      // 近期 5 笔订单
      prisma.order.findMany({
        take: 5,
        orderBy: { createdAt: "desc" },
        include: {
          user: { select: { name: true } },
          items: { include: { product: { select: { name: true } } } },
        },
      }),
      // 分类商品数（图表用）
      prisma.category.findMany({
        select: { name: true, _count: { select: { products: true } } },
        orderBy: { products: { _count: "desc" } },
      }),
    ]);

  const totalRevenue = revenue._sum.total || 0;
  const statusMap = Object.fromEntries(
    statusBreakdown.map((s) => [s.status, s._count])
  );
  const maxCategory = Math.max(...categoryStats.map((c) => c._count.products), 1);

  const statusColors: Record<string, string> = {
    PENDING: "bg-amber-400",
    PAID: "bg-green-500",
    SHIPPED: "bg-blue-500",
    COMPLETED: "bg-zinc-400",
    CANCELLED: "bg-red-400",
  };

  const statusLabels: Record<string, string> = {
    PENDING: "待付款", PAID: "已支付", SHIPPED: "已发货",
    COMPLETED: "已完成", CANCELLED: "已取消",
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">仪表盘</h1>

      {/* 统计卡片 */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          icon={<RevenueIcon />}
          label="营业额"
          value={`¥${formatPrice(totalRevenue)}`}
          accent="text-blue-600"
          bg="bg-blue-50"
        />
        <StatCard
          icon={<OrderIcon />}
          label="订单数"
          value={orderCount}
          accent="text-green-600"
          bg="bg-green-50"
        />
        <StatCard
          icon={<ProductIcon />}
          label="商品数"
          value={productCount}
          accent="text-purple-600"
          bg="bg-purple-50"
        />
        <StatCard
          icon={<UserIcon />}
          label="用户数"
          value={userCount}
          accent="text-orange-600"
          bg="bg-orange-50"
        />
      </div>

      {/* 图表行 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* 订单状态分布 */}
        <div className="bg-white rounded-xl border border-zinc-200 p-5">
          <h3 className="text-sm font-medium text-zinc-700 mb-4">订单状态分布</h3>
          <div className="space-y-3">
            {Object.entries(statusLabels).map(([key, label]) => {
              const count = statusMap[key] || 0;
              const pct = orderCount > 0 ? Math.round((count / orderCount) * 100) : 0;
              return (
                <div key={key}>
                  <div className="flex justify-between text-xs text-zinc-500 mb-1">
                    <span>{label}</span>
                    <span>{count} 单 ({pct}%)</span>
                  </div>
                  <div className="h-2 bg-zinc-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all ${statusColors[key]}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* 分类商品数柱状图 */}
        <div className="bg-white rounded-xl border border-zinc-200 p-5">
          <h3 className="text-sm font-medium text-zinc-700 mb-4">各分类商品数</h3>
          {categoryStats.length === 0 ? (
            <p className="text-sm text-zinc-400">暂无数据</p>
          ) : (
            <div className="space-y-2">
              {categoryStats.map((cat) => {
                const pct = Math.round((cat._count.products / maxCategory) * 100);
                return (
                  <div key={cat.name} className="flex items-center gap-3">
                    <span className="text-xs text-zinc-600 w-20 truncate">{cat.name}</span>
                    <div className="flex-1 h-6 bg-zinc-100 rounded overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-blue-400 to-blue-500 rounded flex items-center justify-end pr-2"
                        style={{ width: `${pct}%` }}
                      >
                        <span className="text-xs text-white font-medium">
                          {cat._count.products}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* 近期订单 */}
      <div className="bg-white rounded-xl border border-zinc-200 p-5">
        <h3 className="text-sm font-medium text-zinc-700 mb-4">近期订单</h3>
        {recentOrders.length === 0 ? (
          <p className="text-sm text-zinc-400">暂无订单</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b border-zinc-100">
                <tr>
                  <th className="text-left py-2 px-3 font-medium text-zinc-500">订单号</th>
                  <th className="text-left py-2 px-3 font-medium text-zinc-500">用户</th>
                  <th className="text-left py-2 px-3 font-medium text-zinc-500">商品</th>
                  <th className="text-right py-2 px-3 font-medium text-zinc-500">金额</th>
                  <th className="text-center py-2 px-3 font-medium text-zinc-500">状态</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-50">
                {recentOrders.map((o) => (
                  <tr key={o.id} className="hover:bg-zinc-50">
                    <td className="py-2 px-3 text-zinc-400">#{o.id}</td>
                    <td className="py-2 px-3">{o.user.name}</td>
                    <td className="py-2 px-3 text-zinc-500 text-xs">
                      {o.items.map((i) => i.product.name).join("、")}
                    </td>
                    <td className="py-2 px-3 text-right text-red-500 font-medium">
                      ¥{formatPrice(o.total)}
                    </td>
                    <td className="py-2 px-3 text-center">
                      <span className={`text-xs px-2 py-0.5 rounded-full text-white ${statusColors[o.status]}`}>
                        {statusLabels[o.status]}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

/** 统计卡片 */
function StatCard({
  icon, label, value, accent, bg,
}: {
  icon: React.ReactNode; label: string; value: React.ReactNode;
  accent: string; bg: string;
}) {
  return (
    <div className="bg-white rounded-xl border border-zinc-200 p-4 flex items-center gap-4">
      <div className={`w-11 h-11 rounded-lg flex items-center justify-center shrink-0 ${bg} ${accent}`}>
        {icon}
      </div>
      <div className="min-w-0">
        <p className="text-xs text-zinc-400">{label}</p>
        <p className="text-xl font-bold mt-0.5">{value}</p>
      </div>
    </div>
  );
}

/* SVG 图标 */
const RevenueIcon = () => (
  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v12m-3-2.818l.879.659c1.171.879 3.07.879 4.242 0 1.172-.879 1.172-2.303 0-3.182C13.536 12.219 12.768 12 12 12c-.725 0-1.45-.22-2.003-.659-1.106-.879-1.106-2.303 0-3.182s2.9-.879 4.006 0l.415.33M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
  </svg>
);

const OrderIcon = () => (
  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
  </svg>
);

const ProductIcon = () => (
  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
  </svg>
);

const UserIcon = () => (
  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
  </svg>
);
