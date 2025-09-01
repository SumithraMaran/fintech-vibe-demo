"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  Legend,
  LabelList,
  Cell,
} from "recharts";
import * as React from "react";

// Okabe–Ito colorblind-friendly palette
const DEFAULT_PALETTE = ["#4F46E5","#06B6D4","#22C55E","#F59E0B","#EF4444","#8B5CF6"];


type Item = { category: string; total: number };

function toCurrency(n: number) {
  try {
    return n.toLocaleString(undefined, { style: "currency", currency: "USD", maximumFractionDigits: 0 });
  } catch {
    return `$${Math.round(n)}`;
  }
}

function safeId(s: string) {
  return s.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "");
}

function categoryColor(category: string, index: number, palette = DEFAULT_PALETTE) {
  return palette[index % palette.length];
}

// Custom tooltip with stronger styling
function PrettyTooltip(props: any) {
  const { active, payload, label } = props;
  if (!active || !payload || !payload.length) return null;
  const value = payload[0].value as number;
  return (
    <div className="rounded-xl border bg-white/95 px-3 py-2 text-xs shadow">
      <div className="font-medium">{label}</div>
      <div className="text-gray-600">{toCurrency(value)}</div>
    </div>
  );
}

export default function CategoryBarChart({
  data,
  title = "Top Categories",
  palette = DEFAULT_PALETTE,
}: {
  data: Item[];
  title?: string;
  palette?: string[];
}) {
  // Ensure a stable order (already sorted descending in your helper, but just in case)
  const rows = React.useMemo(
    () => [...data].sort((a, b) => b.total - a.total),
    [data]
  );

  return (
    <div className="rounded-2xl border p-4 shadow-sm">
      <h2 className="mb-2 font-semibold">{title}</h2>
      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={rows}
            barCategoryGap={20}
            barSize={36}
            margin={{ top: 8, right: 12, bottom: 8, left: 12 }}
          >
            {/* subtle grid */}
            <CartesianGrid strokeDasharray="3 3" opacity={0.4} />

            {/* axes */}
            <XAxis
              dataKey="category"
              tickLine={false}
              axisLine={false}
              interval={0}
              height={32}
              tick={{ fontSize: 12 }}
            />
            <YAxis
              tickLine={false}
              axisLine={false}
              width={52}
              tick={{ fontSize: 12 }}
              tickFormatter={(v) => `$${Math.round(v as number)}`}
            />

            {/* stylized tooltip + legend */}
            <Tooltip content={<PrettyTooltip />} />
            <Legend
              verticalAlign="top"
              align="right"
              iconType="circle"
              wrapperStyle={{ fontSize: 12, paddingBottom: 8 }}
              payload={rows.map((r, i) => ({
                id: r.category,
                type: "circle" as const,
                value: r.category,
                color: categoryColor(r.category, i, palette),
              }))}
            />

            {/* gradient defs per bar for a soft fill */}
            {rows.map((r, i) => {
              const base = categoryColor(r.category, i, palette);
              const id = `grad-${safeId(r.category)}`;
              return (
                <defs key={id}>
                  <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={base} stopOpacity={0.95} />
                    <stop offset="100%" stopColor={base} stopOpacity={0.65} />
                  </linearGradient>
                </defs>
              );
            })}

            {/* one Bar, one cell per row with unique gradient fill */}
            <Bar
  dataKey="total"
  isAnimationActive
  animationDuration={700}
  radius={[10, 10, 0, 0]}
>
  {rows.map((entry, i) => {
    const base = categoryColor(entry.category, i, palette);
    const id = `grad-${safeId(entry.category)}`;
    return <Cell key={entry.category} fill={`url(#${id})`} />;
  })}

  <LabelList
    dataKey="total"
    position="top"
    formatter={(v: number) => toCurrency(v)}
    className="text-[10px] fill-gray-700"
  />
</Bar>

          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
