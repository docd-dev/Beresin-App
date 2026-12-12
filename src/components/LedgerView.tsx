import React, { useMemo, useState } from "react";
import { Search, Trash2, BookOpen, ChevronDown, ChevronRight } from "lucide-react";
import { COPY } from "../lib/i18n";
import { formatIdr } from "../lib/imageUtils";
import type { Language, SavedExpenseEntry } from "../types";

interface LedgerViewProps {
  language: Language;
  entries: SavedExpenseEntry[];
  onDeleteEntry: (id: string) => void;
  onGoToScanner: () => void;
}

export function LedgerView({
  language,
  entries,
  onDeleteEntry,
  onGoToScanner,
}: LedgerViewProps) {
  const t = COPY[language].ledger;
  const [query, setQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("ALL");
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const categories = useMemo(() => {
    const set = new Set<string>();
    entries.forEach((e) => set.add(e.primaryCategory));
    return Array.from(set);
  }, [entries]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return entries.filter((entry) => {
      const catOk =
        selectedCategory === "ALL" ||
        entry.primaryCategory === selectedCategory;
      if (!catOk) return false;
      if (!q) return true;
      const itemHit = entry.items.some((it) =>
        it.name.toLowerCase().includes(q)
      );
      return (
        entry.merchant.toLowerCase().includes(q) ||
        entry.date.toLowerCase().includes(q) ||
        entry.primaryCategory.toLowerCase().includes(q) ||
        itemHit
      );
    });
  }, [entries, query, selectedCategory]);

  const totals = useMemo(() => {
    return filtered.reduce(
      (acc, cur) => {
        acc.totalSpent += cur.total;
        acc.yourShare += cur.perPersonAmount;
        return acc;
      },
      { totalSpent: 0, yourShare: 0 }
    );
  }, [filtered]);

  return (
    <div className="space-y-6">
      {/* KPI Summary Strip */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 rounded-xl border border-slate-200 bg-white p-6">
        <div>
          <p className="text-xs font-medium text-slate-500">{t.totalSpent}</p>
          <p className="mt-1.5 font-mono text-2xl font-bold text-slate-900 tabular-nums">
            {formatIdr(totals.totalSpent)}
          </p>
        </div>
        <div className="sm:border-l sm:border-slate-100 sm:pl-6">
          <p className="text-xs font-medium text-slate-500">{t.yourShare}</p>
          <p className="mt-1.5 font-mono text-2xl font-bold text-teal-700 tabular-nums">
            {formatIdr(totals.yourShare)}
          </p>
        </div>
        <div className="sm:border-l sm:border-slate-100 sm:pl-6">
          <p className="text-xs font-medium text-slate-500">{t.entriesCount}</p>
          <p className="mt-1.5 font-mono text-2xl font-bold text-slate-900 tabular-nums">
            {filtered.length}
          </p>
        </div>
      </div>

      {/* Main Ledger Surface */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">{t.title}</h2>
            <p className="mt-1 text-sm text-slate-600">{t.subtitle}</p>
          </div>

          <div className="relative w-full sm:w-72">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t.searchPlaceholder}
              className="w-full rounded-lg border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none focus:ring-1 focus:ring-teal-600"
            />
          </div>
        </div>

        {categories.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5 rounded-lg bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => setSelectedCategory("ALL")}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                selectedCategory === "ALL"
                  ? "bg-white text-slate-900 shadow-sm"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              {t.allCategories}
            </button>
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  selectedCategory === cat
                    ? "bg-white text-slate-900 shadow-sm"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        )}

        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-14 text-center border-t border-slate-100">
            <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-500">
              <BookOpen className="h-5 w-5" />
            </div>
            <h3 className="text-base font-semibold text-slate-900">
              {t.emptyTitle}
            </h3>
            <p className="mt-1.5 max-w-md text-sm text-slate-500">
              {t.emptyDesc}
            </p>
            <button
              type="button"
              onClick={onGoToScanner}
              className="mt-5 rounded-lg bg-teal-700 px-4 py-2 text-xs font-medium text-white hover:bg-teal-800 whitespace-nowrap"
            >
              {t.goScanBtn}
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 text-xs font-medium text-slate-500">
                  <th className="py-2.5 pr-3 w-8" />
                  <th className="py-2.5 px-3">{t.colDate}</th>
                  <th className="py-2.5 px-3">{t.colMerchant}</th>
                  <th className="py-2.5 px-3">{t.colCategory}</th>
                  <th className="py-2.5 px-3 text-right">{t.colSplit}</th>
                  <th className="py-2.5 px-3 text-right">{t.colTotal}</th>
                  <th className="py-2.5 px-3 text-right">{t.colYourShare}</th>
                  <th className="py-2.5 pl-3 text-right" />
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {filtered.map((entry) => {
                  const isExpanded = expandedId === entry.id;
                  return (
                    <React.Fragment key={entry.id}>
                      <tr className="hover:bg-slate-50/70 transition-colors">
                        <td className="py-3 pr-2">
                          <button
                            type="button"
                            onClick={() =>
                              setExpandedId(isExpanded ? null : entry.id)
                            }
                            aria-label="Toggle details"
                            className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                          >
                            {isExpanded ? (
                              <ChevronDown className="h-4 w-4" />
                            ) : (
                              <ChevronRight className="h-4 w-4" />
                            )}
                          </button>
                        </td>
                        <td className="py-3 px-3 font-mono text-xs text-slate-600 tabular-nums whitespace-nowrap">
                          {entry.date}
                        </td>
                        <td className="py-3 px-3 font-medium text-slate-900">
                          {entry.merchant}
                          <span className="ml-2 text-xs font-normal text-slate-400 font-mono tabular-nums">
                            ({entry.itemCount} item)
                          </span>
                        </td>
                        <td className="py-3 px-3 text-xs text-slate-600">
                          {entry.primaryCategory}
                        </td>
                        <td className="py-3 px-3 text-right font-mono text-xs text-slate-600 tabular-nums">
                          {entry.splitCount}x
                        </td>
                        <td className="py-3 px-3 text-right font-mono font-medium text-slate-900 tabular-nums whitespace-nowrap">
                          {formatIdr(entry.total, entry.currency)}
                        </td>
                        <td className="py-3 px-3 text-right font-mono font-semibold text-teal-700 tabular-nums whitespace-nowrap">
                          {formatIdr(entry.perPersonAmount, entry.currency)}
                        </td>
                        <td className="py-3 pl-3 text-right">
                          <button
                            type="button"
                            onClick={() => onDeleteEntry(entry.id)}
                            title={t.deleteBtn}
                            className="rounded p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600 transition-colors"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </td>
                      </tr>
                      {isExpanded && (
                        <tr className="bg-slate-50/80">
                          <td colSpan={8} className="px-10 py-4">
                            <div className="space-y-2 text-xs">
                              <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                                {entry.items.map((item, idx) => (
                                  <div
                                    key={`${item.name}-${idx}`}
                                    className="flex items-center justify-between border-b border-slate-200/70 pb-1 text-slate-700"
                                  >
                                    <span>
                                      {item.name} ({item.quantity}x)
                                    </span>
                                    <span className="font-mono tabular-nums">
                                      {formatIdr(item.totalPrice, entry.currency)}
                                    </span>
                                  </div>
                                ))}
                              </div>
                              {entry.savingsTip && (
                                <p className="pt-1 text-slate-600">
                                  <span className="font-semibold text-slate-800">
                                    Catatan Hemat:
                                  </span>{" "}
                                  {entry.savingsTip}
                                </p>
                              )}
                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
