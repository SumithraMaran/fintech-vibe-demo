"use client";

import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  ReferenceLine,
} from "recharts";
import * as React from "react";

type Point = { month: string; total: number };

function toCurrency(n: number) {
  try {
    return n.toLocaleString(undefined, {
      style: "currency",
      currency: "USD",
      maximumFractionDigits: 0,
    });
  } catch {
    return `$${Math.round(n)}`;
  }
}

function PrettyTooltip(props: any) {
  const { active, payload, label } = props;
  if (!active || !payload || !payload.length) return null;
  const value = payload[0]?.value as number;
  return (
    <div className="rounded-xl border bg-white/95 px-3 py-2 text-xs shadow">
      <div className="font-medium">{label}</div>
      <div className="text-gray-600">{toCurrency(value)}</div>
    </div>
  );
}

/**
 * Props:
 * - data: [{ month: "2025-06", total: 123 }]
 * - title: optional heading
 * - color: hex for stroke/fill gradient (default indigo)
 * - showAvgLine: draw a light average reference line
 */
export default function MonthlyAreaChart({
  data,
  title = "Monthly Spend",
  color = "#4F46E5", // indigo-600
  showAvgLine = true,
}: {
  data: Point[];
  title?: string;
  color?: string;
  showAvgLine?: boolean;
}) {
  // stable gradient id per color (avoid collisions if multiple charts exist)
  const gradId = React.useMemo(
    () => `area-grad-${color.replace(/[^a-zA-Z0-9]/g, "")}`,
    [color]
  );

  const avg =
    data.length > 0
      ? data.reduce((s, d) => s + (d.total || 0), 0) / data.length
      : 0;

  return (
    <div className="rounded-2xl border p-4 shadow-sm">
      <h2 className="mb-2 font-semibold">{title}</h2>
      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart
            data={data}
            margin={{ top: 8, right: 16, bottom: 8, left: 0 }}
          >
            {/* subtle grid */}
            <CartesianGrid strokeDasharray="3 3" opacity={0.35} />

            {/* axes */}
            <XAxis
              dataKey="month"
              tickLine={false}
              axisLine={false}
              interval={0}
              height={28}
              tick={{ fontSize: 12 }}
            />
            <YAxis
              tickLine={false}
              axisLine={false}
              width={56}
              tick={{ fontSize: 12 }}
              tickFormatter={(v) => `$${Math.round(v as number)}`}
            />

            {/* average reference line (optional) */}
            {showAvgLine && data.length > 1 && (
              <ReferenceLine
                y={avg}
                stroke="#94A3B8" // slate-400
                strokeDasharray="4 4"
                ifOverflow="extendDomain"
                label={{
                  value: `Avg ${toCurrency(avg)}`,
                  position: "right",
                  fill: "#64748B",
                  fontSize: 10,
                }}
              />
            )}

            {/* gradient fill */}
            <defs>
              <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={color} stopOpacity={0.35} />
                <stop offset="100%" stopColor={color} stopOpacity={0.08} />
              </linearGradient>
            </defs>

            <Tooltip content={<PrettyTooltip />} />

            <Area
              type="monotone"
              dataKey="total"
              stroke={color}
              strokeWidth={2.5}
              fill={`url(#${gradId})`}
              activeDot={{ r: 4 }}
              dot={{ r: 2, strokeWidth: 0, fill: color, opacity: 0.6 }}
              isAnimationActive
              animationDuration={700}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
