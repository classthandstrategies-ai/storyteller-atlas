"use client";

import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

export default function GrowthCharts({
  data,
}: {
  data: { month: string; stories: number; users: number; published: number }[];
}) {
  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      <div className="rounded-xl border border-teal-100 bg-white p-5 shadow-sm">
        <h2 className="mb-4 font-semibold text-teal-900">
          Stories & Users Over Time
        </h2>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data}>
              <CartesianGrid strokeDasharray="3 3" stroke="#FDE68A" />
              <XAxis dataKey="month" tick={{ fontSize: 11, fill: "#92400E" }} />
              <YAxis tick={{ fontSize: 11, fill: "#92400E" }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#fff",
                  border: "1px solid #FDE68A",
                  borderRadius: 8,
                }}
              />
              <Legend />
              <Line
                type="monotone"
                dataKey="stories"
                stroke="#EA580C"
                strokeWidth={2}
                dot={{ fill: "#EA580C", r: 4 }}
                name="Stories"
              />
              <Line
                type="monotone"
                dataKey="users"
                stroke="#7C3AED"
                strokeWidth={2}
                dot={{ fill: "#7C3AED", r: 4 }}
                name="Users"
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="rounded-xl border border-teal-100 bg-white p-5 shadow-sm">
        <h2 className="mb-4 font-semibold text-teal-900">
          Published Stories by Month
        </h2>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data}>
              <CartesianGrid strokeDasharray="3 3" stroke="#FDE68A" />
              <XAxis dataKey="month" tick={{ fontSize: 11, fill: "#92400E" }} />
              <YAxis tick={{ fontSize: 11, fill: "#92400E" }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#fff",
                  border: "1px solid #FDE68A",
                  borderRadius: 8,
                }}
              />
              <Bar
                dataKey="published"
                fill="#EA580C"
                radius={[4, 4, 0, 0]}
                name="Published"
              />
              <Bar
                dataKey="stories"
                fill="#FDE68A"
                radius={[4, 4, 0, 0]}
                name="Submitted"
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
