"use client";

import { cn } from "./utils"; // optional helper (see note at bottom)
import { Sparkles, ArrowRight, Info } from "lucide-react"; // run `npm i lucide-react` or remove icons

export default function InsightsCard({
  headline,
  bullets,
  kpis,
  onCTAClick,
  ctaLabel = "Set Budget",
  tone = "indigo", // 'indigo' | 'blue' | 'orange' | 'emerald' | 'pink'
}: {
  headline: string;
  bullets: string[];
  kpis?: { label: string; value: string }[];
  onCTAClick: () => void;
  ctaLabel?: string;
  tone?: "indigo" | "blue" | "orange" | "emerald" | "pink";
}) {
  const toneMap: Record<string, { from: string; to: string; text: string; ring: string; badge: string; btn: string; btnHover: string }> = {
    indigo:  { from: "from-indigo-500",  to: "to-purple-500",  text: "text-indigo-700",  ring: "ring-indigo-100",  badge: "bg-indigo-50 text-indigo-700", btn: "bg-indigo-600", btnHover: "hover:bg-indigo-700" },
    blue:    { from: "from-sky-500",     to: "to-blue-600",     text: "text-sky-700",     ring: "ring-sky-100",     badge: "bg-sky-50 text-sky-700",     btn: "bg-sky-600",    btnHover: "hover:bg-sky-700" },
    orange:  { from: "from-orange-500",  to: "to-amber-500",    text: "text-orange-700",  ring: "ring-orange-100",  badge: "bg-orange-50 text-orange-700", btn: "bg-orange-600", btnHover: "hover:bg-orange-700" },
    emerald: { from: "from-emerald-500", to: "to-teal-500",     text: "text-emerald-700", ring: "ring-emerald-100", badge: "bg-emerald-50 text-emerald-700", btn: "bg-emerald-600", btnHover: "hover:bg-emerald-700" },
    pink:    { from: "from-pink-500",    to: "to-fuchsia-500",  text: "text-pink-700",    ring: "ring-pink-100",    badge: "bg-pink-50 text-pink-700",    btn: "bg-pink-600",   btnHover: "hover:bg-pink-700" },
  };
  const t = toneMap[tone];

  return (
    <div
      className={cn(
        "relative rounded-2xl p-[1px] bg-gradient-to-r",
        t.from,
        t.to,
        "shadow-sm"
      )}
      aria-label="Spending insights"
    >
      <div className={cn("rounded-2xl bg-white p-4 sm:p-5 ring-1", t.ring)}>
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2">
            <div className={cn("inline-flex items-center gap-1 rounded-full px-2 py-1 text-xs font-medium", t.badge)}>
              <Sparkles className="h-3.5 w-3.5" aria-hidden />
              <span>AI Insights</span>
            </div>
          </div>
          <button
            type="button"
            className="opacity-70 transition hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-indigo-300 rounded-md"
            title="What is this?"
            aria-label="What is this?"
            onClick={() => alert("These insights summarize your recent spending trends.")}
          >
            <Info className="h-4 w-4" />
          </button>
        </div>

        {/* Headline */}
        <h3 className={cn("mt-3 text-base sm:text-lg font-semibold leading-snug", t.text)}>
          {headline}
        </h3>

        {/* KPI pills (optional) */}
        {!!kpis?.length && (
          <div className="mt-3 flex flex-wrap gap-2">
            {kpis.map((k, i) => (
              <div key={i} className="rounded-xl border px-2.5 py-1 text-xs sm:text-sm bg-white/80">
                <span className="text-gray-500">{k.label}: </span>
                <span className="font-medium text-gray-900">{k.value}</span>
              </div>
            ))}
          </div>
        )}

        {/* Bullets */}
        <ul className="mt-3 space-y-1.5 text-sm text-gray-700">
          {bullets.map((b, i) => (
            <li key={i} className="flex items-start gap-2">
              <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-gray-300" />
              <span>{b}</span>
            </li>
          ))}
        </ul>

        {/* CTA row */}
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <button
            onClick={onCTAClick}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-sm font-medium text-white transition focus:outline-none focus-visible:ring-2",
              t.btn,
              t.btnHover
            )}
          >
            {ctaLabel}
            <ArrowRight className="h-4 w-4" />
          </button>

          {/* Secondary text link */}
          <button
            onClick={() => alert("Learn more about insights")}
            className="text-sm text-gray-600 underline-offset-4 hover:underline"
          >
            Learn more
          </button>
        </div>
      </div>
    </div>
  );
}

/* Optional tiny utility (remove if you already use clsx/cn somewhere)
   Create components/utils.ts with:
   export function cn(...a: (string | undefined | false)[]) { return a.filter(Boolean).join(" "); }
*/
