export function generateOrderNumber(): string {
  const now = new Date();
  const datePart = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(
    2,
    "0"
  )}${String(now.getDate()).padStart(2, "0")}`;
  const rand = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `RZ-${datePart}-${rand}`;
}

export const FREE_SHIPPING_THRESHOLD = 500_000;
export const SHIPPING_COST = 35_000;
export const POINT_VALUE_TOMAN = 1_000;
export const MAX_POINTS_USAGE_PERCENT = 0.3;
export const POINTS_EARN_PER_TOMAN = 10_000;

export function calcShipping(amountAfterDiscounts: number): number {
  if (amountAfterDiscounts >= FREE_SHIPPING_THRESHOLD) return 0;
  return SHIPPING_COST;
}

export function getBaseUrl(req: Request): string {
  const host = req.headers.get("host") || "localhost:3000";
  const proto =
    req.headers.get("x-forwarded-proto") ||
    (host.includes("localhost") ? "http" : "https");
  return `${proto}://${host}`;
}

export const ORDER_STATUS_LABELS: Record<string, string> = {
  PENDING: "در انتظار پرداخت",
  PAID: "پرداخت شده",
  PROCESSING: "در حال آماده‌سازی",
  SHIPPED: "ارسال شده",
  DELIVERED: "تحویل داده شده",
  CANCELLED: "لغو شده",
  RETURNED: "مرجوعی",
};

export const ORDER_STATUS_COLORS: Record<string, string> = {
  PENDING: "bg-amber-100 text-amber-700",
  PAID: "bg-blue-100 text-blue-700",
  PROCESSING: "bg-indigo-100 text-indigo-700",
  SHIPPED: "bg-purple-100 text-purple-700",
  DELIVERED: "bg-green-100 text-green-700",
  CANCELLED: "bg-red-100 text-red-700",
  RETURNED: "bg-gray-100 text-gray-700",
};
