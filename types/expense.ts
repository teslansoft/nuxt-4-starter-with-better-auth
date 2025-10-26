export enum ExpenseCategory {
  UTILITIES = 'Utilities',
  TRANSPORTATION = 'Transportation',
  INSURANCE = 'Insurance',
  COMMUNICATION = 'Communication',
  ENTERTAINMENT = 'Entertainment',
  TECHNOLOGY = 'Technology',
  OTHER = 'Other'
}

export enum ExpenseFrequency {
  MONTHLY = 'Monthly',
  QUARTERLY = 'Quarterly',
  YEARLY = 'Yearly',
  WEEKLY = 'Weekly'
}

export enum ExpensePriority {
  ESSENTIAL = 'Essential',
  OPTIONAL = 'Optional'
}

export interface Expense {
  id: string;
  userId: string;
  name: string;
  amount: number;
  category: ExpenseCategory;
  frequency: ExpenseFrequency;
  priority: ExpensePriority;
  provider?: string;
  nextDueDate?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateExpenseInput {
  name: string;
  amount: number;
  category: ExpenseCategory;
  frequency: ExpenseFrequency;
  priority: ExpensePriority;
  provider?: string;
  nextDueDate?: string;
}

export interface UpdateExpenseInput {
  name?: string;
  amount?: number;
  category?: ExpenseCategory;
  frequency?: ExpenseFrequency;
  priority?: ExpensePriority;
  provider?: string;
  nextDueDate?: string;
}

// Expense Summary type
export interface ExpenseSummary {
  totalMonthly: number;
  totalAnnual: number;
  byCategory: Record<string, number>;
  byPriority: {
    essential: number;
    optional: number;
  };
  count: number;
}
