export type Txn = {
  date: string;        // YYYY-MM-DD
  amount: number;      // positive number
  merchant: string;
  category: string;    // e.g., Dining, Groceries, Transport, Shopping
};

function yyyymm(dateStr: string) {
  const d = new Date(dateStr + "T00:00:00");
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

export function monthlyTotals(txns: Txn[]) {
  const map = new Map<string, number>();
  for (const t of txns) {
    const key = yyyymm(t.date);
    map.set(key, (map.get(key) ?? 0) + t.amount);
  }
  return Array.from(map.entries())
    .map(([month, total]) => ({ month, total: Number(total.toFixed(2)) }))
    .sort((a, b) => (a.month < b.month ? -1 : 1));
}

export function categoryTotals(txns: Txn[]) {
  const map = new Map<string, number>();
  for (const t of txns) {
    map.set(t.category, (map.get(t.category) ?? 0) + t.amount);
  }
  return Array.from(map.entries())
    .map(([category, total]) => ({ category, total: Number(total.toFixed(2)) }))
    .sort((a, b) => b.total - a.total);
}

export function monthOverMonthDelta(monthSeries: { month: string; total: number }[]) {
  if (monthSeries.length < 2) return null;
  const n = monthSeries.length;
  const prev = monthSeries[n - 2].total;
  const curr = monthSeries[n - 1].total;
  if (prev === 0) return null;
  const pct = ((curr - prev) / prev) * 100;
  return { prev, curr, pct: Number(pct.toFixed(1)) };
}

export function simpleProjectionForCurrentMonth(monthSeries: { month: string; total: number }[]) {
  if (!monthSeries.length) return null;
  const last = monthSeries[monthSeries.length - 1];
  // naive: assume current month is complete (demo-friendly)
  return { month: last.month, projectedTotal: last.total };
}
