import React, { useEffect, useState } from "react";
import {
  Receipt,
  Utensils,
  CheckSquare,
  BookOpen,
  FileText,
  Download,
  Menu,
  X,
} from "lucide-react";
import { COPY } from "./lib/i18n";
import { ExpenseSolverView } from "./components/ExpenseSolverView";
import { PantrySolverView } from "./components/PantrySolverView";
import { TaskSolverView } from "./components/TaskSolverView";
import { LedgerView } from "./components/LedgerView";
import { ProjectBriefModal } from "./components/ProjectBriefModal";
import type {
  Language,
  OrganizedTask,
  SavedExpenseEntry,
  WorkspaceTab,
} from "./types";

const STORAGE_KEYS = {
  ledger: "beresin_ledger_v1",
  tasks: "beresin_tasks_v1",
  lang: "beresin_lang_v1",
  seeded: "beresin_seeded_v1",
} as const;

const SEED_LEDGER: SavedExpenseEntry[] = [
  {
    id: "seed_exp_1",
    createdAt: "2026-12-10T12:15:00.000Z",
    merchant: "Warteg Bahari Jaya",
    date: "2026-12-10",
    currency: "IDR",
    total: 54000,
    splitCount: 2,
    perPersonAmount: 27000,
    primaryCategory: "Konsumsi & Minuman",
    itemCount: 2,
    items: [
      {
        name: "Paket Nasi Ayam Bakar + Sayur",
        quantity: 2,
        unitPrice: 23000,
        totalPrice: 46000,
        category: "Konsumsi & Minuman",
      },
      {
        name: "Es Teh Tawar",
        quantity: 2,
        unitPrice: 4000,
        totalPrice: 8000,
        category: "Konsumsi & Minuman",
      },
    ],
    savingsTip:
      "Membawa botol minum isi ulang saat makan siang dapat menghemat sekitar Rp8.000 per hari.",
  },
  {
    id: "seed_exp_2",
    createdAt: "2026-12-09T18:40:00.000Z",
    merchant: "Token Listrik PLN",
    date: "2026-12-09",
    currency: "IDR",
    total: 102500,
    splitCount: 1,
    perPersonAmount: 102500,
    primaryCategory: "Tagihan & Utilitas",
    itemCount: 1,
    items: [
      {
        name: "Token Prabayar 100k + Admin",
        quantity: 1,
        unitPrice: 102500,
        totalPrice: 102500,
        category: "Tagihan & Utilitas",
      },
    ],
    savingsTip:
      "Atur timer AC di suhu 25°C sebelum tidur agar pemakaian token bulanan lebih stabil.",
  },
];

const SEED_TASKS: OrganizedTask[] = [
  {
    id: "seed_task_1",
    title: "Bayar tagihan air bulanan sebelum tenggat sore",
    quadrant: "Penting & Mendesak",
    category: "Tagihan & Admin",
    estimatedMinutes: 10,
    bestTimeSlot: "09:00 - 09:15",
    firstActionStep: "Buka aplikasi pembayaran dan masukkan ID pelanggan.",
    completed: false,
  },
  {
    id: "seed_task_2",
    title: "Cek stok beras dan minyak goreng di dapur",
    quadrant: "Cepat (<10m)",
    category: "Rumah Tangga",
    estimatedMinutes: 5,
    bestTimeSlot: "17:30 - 17:40",
    firstActionStep: "Periksa rak dapur sebelum menyusun daftar belanja mingguan.",
    completed: false,
  },
];

