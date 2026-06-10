"use client";

import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

interface SalesChartPoint {
  tanggal: string;
  penjualan: number;
}

export default function SalesChart({ data }: { data: SalesChartPoint[] }) {
  const formatRupiah = (value: number) =>
    `Rp ${(value / 1000).toFixed(0)}K`;

  const tooltipFormatter = (value: unknown) => {
    if (typeof value !== "number") return [String(value), "Penjualan"];
    return [
      new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", minimumFractionDigits: 0 }).format(value),
      "Penjualan",
    ] as [string, string];
  };

  return (
    <div className="h-72">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 5, right: 20, left: 10, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
          <XAxis dataKey="tanggal" stroke="#9ca3af" fontSize={12} />
          <YAxis tickFormatter={formatRupiah} stroke="#9ca3af" fontSize={12} />
          <Tooltip
            formatter={tooltipFormatter}
            contentStyle={{
              backgroundColor: "#fff",
              border: "1px solid #e5e7eb",
              borderRadius: "8px",
            }}
          />
          <Line
            type="monotone"
            dataKey="penjualan"
            stroke="#2563eb"
            strokeWidth={2}
            dot={{ fill: "#2563eb", strokeWidth: 2 }}
            activeDot={{ r: 6 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
