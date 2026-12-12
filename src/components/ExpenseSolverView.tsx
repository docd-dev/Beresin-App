import React, { useState } from "react";
import { Receipt, Check, AlertCircle, Users, Lightbulb, Loader2 } from "lucide-react";
import { ImageDropzone } from "./ImageDropzone";
import { COPY, SAMPLE_ASSETS } from "../lib/i18n";
import { formatIdr, type LoadedImagePayload } from "../lib/imageUtils";
import type {
  ExpenseAnalysisResult,
  Language,
  SavedExpenseEntry,
} from "../types";

interface ExpenseSolverViewProps {
  language: Language;
  onSaveEntry: (entry: SavedExpenseEntry) => void;
}

export function ExpenseSolverView({
  language,
  onSaveEntry,
}: ExpenseSolverViewProps) {
  const t = COPY[language].expense;
  const [image, setImage] = useState<LoadedImagePayload | null>(null);
  const [textNote, setTextNote] = useState("");
  const [splitCount, setSplitCount] = useState(2);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ExpenseAnalysisResult | null>(null);
  const [savedFlag, setSavedFlag] = useState(false);

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSavedFlag(false);

    if (!image && !textNote.trim()) {
      setError(
        language === "en"
          ? "Upload a receipt photo or type an expense note first."
          : "Unggah foto struk atau ketik catatan pengeluaran terlebih dahulu."
      );
      return;
    }

    setLoading(true);
    try {
      const response = await fetch("/api/solve/expense", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          imageBase64: image?.base64,
          mimeType: image?.mimeType,
          textNote: textNote.trim() || undefined,
          splitCount,
          language,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Gagal memproses analisis struk.");
      }
      setResult(data as ExpenseAnalysisResult);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Terjadi kesalahan jaringan.");
    } finally {
      setLoading(false);
    }
  };

  const handleSave = () => {
    if (!result) return;
    const categoryTotals = new Map<string, number>();
    for (const item of result.items) {
      categoryTotals.set(
        item.category,
        (categoryTotals.get(item.category) ?? 0) + item.totalPrice
      );
    }
    let primaryCategory = "Lainnya";
    let maxVal = -1;
    for (const [cat, val] of categoryTotals.entries()) {
      if (val > maxVal) {
        maxVal = val;
        primaryCategory = cat;
      }
    }

    const entry: SavedExpenseEntry = {
      id: `exp_${Date.now()}`,
      createdAt: new Date().toISOString(),
      merchant: result.merchant,
      date: result.date,
      currency: result.currency || "IDR",
      total: result.total,
      splitCount: result.splitCount,
      perPersonAmount: result.perPersonAmount,
      primaryCategory,
      itemCount: result.items.length,
      items: result.items,
      savingsTip: result.savingsTip,
    };

    onSaveEntry(entry);
    setSavedFlag(true);
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
      {/* Left Input Column */}
      <form
        onSubmit={handleAnalyze}
        className="lg:col-span-5 rounded-xl border border-slate-200 bg-white p-6 space-y-5"
      >
        <div>
          <h2 className="text-lg font-semibold text-slate-900">{t.title}</h2>
          <p className="mt-1 text-sm text-slate-600 leading-relaxed">
            {t.subtitle}
          </p>
        </div>

        <ImageDropzone
          image={image}
          onImageChange={(img) => {
            setImage(img);
            setError(null);
          }}
          uploadLabel={t.uploadLabel}
          uploadHint={t.uploadHint}
          sampleLabel={t.sampleBtn}
          sampleUrl={SAMPLE_ASSETS.receipt}
          sampleFileName="struk-mart-segar.jpg"
          onError={(msg) => setError(msg)}
        />

        <div>
          <label
            htmlFor="expense-note"
            className="block text-xs font-medium text-slate-700 mb-1.5"
          >
            {t.noteLabel}
          </label>
          <textarea
            id="expense-note"
            rows={3}
            value={textNote}
            onChange={(e) => setTextNote(e.target.value)}
            placeholder={t.notePlaceholder}
            className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none focus:ring-1 focus:ring-teal-600"
          />
        </div>

        <div className="flex items-center justify-between gap-4 border-t border-slate-100 pt-4">
          <div className="flex items-center gap-2">
            <Users className="h-4 w-4 text-slate-500" />
            <label
              htmlFor="split-count"
              className="text-xs font-medium text-slate-700"
            >
              {t.splitLabel}
            </label>
          </div>
          <div className="flex items-center gap-1.5">
            {[1, 2, 3, 4, 5].map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => setSplitCount(n)}
                className={`h-8 w-8 rounded-md text-xs font-mono font-medium transition-colors ${
                  splitCount === n
                    ? "bg-slate-900 text-white"
                    : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                }`}
              >
                {n}
              </button>
            ))}
          </div>
        </div>

        {error && (
          <div className="flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 px-3.5 py-3 text-xs text-red-700">
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-teal-700 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-teal-800 disabled:opacity-60 whitespace-nowrap"
        >
          {loading && <Loader2 className="h-4 w-4 animate-spin" />}
          <span>{loading ? t.analyzingBtn : t.analyzeBtn}</span>
        </button>
      </form>

      {/* Right Structured Output Column */}
      <div className="lg:col-span-7 rounded-xl border border-slate-200 bg-white p-6">
        {loading ? (
          <div className="space-y-4 py-4">
            <div className="h-6 w-48 animate-pulse rounded bg-slate-100" />
            <div className="h-4 w-72 animate-pulse rounded bg-slate-100" />
            <div className="mt-6 space-y-2.5 border-t border-slate-100 pt-4">
              {[1, 2, 3, 4].map((row) => (
                <div
                  key={row}
                  className="h-10 w-full animate-pulse rounded bg-slate-100"
                />
              ))}
            </div>
          </div>
        ) : !result ? (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-500">
              <Receipt className="h-5 w-5" />
            </div>
            <h3 className="text-base font-semibold text-slate-900">
              {t.emptyTitle}
            </h3>
            <p className="mt-1.5 max-w-md text-sm text-slate-500 leading-relaxed">
              {t.emptyDesc}
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Result Header */}
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-4">
              <div>
                <h3 className="text-xl font-semibold text-slate-900">
                  {result.merchant}
                </h3>
                <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500 font-mono tabular-nums">
                  <span>{result.date}</span>
                  <span aria-hidden="true">·</span>
                  <span>{result.items.length} item</span>
                  <span aria-hidden="true">·</span>
                  <span>
                    {result.splitCount}{" "}
                    {language === "en" ? "people" : "orang"}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={handleSave}
                disabled={savedFlag}
                className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  savedFlag
                    ? "border border-emerald-200 bg-emerald-50 text-emerald-800"
                    : "bg-slate-900 text-white hover:bg-slate-800"
                }`}
              >
                <Check className="h-3.5 w-3.5" />
                <span>{savedFlag ? t.savedNotice : t.saveBtn}</span>
              </button>
            </div>

            {/* Summary KPI Strip */}
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 border-b border-slate-100 pb-5">
              <div>
                <p className="text-xs text-slate-500">{t.subtotal}</p>
                <p className="mt-1 font-mono text-sm font-semibold text-slate-900 tabular-nums">
                  {formatIdr(result.subtotal, result.currency)}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">{t.tax}</p>
                <p className="mt-1 font-mono text-sm font-semibold text-slate-900 tabular-nums">
                  {formatIdr(result.tax, result.currency)}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">{t.total}</p>
                <p className="mt-1 font-mono text-base font-bold text-slate-900 tabular-nums">
                  {formatIdr(result.total, result.currency)}
                </p>
              </div>
              <div>
                <p className="text-xs font-medium text-teal-700">{t.perPerson}</p>
                <p className="mt-1 font-mono text-base font-bold text-teal-700 tabular-nums">
                  {formatIdr(result.perPersonAmount, result.currency)}
                </p>
              </div>
            </div>

            {/* Itemized Data Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 text-xs font-medium text-slate-500">
                    <th className="py-2.5 pr-4">{t.colItem}</th>
                    <th className="py-2.5 px-3">{t.colCategory}</th>
                    <th className="py-2.5 px-3 text-right">{t.colQty}</th>
                    <th className="py-2.5 pl-3 text-right">{t.colTotal}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {result.items.map((item, idx) => (
                    <tr
                      key={`${item.name}-${idx}`}
                      className="hover:bg-slate-50/70 transition-colors"
                    >
                      <td className="py-2.5 pr-4 font-medium text-slate-900">
                        {item.name}
                      </td>
                      <td className="py-2.5 px-3 text-xs text-slate-600">
                        {item.category}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono text-xs text-slate-600 tabular-nums">
                        {item.quantity}
                      </td>
                      <td className="py-2.5 pl-3 text-right font-mono font-medium text-slate-900 tabular-nums">
                        {formatIdr(item.totalPrice, result.currency)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Actionable Savings Tip */}
            <div className="flex items-start gap-3 rounded-lg border border-slate-200 bg-slate-50 p-4">
              <Lightbulb className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-semibold text-slate-900">
                  {t.tipHeading}
                </p>
                <p className="mt-1 text-sm text-slate-600 leading-relaxed">
                  {result.savingsTip}
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
