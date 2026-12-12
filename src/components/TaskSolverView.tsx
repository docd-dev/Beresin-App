import React, { useMemo, useState } from "react";
import {
  CheckSquare,
  Square,
  AlertCircle,
  Clock,
  Sparkles,
  Loader2,
  Trash2,
} from "lucide-react";
import { ImageDropzone } from "./ImageDropzone";
import { COPY, SAMPLE_ASSETS } from "../lib/i18n";
import type { LoadedImagePayload } from "../lib/imageUtils";
import type { Language, OrganizedTask, TaskAnalysisResult } from "../types";

interface TaskSolverViewProps {
  language: Language;
  tasks: OrganizedTask[];
  onReplaceTasks: (tasks: OrganizedTask[]) => void;
  onToggleTask: (id: string) => void;
  onClearCompleted: () => void;
}

export function TaskSolverView({
  language,
  tasks,
  onReplaceTasks,
  onToggleTask,
  onClearCompleted,
}: TaskSolverViewProps) {
  const t = COPY[language].tasks;
  const [image, setImage] = useState<LoadedImagePayload | null>(null);
  const [textNote, setTextNote] = useState("");
  const [availableHours, setAvailableHours] = useState(4);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [summaryMeta, setSummaryMeta] = useState<{
    summary: string;
    focusAdvice: string;
    totalMinutes: number;
  } | null>(null);
  const [quadrantFilter, setQuadrantFilter] = useState<string>("ALL");

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!image && !textNote.trim()) {
      setError(
        language === "en"
          ? "Upload a note photo or type your tasks first."
          : "Unggah foto catatan atau ketik daftar kegiatan terlebih dahulu."
      );
      return;
    }

    setLoading(true);
    try {
      const response = await fetch("/api/solve/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          imageBase64: image?.base64,
          mimeType: image?.mimeType,
          textNote: textNote.trim() || undefined,
          availableHours,
          language,
        }),
      });
      const data = (await response.json()) as TaskAnalysisResult & {
        error?: string;
      };
      if (!response.ok) {
        throw new Error(data.error || "Gagal menyusun prioritas tugas.");
      }

      const mapped: OrganizedTask[] = data.tasks.map((item, idx) => ({
        ...item,
        id: `task_${Date.now()}_${idx}`,
        completed: false,
      }));

      onReplaceTasks(mapped);
      setSummaryMeta({
        summary: data.summary,
        focusAdvice: data.focusAdvice,
        totalMinutes: data.totalEstimatedMinutes,
      });
      setQuadrantFilter("ALL");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Terjadi kesalahan jaringan.");
    } finally {
      setLoading(false);
    }
  };

  const quadrants = useMemo(() => {
    const set = new Set<string>();
    tasks.forEach((item) => set.add(item.quadrant));
    return Array.from(set);
  }, [tasks]);

  const visibleTasks = useMemo(() => {
    if (quadrantFilter === "ALL") return tasks;
    return tasks.filter((item) => item.quadrant === quadrantFilter);
  }, [tasks, quadrantFilter]);

  const completedCount = tasks.filter((item) => item.completed).length;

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
          sampleUrl={SAMPLE_ASSETS.notes}
          sampleFileName="catatan-tugas-harian.jpg"
          onError={(msg) => setError(msg)}
        />

        <div>
          <label
            htmlFor="tasks-note"
            className="block text-xs font-medium text-slate-700 mb-1.5"
          >
            {t.noteLabel}
          </label>
          <textarea
            id="tasks-note"
            rows={3}
            value={textNote}
            onChange={(e) => setTextNote(e.target.value)}
            placeholder={t.notePlaceholder}
            className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none focus:ring-1 focus:ring-teal-600"
          />
        </div>

        <div className="flex items-center justify-between gap-4 border-t border-slate-100 pt-4">
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-slate-500" />
            <label
              htmlFor="hours-select"
              className="text-xs font-medium text-slate-700"
            >
              {t.hoursLabel}
            </label>
          </div>
          <div className="flex items-center gap-1.5">
            {[2, 4, 6, 8].map((hr) => (
              <button
                key={hr}
                type="button"
                onClick={() => setAvailableHours(hr)}
                className={`h-8 w-9 rounded-md text-xs font-mono font-medium transition-colors ${
                  availableHours === hr
                    ? "bg-slate-900 text-white"
                    : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                }`}
              >
                {hr}h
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

      {/* Right Organized Plan Column */}
      <div className="lg:col-span-7 rounded-xl border border-slate-200 bg-white p-6">
        {loading ? (
          <div className="space-y-4 py-4">
            <div className="h-6 w-56 animate-pulse rounded bg-slate-100" />
            <div className="space-y-2.5 pt-2">
              {[1, 2, 3, 4].map((i) => (
                <div
                  key={i}
                  className="h-14 w-full animate-pulse rounded bg-slate-100"
                />
              ))}
            </div>
          </div>
        ) : tasks.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-500">
              <CheckSquare className="h-5 w-5" />
            </div>
            <h3 className="text-base font-semibold text-slate-900">
              {t.emptyTitle}
            </h3>
            <p className="mt-1.5 max-w-md text-sm text-slate-500 leading-relaxed">
              {t.emptyDesc}
            </p>
          </div>
        ) : (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
              <div>
                <h3 className="text-lg font-semibold text-slate-900">
                  {t.activeListHeading}
                </h3>
                <p className="mt-0.5 text-xs text-slate-500 font-mono tabular-nums">
                  {completedCount}/{tasks.length} selesai
                  {summaryMeta ? ` · Estimasi ${summaryMeta.totalMinutes} mnt` : ""}
                </p>
              </div>

              {completedCount > 0 && (
                <button
                  type="button"
                  onClick={onClearCompleted}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>{t.clearDoneBtn}</span>
                </button>
              )}
            </div>

            {summaryMeta && (
              <p className="text-sm text-slate-600 leading-relaxed">
                {summaryMeta.summary}
              </p>
            )}

            {/* Quadrant Filter Buttons */}
            <div className="flex flex-wrap items-center gap-1.5 rounded-lg bg-slate-100 p-1">
              <button
                type="button"
                onClick={() => setQuadrantFilter("ALL")}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  quadrantFilter === "ALL"
                    ? "bg-white text-slate-900 shadow-sm"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {t.allFilter}
              </button>
              {quadrants.map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => setQuadrantFilter(q)}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    quadrantFilter === q
                      ? "bg-white text-slate-900 shadow-sm"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  {q}
                </button>
              ))}
            </div>

            {/* Task Rows */}
            <div className="divide-y divide-slate-100">
              {visibleTasks.map((task) => {
                const isUrgent =
                  task.quadrant.toLowerCase().includes("penting") ||
                  task.quadrant.toLowerCase().includes("urgent");
                return (
                  <div
                    key={task.id}
                    className="flex items-start gap-3 py-3.5 transition-colors hover:bg-slate-50/60"
                  >
                    <button
                      type="button"
                      onClick={() => onToggleTask(task.id)}
                      aria-label={task.title}
                      className="mt-0.5 text-slate-500 hover:text-teal-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 rounded"
                    >
                      {task.completed ? (
                        <CheckSquare className="h-5 w-5 text-teal-700" />
                      ) : (
                        <Square className="h-5 w-5" />
                      )}
                    </button>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <p
                          className={`text-sm font-medium ${
                            task.completed
                              ? "text-slate-400 line-through"
                              : "text-slate-900"
                          }`}
                        >
                          {task.title}
                        </p>
                        <span className="font-mono text-xs text-slate-500 tabular-nums whitespace-nowrap">
                          {task.estimatedMinutes} mnt · {task.bestTimeSlot}
                        </span>
                      </div>

                      <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                        <span
                          className={
                            isUrgent
                              ? "font-medium text-amber-700"
                              : "text-slate-600"
                          }
                        >
                          {task.quadrant}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{task.category}</span>
                      </div>

                      <p className="mt-1.5 text-xs text-slate-600">
                        <span className="font-medium text-slate-700">
                          {t.firstStepLabel}
                        </span>{" "}
                        {task.firstActionStep}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>

            {summaryMeta?.focusAdvice && (
              <div className="flex items-start gap-3 rounded-lg border border-slate-200 bg-slate-50 p-4">
                <Sparkles className="h-4 w-4 text-teal-700 shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs font-semibold text-slate-900">
                    {t.focusHeading}
                  </p>
                  <p className="mt-1 text-sm text-slate-600 leading-relaxed">
                    {summaryMeta.focusAdvice}
                  </p>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
