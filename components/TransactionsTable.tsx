"use client";

type Row = { date: string; merchant: string; category: string; amount: number };

export default function TransactionsTable({ data }: { data: Row[] }) {
  return (
    <div className="rounded-2xl p-4 shadow-sm border">
      <h2 className="font-semibold mb-2">Recent Transactions</h2>
      <div className="overflow-x-auto">
        <table className="min-w-full text-sm">
          <thead className="text-left text-gray-600">
            <tr>
              <th className="py-2 pr-4">Date</th>
              <th className="py-2 pr-4">Merchant</th>
              <th className="py-2 pr-4">Category</th>
              <th className="py-2 pr-0 text-right">Amount ($)</th>
            </tr>
          </thead>
          <tbody>
            {data.slice(0, 10).map((t, i) => (
              <tr key={i} className="border-t">
                <td className="py-2 pr-4">{t.date}</td>
                <td className="py-2 pr-4">{t.merchant}</td>
                <td className="py-2 pr-4">{t.category}</td>
                <td className="py-2 pr-0 text-right">{t.amount.toFixed(2)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
