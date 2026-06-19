"use client";

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

// Recharts is built on React class components, which throw
// "Super expression must be null or a function" if evaluated during the
// server "collect page data" build step. Keeping the chart in a dedicated
// "use client" component ensures it only ever runs on the client.

export type GrowthDatum = { month: string; stories: number; users: number };

export function GrowthChart({ data }: { data: GrowthDatum[] }) {
  return (
    <div className="h-56">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="#FDE68A" />
          <XAxis dataKey="month" tick={{ fontSize: 12, fill: "#92400E" }} />
          <YAxis tick={{ fontSize: 12, fill: "#92400E" }} />
          <Tooltip
            contentStyle={{
              backgroundColor: "#fff",
              border: "1px solid #FDE68A",
              borderRadius: 8,
            }}
          />
          <Line
            type="monotone"
            dataKey="stories"
            stroke="#EA580C"
            strokeWidth={2}
            dot={{ fill: "#EA580C", r: 3 }}
            name="Stories"
          />
          <Line
            type="monotone"
            dataKey="users"
            stroke="#7C3AED"
            strokeWidth={2}
            dot={{ fill: "#7C3AED", r: 3 }}
            name="Users"
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
