import React, { useState } from "react";
import {
  Utensils,
  Clock,
  ShoppingBag,
  AlertCircle,
  Leaf,
  Loader2,
  Check,
  Plus,
} from "lucide-react";
import { ImageDropzone } from "./ImageDropzone";
import { COPY, SAMPLE_ASSETS } from "../lib/i18n";
import { formatIdr, type LoadedImagePayload } from "../lib/imageUtils";
import type { Language, OrganizedTask, PantryAnalysisResult } from "../types";

interface PantrySolverViewProps {
  language: Language;
  onAddShoppingTasks: (tasks: OrganizedTask[]) => void;
}

export function PantrySolverView({
  language,
  onAddShoppingTasks,
}: PantrySolverViewProps) {
  const t = COPY[language].pantry;
  const [image, setImage] = useState<LoadedImagePayload | null>(null);
  const [textNote, setTextNote] = useState("");
  const [servings, setServings] = useState(2);
  const [pref, setPref] = useState(t.prefOptions[0]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<PantryAnalysisResult | null>(null);
  const [addedIndices, setAddedIndices] = useState<number[]>([]);

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setAddedIndices([]);

    if (!image && !textNote.trim()) {
      setError(
        language === "en"
          ? "Upload a kitchen photo or list your available ingredients."
          : "Unggah foto bahan dapur atau tuliskan bahan yang tersedia."
      );
      return;
    }

    setLoading(true);
    try {
      const response = await fetch("/api/solve/pantry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          imageBase64: image?.base64,
          mimeType: image?.mimeType,
          textNote: textNote.trim() || undefined,
          servings,
          dietaryPref: pref,
          language,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Gagal memproses analisis dapur.");
      }
      setResult(data as PantryAnalysisResult);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Terjadi kesalahan jaringan.");
    } finally {
      setLoading(false);
    }
  };

  const handleAddMissingToTasks = (recipeIdx: number) => {
    if (!result) return;
    const recipe = result.recipes[recipeIdx];
    if (!recipe || recipe.missingIngredients.length === 0) return;

    const newTasks: OrganizedTask[] = recipe.missingIngredients.map((m, i) => ({
      id: `shop_${Date.now()}_${recipeIdx}_${i}`,
      title:
        language === "en"
          ? `Buy ${m.item} (for ${recipe.title})`
          : `Beli ${m.item} (untuk ${recipe.title})`,
      quadrant: language === "en" ? "Quick (<10m)" : "Cepat (<10m)",
      category: language === "en" ? "Groceries" : "Belanja / Luar Rumah",
      estimatedMinutes: 15,
      bestTimeSlot: language === "en" ? "Before cooking" : "Sebelum jam masak",
      firstActionStep:
        language === "en"
          ? `Estimate budget ${formatIdr(m.estimatedCostIdr)}`
          : `Siapkan estimasi ${formatIdr(m.estimatedCostIdr)}`,
      completed: false,
    }));

    onAddShoppingTasks(newTasks);
    setAddedIndices((prev) => [...prev, recipeIdx]);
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
          sampleUrl={SAMPLE_ASSETS.pantry}
          sampleFileName="bahan-dapur-harian.jpg"
          onError={(msg) => setError(msg)}
        />

        <div>
          <label
            htmlFor="pantry-note"
            className="block text-xs font-medium text-slate-700 mb-1.5"
          >
            {t.noteLabel}
          </label>
          <textarea
            id="pantry-note"
            rows={2}
            value={textNote}
            onChange={(e) => setTextNote(e.target.value)}
            placeholder={t.notePlaceholder}
            className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none focus:ring-1 focus:ring-teal-600"
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 border-t border-slate-100 pt-4">
          <div>
            <label
              htmlFor="pantry-servings"
              className="block text-xs font-medium text-slate-700 mb-1.5"
            >
              {t.servingsLabel}
            </label>
            <div className="flex items-center gap-1.5">
              {[1, 2, 3, 4].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setServings(n)}
                  className={`h-8 flex-1 rounded-md text-xs font-mono font-medium transition-colors ${
                    servings === n
                      ? "bg-slate-900 text-white"
                      : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  {n}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label
              htmlFor="pantry-pref"
              className="block text-xs font-medium text-slate-700 mb-1.5"
            >
              {t.prefLabel}
            </label>
            <select
              id="pantry-pref"
              value={pref}
              onChange={(e) => setPref(e.target.value)}
              className="h-8 w-full rounded-md border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-800 focus:border-teal-600 focus:outline-none"
            >
              {t.prefOptions.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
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

      {/* Right Result Column */}
      <div className="lg:col-span-7 rounded-xl border border-slate-200 bg-white p-6">
        {loading ? (
          <div className="space-y-4 py-4">
            <div className="h-6 w-52 animate-pulse rounded bg-slate-100" />
            <div className="h-24 w-full animate-pulse rounded bg-slate-100" />
            <div className="h-36 w-full animate-pulse rounded bg-slate-100" />
          </div>
        ) : !result ? (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-500">
              <Utensils className="h-5 w-5" />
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
            {/* Detected Ingredients */}
            <div className="border-b border-slate-100 pb-5">
              <h3 className="text-sm font-semibold text-slate-900 mb-3">
                {t.detectedHeading}
              </h3>
              <div className="divide-y divide-slate-100">
                {result.detectedIngredients.map((ing, i) => (
                  <div
                    key={`${ing.name}-${i}`}
                    className="flex flex-wrap items-baseline justify-between gap-2 py-2 text-sm"
                  >
                    <div className="font-medium text-slate-900">{ing.name}</div>
                    <div className="flex items-center gap-2 text-xs text-slate-500">
                      <span className="font-mono tabular-nums">
                        {ing.estimatedAmount}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{ing.freshnessNote}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Recipes */}
            <div className="space-y-5">
              <h3 className="text-sm font-semibold text-slate-900">
                {t.recipesHeading}
              </h3>

              <div className="divide-y divide-slate-200">
                {result.recipes.map((recipe, idx) => {
                  const isAdded = addedIndices.includes(idx);
                  return (
                    <div key={`${recipe.title}-${idx}`} className="py-5 first:pt-0 last:pb-0 space-y-3">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <h4 className="text-base font-semibold text-slate-900">
                            {idx + 1}. {recipe.title}
                          </h4>
                          <div className="mt-1 flex items-center gap-2 text-xs text-slate-500">
                            <span className="inline-flex items-center gap-1 font-mono tabular-nums">
                              <Clock className="h-3.5 w-3.5" />
                              {recipe.prepMinutes} mnt
                            </span>
                            <span aria-hidden="true">·</span>
                            <span>{recipe.difficulty}</span>
                            <span aria-hidden="true">·</span>
                            <span>{recipe.usesIngredients.join(", ")}</span>
                          </div>
                        </div>

                        {recipe.missingIngredients.length > 0 && (
                          <button
                            type="button"
                            onClick={() => handleAddMissingToTasks(idx)}
                            disabled={isAdded}
                            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                              isAdded
                                ? "border border-emerald-200 bg-emerald-50 text-emerald-800"
                                : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                            }`}
                          >
                            {isAdded ? (
                              <Check className="h-3.5 w-3.5" />
                            ) : (
                              <Plus className="h-3.5 w-3.5" />
                            )}
                            <span>
                              {isAdded ? t.addedShoppingNotice : t.addShoppingBtn}
                            </span>
                          </button>
                        )}
                      </div>

                      {recipe.missingIngredients.length > 0 && (
                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600 bg-slate-50 rounded-lg px-3.5 py-2.5">
                          <span className="inline-flex items-center gap-1.5 font-medium text-slate-800">
                            <ShoppingBag className="h-3.5 w-3.5 text-amber-600" />
                            {t.missingHeading}:
                          </span>
                          {recipe.missingIngredients.map((m, mIdx) => (
                            <span key={`${m.item}-${mIdx}`} className="font-mono tabular-nums">
                              {m.item} (~{formatIdr(m.estimatedCostIdr)})
                            </span>
                          ))}
                        </div>
                      )}

                      <ol className="space-y-1.5 text-sm text-slate-700 pl-4 list-decimal">
                        {recipe.steps.map((step, sIdx) => (
                          <li key={sIdx} className="leading-relaxed">
                            {step}
                          </li>
                        ))}
                      </ol>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Zero Waste Tip */}
            <div className="flex items-start gap-3 rounded-lg border border-slate-200 bg-slate-50 p-4">
              <Leaf className="h-4 w-4 text-emerald-700 shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-semibold text-slate-900">
                  {t.wasteHeading}
                </p>
                <p className="mt-1 text-sm text-slate-600 leading-relaxed">
                  {result.wasteReductionTip}
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
