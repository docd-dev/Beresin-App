export type Language = "id" | "en";

export type WorkspaceTab = "expense" | "pantry" | "tasks" | "ledger";

export interface ExpenseItem {
  name: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  category: string;
}

export interface ExpenseAnalysisResult {
  merchant: string;
  date: string;
  currency: string;
  items: ExpenseItem[];
  subtotal: number;
  tax: number;
  total: number;
  splitCount: number;
  perPersonAmount: number;
  savingsTip: string;
}

export interface DetectedIngredient {
  name: string;
  estimatedAmount: string;
  freshnessNote: string;
}

export interface MissingIngredient {
  item: string;
  estimatedCostIdr: number;
}

export interface MealRecipe {
  title: string;
  prepMinutes: number;
  difficulty: string;
  usesIngredients: string[];
  missingIngredients: MissingIngredient[];
  steps: string[];
}

export interface PantryAnalysisResult {
  detectedIngredients: DetectedIngredient[];
  recipes: MealRecipe[];
  wasteReductionTip: string;
}

export interface OrganizedTask {
  id: string;
  title: string;
  quadrant: string;
  category: string;
  estimatedMinutes: number;
  bestTimeSlot: string;
  firstActionStep: string;
  completed: boolean;
}

export interface TaskAnalysisResult {
  summary: string;
  totalEstimatedMinutes: number;
  tasks: Omit<OrganizedTask, "id" | "completed">[];
  focusAdvice: string;
}

export interface SavedExpenseEntry {
  id: string;
  createdAt: string;
  merchant: string;
  date: string;
  currency: string;
  total: number;
  splitCount: number;
  perPersonAmount: number;
  primaryCategory: string;
  itemCount: number;
  items: ExpenseItem[];
  savingsTip: string;
}
