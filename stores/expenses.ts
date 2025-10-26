import { defineStore } from 'pinia';
import type { Expense, CreateExpenseInput, UpdateExpenseInput } from '~/types/expense';
import { ExpenseCategory, ExpenseFrequency, ExpensePriority } from '~/types/expense';
import { calculateTotalMonthlyExpenses } from '~/utils/domain/expenses';
import { logger } from '~/utils/logger';
import type { ApiError } from '~/types/api';

export const useExpensesStore = defineStore('expenses', () => {
  // State
  const expenses = ref<Expense[]>([]);
  const loading = ref(false);
  const error = ref<string | null>(null);
  const summary = ref<any>(null);

  // Ensure expenses is always an array
  const safeExpenses = computed(() => expenses.value || []);

  // Actions
  const fetchExpenses = async () => {
    loading.value = true;
    error.value = null;

    try {
      const response = await $fetch('/api/expenses', {method:'GET'}) as { data: Expense[] };
      expenses.value = response.data;
    } catch (err: unknown) {
      const apiError = err as ApiError;
      const errorMessage = apiError.data?.error?.message || apiError.message || 'Failed to fetch expenses';
      error.value = errorMessage;
      logger.error('Failed to fetch expenses:', err);
    } finally {
      loading.value = false;
    }
  };

  const createExpense = async (expenseData: CreateExpenseInput) => {
    loading.value = true;
    error.value = null;

    try {
      const response = await $fetch('/api/expenses', {
        method: 'POST',
        body: expenseData,
      }) as { data: Expense };

      expenses.value.push(response.data);
      return response.data;
    } catch (err: unknown) {
      const apiError = err as ApiError;
      const errorMessage = apiError.data?.error?.message || apiError.message || 'Failed to create expense';
      error.value = errorMessage;
      logger.error('Failed to create expense:', err);
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const updateExpense = async (id: string, expenseData: UpdateExpenseInput) => {
    loading.value = true;
    error.value = null;

    try {
      const response = await $fetch(`/api/expenses/${id}`, {
        method: 'PUT' as any,
        body: expenseData,
      }) as { data: Expense };

      const index = expenses.value.findIndex(expense => expense.id === id);
      if (index !== -1) {
        expenses.value[index] = response.data;
      }

      return response.data;
    } catch (err: unknown) {
      const apiError = err as ApiError;
      const errorMessage = apiError.data?.error?.message || apiError.message || 'Failed to update expense';
      error.value = errorMessage;
      logger.error('Failed to update expense:', err);
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const deleteExpense = async (id: string) => {
    loading.value = true;
    error.value = null;

    try {
      await $fetch(`/api/expenses/${id}`, {
        method: 'DELETE' as any,
      }) as { success: boolean };

      expenses.value = expenses.value.filter(expense => expense.id !== id);
    } catch (err: unknown) {
      const apiError = err as ApiError;
      const errorMessage = apiError.data?.error?.message || apiError.message || 'Failed to delete expense';
      error.value = errorMessage;
      logger.error('Failed to delete expense:', err);
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const getExpenseSummary = async () => {
    loading.value = true;
    error.value = null;

    try {
      const response = await $fetch('/api/expenses/summary') as { data: { summary: any } };
      summary.value = response.data.summary;
      return response.data.summary;
    } catch (err: unknown) {
      const apiError = err as ApiError;
      const errorMessage = apiError.data?.error?.message || apiError.message || 'Failed to fetch expense summary';
      error.value = errorMessage;
      logger.error('Failed to fetch expense summary:', err);
      throw err;
    } finally {
      loading.value = false;
    }
  };

  // Getters
  const expensesByCategory = computed(() => {
    const grouped: Record<ExpenseCategory, Expense[]> = {} as any;
    
    Object.values(ExpenseCategory).forEach(category => {
      grouped[category] = expenses.value.filter(expense => expense.category === category);
    });
    
    return grouped;
  });

  const expensesByPriority = computed(() => {
    const grouped: Record<ExpensePriority, Expense[]> = {} as any;
    
    Object.values(ExpensePriority).forEach(priority => {
      grouped[priority] = expenses.value.filter(expense => expense.priority === priority);
    });
    
    return grouped;
  });

  const expensesByFrequency = computed(() => {
    const grouped: Record<ExpenseFrequency, Expense[]> = {} as any;
    
    Object.values(ExpenseFrequency).forEach(frequency => {
      grouped[frequency] = expenses.value.filter(expense => expense.frequency === frequency);
    });
    
    return grouped;
  });

  const monthlyTotal = computed(() => {
    // Use domain function for calculation
    const expenseData = expenses.value
      .filter(expense => expense.amount != null) // Filter out expenses with null/undefined amounts
      .map(expense => ({
        amount: parseFloat(expense.amount.toString()),
        frequency: Object.values(ExpenseFrequency).indexOf(expense.frequency)
      }));
    return calculateTotalMonthlyExpenses(expenseData);
  });

  const yearlyTotal = computed(() => {
    return monthlyTotal.value * 12;
  });

  const essentialExpenses = computed(() => {
    return expenses.value.filter(expense => expense.priority === ExpensePriority.ESSENTIAL);
  });

  const optionalExpenses = computed(() => {
    return expenses.value.filter(expense => expense.priority === ExpensePriority.OPTIONAL);
  });

  // Utility function to calculate monthly amount for a single expense
  const getMonthlyAmount = (expense: Expense): number => {
    if (expense.amount == null) {
      return 0;
    }
    const amount = parseFloat(expense.amount.toString());
    switch (expense.frequency) {
      case ExpenseFrequency.WEEKLY:
        return amount * 4.33;
      case ExpenseFrequency.QUARTERLY:
        return amount / 3;
      case ExpenseFrequency.YEARLY:
        return amount / 12;
      case ExpenseFrequency.MONTHLY:
      default:
        return amount;
    }
  };

  // Clear error
  const clearError = () => {
    error.value = null;
  };

  return {
    // State
    expenses: readonly(expenses),
    loading: readonly(loading),
    error: readonly(error),
    summary: readonly(summary),
    
    // Actions
    fetchExpenses,
    createExpense,
    updateExpense,
    deleteExpense,
    getExpenseSummary,
    clearError,
    
    // Getters
    expensesByCategory,
    expensesByPriority,
    expensesByFrequency,
    monthlyTotal,
    yearlyTotal,
    essentialExpenses,
    optionalExpenses,
    getMonthlyAmount,
  };
});
