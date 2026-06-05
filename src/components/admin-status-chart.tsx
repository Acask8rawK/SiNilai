"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

const COLORS = {
  lulus: "#10b981",
  tidakLulus: "#f97316",
} as const;

export function AdminStatusChart({
  passed,
  failed,
}: {
  passed: number;
  failed: number;
}) {
  const data = [
    { name: "Lulus", total: passed, fill: COLORS.lulus },
    { name: "Tidak Lulus", total: failed, fill: COLORS.tidakLulus },
  ];

  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
          <XAxis dataKey="name" tickLine={false} axisLine={false} stroke="#64748b" />
          <YAxis allowDecimals={false} tickLine={false} axisLine={false} stroke="#64748b" />
          <Tooltip
            cursor={{ fill: "rgba(148, 163, 184, 0.12)" }}
            contentStyle={{ borderRadius: 12, borderColor: "#cbd5e1" }}
            labelStyle={{ color: "#0f172a", fontWeight: 600 }}
          />
          <Bar dataKey="total" radius={[10, 10, 0, 0]}>
            {data.map((entry) => (
              <Cell key={entry.name} fill={entry.fill} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
