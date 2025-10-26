/**
 * Expense Service
 * Handles all database operations for expenses
 * Single source of truth for expense CRUD operations
 */

import { eq, and, sql } from 'drizzle-orm';
import { db } from '../db';
import { expenses } from '../db/schema';
import { NotFoundError } from '../utils/validation';
import {
  convertToMonthlyAmountFromString,
  calculateTotalMonthlyExpenses
} from '~/utils/domain/expenses';
import type {
  ExpenseCategory,
  ExpenseFrequency,
  ExpensePriority
} from '~/types/expense';

/**
 * Expense entity type (matches database schema)
 */
export interface Expense {
  id: string;
  userId: string;
  name: string;
  amount: string;
  category: ExpenseCategory;
  frequency: ExpenseFrequency;
  priority: ExpensePriority;
  provider: string | null;
  nextDueDate: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Input for creating an expense
 */
export interface CreateExpenseInput {
  name: string;
  amount: number;
  category: ExpenseCategory;
  frequency: ExpenseFrequency;
  priority: ExpensePriority;
  provider?: string;
  nextDueDate?: string;
}

/**
 * Input for updating an expense
 */
export interface UpdateExpenseInput {
  name?: string;
  amount?: number;
  category?: ExpenseCategory;
  frequency?: ExpenseFrequency;
  priority?: ExpensePriority;
  provider?: string;
  nextDueDate?: string;
}

/**
 * Expense summary with calculated totals
 */
export interface ExpenseSummary {
  totalExpenses: number;
  monthlyTotal: number;
  yearlyTotal: number;
  byCategory: Record<string, number>;
  byPriority: Record<string, number>;
  byFrequency: Record<string, number>;
}

/**
 * Expense Service Class
 * All database operations for expenses in one place
 */
export class ExpenseService {
  /**
   * Get all expenses for a user
   */
  async getAllExpenses(userId: string): Promise<Expense[]> {
    return await db
      .select()
      .from(expenses)
      .where(eq(expenses.userId, userId))
      .orderBy(expenses.createdAt);
  }

  /**
   * Get expense by ID with ownership validation
   */
  async getExpenseById(id: string, userId: string): Promise<Expense> {
    const [expense] = await db
      .select()
      .from(expenses)
      .where(and(eq(expenses.id, id), eq(expenses.userId, userId)))
      .limit(1);

    if (!expense) {
      throw new NotFoundError('Expense not found');
    }

    return expense;
  }

  /**
   * Create a new expense
   */
  async createExpense(input: CreateExpenseInput, userId: string): Promise<Expense> {
    // Parse nextDueDate properly if provided
    let parsedDueDate: Date | null = null;
    if (input.nextDueDate) {
      // Handle YYYY-MM-DD format
      parsedDueDate = new Date(input.nextDueDate + 'T00:00:00.000Z');
    }

    const [newExpense] = await db
      .insert(expenses)
      .values({
        userId,
        name: input.name,
        amount: input.amount.toString(),
        category: input.category,
        frequency: input.frequency,
        priority: input.priority,
        provider: input.provider || null,
        nextDueDate: parsedDueDate,
      })
      .returning();

    return newExpense;
  }

  /**
   * Update an expense
   */
  async updateExpense(
    id: string,
    input: UpdateExpenseInput,
    userId: string
  ): Promise<Expense> {
    // Verify ownership first
    await this.getExpenseById(id, userId);

    // Build update object with only provided fields
    const updateData: any = {
      updatedAt: new Date(),
    };

    if (input.name !== undefined) updateData.name = input.name;
    if (input.amount !== undefined) updateData.amount = input.amount.toString();
    if (input.category !== undefined) updateData.category = input.category;
    if (input.frequency !== undefined) updateData.frequency = input.frequency;
    if (input.priority !== undefined) updateData.priority = input.priority;
    if (input.provider !== undefined) updateData.provider = input.provider || null;
    if (input.nextDueDate !== undefined) {
      // Parse YYYY-MM-DD format properly
      updateData.nextDueDate = input.nextDueDate
        ? new Date(input.nextDueDate + 'T00:00:00.000Z')
        : null;
    }

    // Update the expense
    const [updatedExpense] = await db
      .update(expenses)
      .set(updateData)
      .where(and(eq(expenses.id, id), eq(expenses.userId, userId)))
      .returning();

    return updatedExpense;
  }

  /**
   * Delete an expense
   */
  async deleteExpense(id: string, userId: string): Promise<void> {
    // Verify ownership first
    await this.getExpenseById(id, userId);

    await db
      .delete(expenses)
      .where(and(eq(expenses.id, id), eq(expenses.userId, userId)));
  }

