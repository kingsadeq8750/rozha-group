"use client";

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";

type Props = {
  data: { date: string; revenue: number }[];
};

export function SellerSalesChart({ data }: Props) {
  return (
    <div className="w-full" dir="ltr">
      <ResponsiveContainer width="100%" height={220}>
        <LineChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
          <XAxis
            dataKey="date"
            tick={{ fontSize: 10, fontFamily: "Vazirmatn" }}
            stroke="#94a3b8"
          />
          <YAxis
            tick={{ fontSize: 10, fontFamily: "Vazirmatn" }}
            stroke="#94a3b8"
            tickFormatter={(v) => (v >= 1000 ? `${v / 1000}k` : String(v))}
          />
          <Tooltip
            contentStyle={{
              fontFamily: "Vazirmatn",
              fontSize: 12,
              borderRadius: 12,
              border: "1px solid #fce7f3",
              direction: "rtl",
            }}
            formatter={(value: unknown) => [
              `${value.toLocaleString("fa-IR")} تومان`,
              "فروش",
            ]}
          />
          <Line
            type="monotone"
            dataKey="revenue"
            stroke="#ec4899"
            strokeWidth={2.5}
            dot={{ r: 3, fill: "#ec4899" }}
            activeDot={{ r: 5 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
