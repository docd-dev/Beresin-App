import React from "react";
import { X } from "lucide-react";
import { COPY } from "../lib/i18n";
import type { Language } from "../types";

interface ProjectBriefModalProps {
  open: boolean;
  onClose: () => void;
  language: Language;
}

export function ProjectBriefModal({
  open,
  onClose,
  language,
}: ProjectBriefModalProps) {
  if (!open) return null;
  const t = COPY[language].brief;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="brief-title"
    >
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl border border-slate-200 bg-white p-6 shadow-xl space-y-5">
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          <h2 id="brief-title" className="text-lg font-semibold text-slate-900">
            {t.title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50 hover:text-slate-900"
          >
            <X className="h-3.5 w-3.5" />
            <span>{t.close}</span>
          </button>
        </div>

        <section className="space-y-1.5">
          <h3 className="text-sm font-semibold text-slate-900">
            {t.problemHeading}
          </h3>
          <p className="text-sm text-slate-600 leading-relaxed">
            {t.problemText}
          </p>
        </section>

        <section className="space-y-2 border-t border-slate-100 pt-4">
          <h3 className="text-sm font-semibold text-slate-900">
            {t.solutionHeading}
          </h3>
          <ul className="space-y-1.5 text-sm text-slate-600 list-disc pl-5">
            {t.solutionItems.map((item, idx) => (
              <li key={idx} className="leading-relaxed">
                {item}
              </li>
            ))}
          </ul>
        </section>

        <section className="space-y-1.5 border-t border-slate-100 pt-4">
          <h3 className="text-sm font-semibold text-slate-900">
            {t.techHeading}
          </h3>
          <p className="text-sm text-slate-600 leading-relaxed">
            {t.techText}
          </p>
        </section>

        <section className="space-y-2 border-t border-slate-100 pt-4">
          <h3 className="text-sm font-semibold text-slate-900">
            {t.demoHeading}
          </h3>
          <ol className="space-y-1.5 text-xs font-mono text-slate-700 bg-slate-50 rounded-lg border border-slate-200 p-4">
            {t.demoSteps.map((step, idx) => (
              <li key={idx} className="leading-relaxed">
                {step}
              </li>
            ))}
          </ol>
        </section>
      </div>
    </div>
  );
}