  /**
   * Calculate expense summary with totals by category, priority, and frequency
   * Uses domain logic for calculations
   */
  async getExpenseSummary(userId: string): Promise<ExpenseSummary> {
    const userExpenses = await this.getAllExpenses(userId);

    // Initialize category, priority, and frequency totals
    const byCategory: Record<string, number> = {};
    const byPriority: Record<string, number> = {};
    const byFrequency: Record<string, number> = {};

    // Calculate totals using domain logic
    const expenseData = userExpenses.map(expense => {
      const amount = parseFloat(expense.amount);
      const monthlyAmount = convertToMonthlyAmountFromString(amount, expense.frequency);

      // Aggregate by category
      byCategory[expense.category] = (byCategory[expense.category] || 0) + monthlyAmount;

      // Aggregate by priority
      byPriority[expense.priority] = (byPriority[expense.priority] || 0) + monthlyAmount;

      // Aggregate by frequency
      byFrequency[expense.frequency] = (byFrequency[expense.frequency] || 0) + monthlyAmount;

      return {
        amount,
        frequency: this.mapFrequencyToNumber(expense.frequency)
      };
    });

    const monthlyTotal = calculateTotalMonthlyExpenses(expenseData);

    return {
      totalExpenses: userExpenses.length,
      monthlyTotal: Math.round(monthlyTotal * 100) / 100,
      yearlyTotal: Math.round(monthlyTotal * 12 * 100) / 100,
      byCategory: this.roundTotals(byCategory),
      byPriority: this.roundTotals(byPriority),
      byFrequency: this.roundTotals(byFrequency),
    };
  }

  /**
   * Get monthly total using optimized SQL query
   */
  async getMonthlyTotal(userId: string): Promise<number> {
    const result = await db
      .select({
        total: sql<number>`SUM(
          CASE
            WHEN ${expenses.frequency} = 'Monthly' THEN CAST(${expenses.amount} AS DECIMAL)
            WHEN ${expenses.frequency} = 'Weekly' THEN CAST(${expenses.amount} AS DECIMAL) * 4.33
            WHEN ${expenses.frequency} = 'Quarterly' THEN CAST(${expenses.amount} AS DECIMAL) / 3
            WHEN ${expenses.frequency} = 'Yearly' THEN CAST(${expenses.amount} AS DECIMAL) / 12
            ELSE CAST(${expenses.amount} AS DECIMAL)
          END
        )`
      })
      .from(expenses)
      .where(eq(expenses.userId, userId));

    return result[0]?.total || 0;
  }

  /**
   * Get expenses by category
   */
  async getExpensesByCategory(
    category: ExpenseCategory,
    userId: string
  ): Promise<Expense[]> {
    return await db
      .select()
      .from(expenses)
      .where(and(eq(expenses.userId, userId), eq(expenses.category, category)))
      .orderBy(expenses.createdAt);
  }

  /**
   * Get upcoming expenses (with due dates in the future)
   */
  async getUpcomingExpenses(userId: string, limit: number = 10): Promise<Expense[]> {
    const now = new Date();

    const allExpenses = await this.getAllExpenses(userId);

    // Filter and sort expenses with due dates in the future
    return allExpenses
      .filter(expense => expense.nextDueDate && expense.nextDueDate > now)
      .sort((a, b) => {
        if (!a.nextDueDate || !b.nextDueDate) return 0;
        return a.nextDueDate.getTime() - b.nextDueDate.getTime();
      })
      .slice(0, limit);
  }

  /**
   * Check if expense exists
   */
  async expenseExists(id: string, userId: string): Promise<boolean> {
    try {
      await this.getExpenseById(id, userId);
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Get total expense count for user
   */
  async getExpenseCount(userId: string): Promise<number> {
    const result = await db
      .select({ count: sql<number>`count(*)` })
      .from(expenses)
      .where(eq(expenses.userId, userId));

    return result[0]?.count || 0;
  }

  // --- Private Helper Methods ---

  /**
   * Map string frequency to numeric value for domain calculations
   */
  private mapFrequencyToNumber(frequency: string): number {
    const mapping: Record<string, number> = {
      'Weekly': 2,
      'Monthly': 4,
      'Quarterly': 5,
      'Yearly': 6,
    };
    return mapping[frequency] || 4; // Default to monthly
  }

  /**
   * Round all values in an object to 2 decimal places
   */
  private roundTotals(totals: Record<string, number>): Record<string, number> {
    return Object.fromEntries(
      Object.entries(totals).map(([key, value]) => [
        key,
        Math.round(value * 100) / 100
      ])
    );
  }
}

/**
 * Export a singleton instance
 */
export const expenseService = new ExpenseService();
