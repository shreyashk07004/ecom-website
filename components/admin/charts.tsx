"use client";

import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

const inr = (n: number) => `₹${n.toLocaleString("en-IN")}`;
const short = (n: number) => (n >= 1000 ? `₹${(n / 1000).toFixed(n >= 10000 ? 0 : 1)}k` : `₹${n}`);
const dayLabel = (d: string) => new Date(`${d}T00:00:00`).toLocaleDateString("en-IN", { day: "numeric", month: "short" });
// DESIGN.md: indigo family plus ruby/magenta chart highlights
export const CHART_COLORS = ["#533AFD", "#665EFD", "#EA2261", "#F96BEE", "#B9B9F9", "#1C1E54"];

export function RevenueChart({ data }: { data: { day: string; revenue: number; orders: number }[] }) {
  return (
    <div className="h-64 w-full" role="img" aria-label={`Revenue over ${data.length} days, total ${inr(data.reduce((s, d) => s + d.revenue, 0))}`}>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 8, right: 8, left: -8, bottom: 0 }}>
          <defs>
            <linearGradient id="rev" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#533AFD" stopOpacity={0.2} />
              <stop offset="100%" stopColor="#533AFD" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid vertical={false} stroke="#E3E8EE" />
          <XAxis dataKey="day" tickFormatter={dayLabel} tick={{ fontSize: 11, fill: "#64748D" }} tickLine={false} axisLine={false} minTickGap={24} />
          <YAxis tickFormatter={short} tick={{ fontSize: 11, fill: "#64748D" }} tickLine={false} axisLine={false} width={52} />
          <Tooltip formatter={(v) => [inr(Number(v)), "Revenue"]} labelFormatter={(l) => dayLabel(String(l))} contentStyle={{ borderRadius: 8, border: "1px solid #E3E8EE" }} />
          <Area type="monotone" dataKey="revenue" stroke="#533AFD" strokeWidth={2} fill="url(#rev)" />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

export function TopProductsChart({ data }: { data: { name: string; revenue: number }[] }) {
  return (
    <div className="h-64 w-full" role="img" aria-label={`Top products: ${data.map((d) => `${d.name} ${inr(d.revenue)}`).join(", ")}`}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} layout="vertical" margin={{ top: 0, right: 12, left: 0, bottom: 0 }}>
          <XAxis type="number" hide />
          <YAxis type="category" dataKey="name" width={130} tick={{ fontSize: 11, fill: "#0D253D" }} tickLine={false} axisLine={false} />
          <Tooltip formatter={(v) => [inr(Number(v)), "Revenue"]} contentStyle={{ borderRadius: 8, border: "1px solid #E3E8EE" }} cursor={{ fill: "#F6F9FC" }} />
          <Bar dataKey="revenue" fill="#533AFD" radius={[0, 8, 8, 0]} barSize={18} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function CategoryDonut({ data }: { data: { name: string; revenue: number }[] }) {
  const total = data.reduce((s, d) => s + d.revenue, 0);
  return (
    <div className="flex flex-col items-center gap-4 sm:flex-row">
      <div className="relative h-48 w-48 shrink-0" role="img" aria-label="Sales by category">
          <PieChart width={192} height={192}>
            <Pie data={data} dataKey="revenue" nameKey="name" innerRadius={55} outerRadius={85} paddingAngle={2} stroke="none">
              {data.map((_, i) => (
                <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
              ))}
            </Pie>
            <Tooltip formatter={(v) => inr(Number(v))} contentStyle={{ borderRadius: 8, border: "1px solid #E3E8EE" }} />
          </PieChart>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-xs text-muted-ink">Total</span>
          <span className="font-semibold">{short(total)}</span>
        </div>
      </div>
      <ul className="w-full space-y-1.5 text-sm">
        {data.map((d, i) => (
          <li key={d.name} className="flex items-center gap-2">
            <span className="size-2.5 rounded-full" style={{ background: CHART_COLORS[i % CHART_COLORS.length] }} aria-hidden />
            <span className="flex-1">{d.name}</span>
            <span className="text-muted-ink">{total ? Math.round((d.revenue / total) * 100) : 0}%</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
