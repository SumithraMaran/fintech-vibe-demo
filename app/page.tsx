"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";

import MonthlyAreaChart from "@/components/MonthlyAreaChart";
import CategoryBarChart from "@/components/CategoryBarChart";
import TransactionsTable from "@/components/TransactionsTable";
import InsightsCard from "@/components/InsightsCard";
import BudgetModal from "@/components/BudgetModal";

import {
  monthlyTotals,
  categoryTotals,
  monthOverMonthDelta,
  simpleProjectionForCurrentMonth,
  Txn,
} from "@/lib/spend";

import { getFlag, getCurrentUserKey } from "@/lib/flags";

export default function Home() {
  // ---- Mount & variant state (hooks always declared)
  const [mounted, setMounted] = useState(false);
  const [overrideVariant, setOverrideVariant] = useState(false);
  const [flagReady, setFlagReady] = useState(false);
  const [flagValue, setFlagValue] = useState(false);

  // ---- Polish: latency guardrail timing
  const t0Ref = useRef<number | null>(null);

  // ---- Budget modal + success banner
  const [showBudget, setShowBudget] = useState(false);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);

  // Mark mounted and read query param ONCE on client
  useEffect(() => {
    setMounted(true);
    t0Ref.current = performance.now();
    try {
      const ov = new URLSearchParams(window.location.search).get("variant") === "1";
      setOverrideVariant(ov);
    } catch {
      setOverrideVariant(false);
    }
  }, []);

  // LaunchDarkly flag (only after mount, and if no override)
  useEffect(() => {
    let active = true;
    if (!mounted) return;

    if (overrideVariant) {
      setFlagValue(true);
      setFlagReady(true);
      return;
    }

    (async () => {
      const FLAG_KEY = "insights_card_v1";
      console.log("[LD] Asking for flag:", FLAG_KEY);
      const v = await getFlag(FLAG_KEY, false);
      if (!active) return;
      setFlagValue(!!v);
      setFlagReady(true);
      console.log("[LD] insights_card_v1 =", v ? "true (Variant B)" : "false (Control A)");
    })();

    return () => {
      active = false;
    };
  }, [mounted, overrideVariant]);

  const isVariant = flagValue;

  // ---- Data fetch (runs every render safely)
  const { data: txns, isLoading, error } = useQuery({
    queryKey: ["transactions"],
    queryFn: async (): Promise<Txn[]> => {
      const res = await fetch("/api/transactions");
      return res.json();
    },
  });

  // Safe fallbacks so hooks always run in same order
  const safeTxns: Txn[] = txns ?? [];

  const byMonth = useMemo(() => monthlyTotals(safeTxns), [safeTxns]);
  const byCategory = useMemo(() => categoryTotals(safeTxns), [safeTxns]);
  const mom = useMemo(() => monthOverMonthDelta(byMonth), [byMonth]);
  const proj = useMemo(() => simpleProjectionForCurrentMonth(byMonth), [byMonth]);

  // View event after both data and flag are ready
  useEffect(() => {
    if (!mounted || !flagReady || !safeTxns.length) return;
    const variation = isVariant ? "B" : "A";
    console.log("dashboard_viewed", { variation });
  }, [mounted, flagReady, safeTxns.length, isVariant]);

  // Polish: log dashboard load ms once ready
  useEffect(() => {
    if (!mounted || !flagReady || isLoading || !txns) return;
    const ms = Math.round(performance.now() - (t0Ref.current ?? performance.now()));
    const variation = isVariant ? "B" : "A";
    console.log("dashboard_loaded_ms", { ms, variation });
  }, [mounted, flagReady, isLoading, txns, isVariant]);

  // Handlers for Variant CTA + budget save
  function onCTAClick() {
    const variation = isVariant ? "B" : "A";
    console.log("cta_click", { variation, cta: "set_budget" });
    setShowBudget(true);
  }

  function onBudgetSave(amount: number, category: string) {
    const variation = isVariant ? "B" : "A";
    console.log("budget_create_success", { variation, amount, category });
    setShowBudget(false);
    setSavedMsg(`Budget of $${amount} set for ${category}`);
    setTimeout(() => setSavedMsg(null), 3000);
  }

  // ---- Render states (no early return before hooks)
  if (error) return <main className="p-6">Error loading data.</main>;

  if (!mounted || isLoading || !flagReady) {
    return (
      <main className="p-6 space-y-6">
        <header className="flex items-center justify-between">
          <h1 className="text-xl font-bold">Spending Analytics</h1>
          <span className="text-xs rounded-full border px-3 py-1">Loading…</span>
        </header>

        {/* Simple skeletons */}
        <div className="rounded-2xl border p-4">
          <div className="mb-2 h-4 w-32 rounded bg-gray-200" />
          <div className="h-56 w-full animate-pulse rounded-2xl bg-gray-200" />
        </div>
        <div className="rounded-2xl border p-4">
          <div className="mb-2 h-4 w-32 rounded bg-gray-200" />
          <div className="h-56 w-full animate-pulse rounded-2xl bg-gray-200" />
        </div>
        <div className="rounded-2xl border p-4">
          <div className="mb-2 h-4 w-40 rounded bg-gray-200" />
          <div className="h-36 w-full animate-pulse rounded-2xl bg-gray-200" />
        </div>
      </main>
    );
  }

  const insightBullets = [
    mom
      ? `Month-over-month: ${mom.pct > 0 ? "up" : "down"} ${Math.abs(mom.pct)}% (${mom.prev.toFixed(
          0
        )} → ${mom.curr.toFixed(0)})`
      : "Not enough data for MoM yet",
    proj ? `Projected this month: $${proj.projectedTotal.toFixed(0)}` : "No projection available",
    byCategory[0]
      ? `Largest category: ${byCategory[0].category} ($${byCategory[0].total.toFixed(0)})`
      : "No category data",
  ];

  return (
    <main className="p-6 space-y-6">
      <header className="flex items-center justify-between">
        <h1 className="text-xl font-bold">Spending Analytics</h1>

        {/* Click badge to copy LD user key (handy for targeting yourself in LD) */}
        <button
          onClick={() => {
            const k = getCurrentUserKey?.();
            if (k) {
              navigator.clipboard.writeText(k);
              alert("Copied LaunchDarkly user key to clipboard.");
            }
          }}
          className="text-xs rounded-full border px-3 py-1"
          title="Click to copy your LaunchDarkly user key"
        >
          Experiment: {isVariant ? "Variant (B)" : "Control (A)"}
        </button>
      </header>

      {/* Success banner after saving a budget */}
      {savedMsg && (
        <div className="rounded-xl border bg-green-50 px-4 py-2 text-sm text-green-800">
          {savedMsg}
        </div>
      )}

      {/* Variant-only Insights card */}
     {isVariant && (
  <InsightsCard
    headline="Spending insights"
    bullets={insightBullets}               // you already compute these
    onCTAClick={onCTAClick}
    tone="blue"                            // try "orange" for a warmer look
    kpis={[
      mom ? { label: "MoM", value: `${mom.pct > 0 ? "▲" : "▼"} ${Math.abs(mom.pct)}%` } : { label: "MoM", value: "—" },
      proj ? { label: "Projection", value: `$${proj.projectedTotal.toFixed(0)}` } : { label: "Projection", value: "—" },
      byCategory[0] ? { label: "Top Cat", value: byCategory[0].category } : { label: "Top Cat", value: "—" },
    ]}
    ctaLabel="Set budget"
  />
)}


      <MonthlyAreaChart data={byMonth} />
      <CategoryBarChart data={byCategory} />
      <TransactionsTable data={safeTxns} />

      {/* Budget modal */}
      <BudgetModal
        isOpen={showBudget}
        onClose={() => setShowBudget(false)}
        onSave={onBudgetSave}
      />
    </main>
  );
}
