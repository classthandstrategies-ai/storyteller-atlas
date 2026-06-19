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

export default function AdminGrowthChart({
  data,
}: {
  data: { month: string; stories: number; users: number }[];
}) {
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