function exportLedgerCsv(entries: SavedExpenseEntry[]) {
  const header = [
    "Date",
    "Merchant",
    "Primary Category",
    "Items Count",
    "Split People",
    "Total",
    "Your Share",
  ];
  const rows = entries.map((e) => [
    e.date,
    `"${e.merchant.replace(/"/g, '""')}"`,
    `"${e.primaryCategory.replace(/"/g, '""')}"`,
    String(e.itemCount),
    String(e.splitCount),
    String(e.total),
    String(e.perPersonAmount),
  ]);
  const csvContent = [header.join(","), ...rows.map((r) => r.join(","))].join(
    "\n"
  );
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `beresin-ledger-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export default function App() {
  const [language, setLanguage] = useState<Language>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.lang);
    return saved === "en" ? "en" : "id";
  });

  const [activeTab, setActiveTab] = useState<WorkspaceTab>("expense");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [briefOpen, setBriefOpen] = useState(false);

  const [ledger, setLedger] = useState<SavedExpenseEntry[]>(() => {
    try {
      const alreadySeeded = localStorage.getItem(STORAGE_KEYS.seeded);
      const raw = localStorage.getItem(STORAGE_KEYS.ledger);
      if (raw) {
        return JSON.parse(raw) as SavedExpenseEntry[];
      }
      if (!alreadySeeded) {
        return SEED_LEDGER;
      }
      return [];
    } catch {
      return SEED_LEDGER;
    }
  });

  const [tasks, setTasks] = useState<OrganizedTask[]>(() => {
    try {
      const alreadySeeded = localStorage.getItem(STORAGE_KEYS.seeded);
      const raw = localStorage.getItem(STORAGE_KEYS.tasks);
      if (raw) {
        return JSON.parse(raw) as OrganizedTask[];
      }
      if (!alreadySeeded) {
        return SEED_TASKS;
      }
      return [];
    } catch {
      return SEED_TASKS;
    }
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.seeded, "1");
    localStorage.setItem(STORAGE_KEYS.ledger, JSON.stringify(ledger));
  }, [ledger]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.tasks, JSON.stringify(tasks));
  }, [tasks]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.lang, language);
  }, [language]);

  const t = COPY[language];

  const navItems: Array<{
    id: WorkspaceTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    count?: number;
  }> = [
    { id: "expense", label: t.nav.expense, icon: Receipt },
    { id: "pantry", label: t.nav.pantry, icon: Utensils },
    {
      id: "tasks",
      label: t.nav.tasks,
      icon: CheckSquare,
      count: tasks.filter((item) => !item.completed).length,
    },
    {
      id: "ledger",
      label: t.nav.ledger,
      icon: BookOpen,
      count: ledger.length,
    },
  ];

  const activeNavLabel =
    navItems.find((item) => item.id === activeTab)?.label ?? t.nav.expense;

  const handleSaveExpense = (entry: SavedExpenseEntry) => {
    setLedger((prev) => [entry, ...prev]);
  };

  const handleDeleteExpense = (id: string) => {
    setLedger((prev) => prev.filter((item) => item.id !== id));
  };

  const handleAddShoppingTasks = (newTasks: OrganizedTask[]) => {
    setTasks((prev) => [...newTasks, ...prev]);
  };

  const handleReplaceTasks = (newTasks: OrganizedTask[]) => {
    setTasks(newTasks);
  };

  const handleToggleTask = (id: string) => {
    setTasks((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, completed: !item.completed } : item
      )
    );
  };

  const handleClearCompleted = () => {
    setTasks((prev) => prev.filter((item) => !item.completed));
  };

  const SidebarContent = (
    <div className="flex h-full flex-col justify-between p-4">
      <div className="space-y-6">
        <div className="px-2 pt-1">
          <span className="font-display text-xl font-bold tracking-tight text-slate-900 whitespace-nowrap">
            {t.brand}
          </span>
        </div>

        <nav className="space-y-1" aria-label="Workspace Navigation">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveTab(item.id);
                  setMobileMenuOpen(false);
                }}
                className={`flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-medium transition-colors whitespace-nowrap ${
                  isActive
                    ? "bg-teal-50 text-teal-800"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                }`}
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <Icon
                    className={`h-4 w-4 shrink-0 ${
                      isActive ? "text-teal-700" : "text-slate-400"
                    }`}
                  />
                  <span className="truncate">{item.label}</span>
                </span>
                {typeof item.count === "number" && item.count > 0 && (
                  <span className="font-mono text-xs text-slate-500 tabular-nums shrink-0">
                    {item.count}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      <div className="border-t border-slate-200 pt-4 space-y-2">
        <button
          type="button"
          onClick={() => {
            setBriefOpen(true);
            setMobileMenuOpen(false);
          }}
          className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-colors whitespace-nowrap"
        >
          <FileText className="h-4 w-4 text-slate-400 shrink-0" />
          <span className="truncate">{t.nav.brief}</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 border-r border-slate-200 bg-white">
        <div className="sticky top-0 h-screen">{SidebarContent}</div>
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-40 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/30"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative z-50 w-64 bg-white border-r border-slate-200 h-full">
            <div className="flex justify-end p-2">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close navigation"
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            {SidebarContent}
          </aside>
        </div>
      )}

      {/* Main Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Workspace Top Header */}
        <header className="sticky top-0 z-30 flex items-center justify-between gap-4 border-b border-slate-200 bg-white px-4 py-3 sm:px-8">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation"
              className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="flex items-center gap-2 text-sm truncate">
              <span className="font-medium text-slate-400 hidden sm:inline">
                {t.brand}
              </span>
              <span
                aria-hidden="true"
                className="text-slate-300 hidden sm:inline"
              >
                /
              </span>
              <h1 className="font-semibold text-slate-900 truncate">
                {activeNavLabel}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <div className="flex items-center rounded-lg bg-slate-100 p-0.5">
              <button
                type="button"
                onClick={() => setLanguage("id")}
                className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  language === "id"
                    ? "bg-white text-slate-900 shadow-sm"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                ID
              </button>
              <button
                type="button"
                onClick={() => setLanguage("en")}
                className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  language === "en"
                    ? "bg-white text-slate-900 shadow-sm"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                EN
              </button>
            </div>

            <button
              type="button"
              onClick={() => exportLedgerCsv(ledger)}
              disabled={ledger.length === 0}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50 transition-colors whitespace-nowrap shrink-0"
            >
              <Download className="h-3.5 w-3.5" />
              <span>{t.header.exportCsv}</span>
            </button>
          </div>
        </header>

        {/* Main Viewport */}
        <main className="mx-auto w-full max-w-[1200px] flex-1 p-4 sm:p-8">
          {activeTab === "expense" && (
            <ExpenseSolverView
              language={language}
              onSaveEntry={handleSaveExpense}
            />
          )}
          {activeTab === "pantry" && (
            <PantrySolverView
              language={language}
              onAddShoppingTasks={handleAddShoppingTasks}
            />
          )}
          {activeTab === "tasks" && (
            <TaskSolverView
              language={language}
              tasks={tasks}
              onReplaceTasks={handleReplaceTasks}
              onToggleTask={handleToggleTask}
              onClearCompleted={handleClearCompleted}
            />
          )}
          {activeTab === "ledger" && (
            <LedgerView
              language={language}
              entries={ledger}
              onDeleteEntry={handleDeleteExpense}
              onGoToScanner={() => setActiveTab("expense")}
            />
          )}
        </main>
      </div>

      <ProjectBriefModal
        open={briefOpen}
        onClose={() => setBriefOpen(false)}
        language={language}
      />
    </div>
  );
}
