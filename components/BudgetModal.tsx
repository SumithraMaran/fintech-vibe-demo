"use client";

import { useEffect, useRef, useState } from "react";

export default function BudgetModal({
  isOpen,
  onClose,
  onSave,
  defaultCategory = "Dining",
}: {
  isOpen: boolean;
  onClose: () => void;
  onSave: (amount: number, category: string) => void;
  defaultCategory?: string;
}) {
  const [amount, setAmount] = useState<number>(300);
  const [category, setCategory] = useState<string>(defaultCategory);
  const dialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30" role="dialog" aria-modal="true">
      <div ref={dialogRef} className="w-full max-w-md rounded-2xl bg-white p-5 shadow-lg">
        <h3 className="text-lg font-semibold">Set Budget</h3>
        <div className="mt-4 space-y-3">
          <label className="block text-sm">
            Category
            <select
              className="mt-1 w-full rounded-xl border p-2"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              {["Dining", "Groceries", "Transport", "Shopping", "Other"].map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </label>
          <label className="block text-sm">
            Amount (USD)
            <input
              type="number"
              className="mt-1 w-full rounded-xl border p-2"
              value={amount}
              onChange={(e) => setAmount(Number(e.target.value))}
              min={0}
            />
          </label>
        </div>
        <div className="mt-5 flex justify-end gap-2">
          <button onClick={onClose} className="rounded-xl border px-3 py-2">Cancel</button>
          <button
            onClick={() => onSave(amount, category)}
            className="rounded-xl border px-3 py-2 font-medium hover:shadow"
          >
            Save budget
          </button>
        </div>
      </div>
    </div>
  );
}
