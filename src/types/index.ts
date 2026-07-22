/** 商品列表查询参数 */
export interface ProductQuery {
  search?: string;
  category?: string;
  page?: string;
}

/** 分页响应 */
export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  totalPages: number;
}

/** 格式化价格：分 → 元（显示用，对非法输入返回 "0.00"） */
export function formatPrice(fen: number): string {
  if (!Number.isFinite(fen)) return "0.00";
  return (fen / 100).toFixed(2);
}
