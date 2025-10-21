import { handleApiError, createSuccessResponse } from '../../utils/validation';
import { db } from '../../db';
import { expenses } from '../../db/schema';
import { eq } from 'drizzle-orm';
import { calculateTotalMonthlyExpenses } from '../../../utils/domain/expenses';
import { ExpenseCategory, ExpenseFrequency, ExpensePriority } from '../../../types/expense';

export default defineEventHandler(async (event) => {
  try {
    // User is guaranteed to be authenticated by security middleware
    const userId = event.context.user.id;

    // Get all user expenses
    const userExpenses = await db
      .select()
      .from(expenses)
      .where(eq(expenses.userId, userId));

    // Use domain function for monthly calculation
    const expenseData = userExpenses.map(expense => ({
      amount: parseFloat(expense.amount.toString()),
      frequency: parseFloat(expense.frequency) as number
    }));

    const monthlyTotal = calculateTotalMonthlyExpenses(expenseData);
    const yearlyTotal = monthlyTotal * 12;

    // Calculate category totals
    const byCategory: Record<ExpenseCategory, number> = {} as any;
    Object.values(ExpenseCategory).forEach(category => {
      byCategory[category] = 0;
    });

    // Calculate priority totals
    const byPriority: Record<ExpensePriority, number> = {} as any;
    Object.values(ExpensePriority).forEach(priority => {
      byPriority[priority] = 0;
    });

    // Calculate frequency totals
    const byFrequency: Record<ExpenseFrequency, number> = {} as any;
    Object.values(ExpenseFrequency).forEach(frequency => {
      byFrequency[frequency] = 0;
    });

    // Group expenses by categories
    userExpenses.forEach(expense => {
      const amount = parseFloat(expense.amount.toString());
      let monthlyAmount = amount;

      switch (expense.frequency) {
        case ExpenseFrequency.WEEKLY:
          monthlyAmount = amount * 4.33;
          break;
        case ExpenseFrequency.QUARTERLY:
          monthlyAmount = amount / 3;
          break;
        case ExpenseFrequency.YEARLY:
          monthlyAmount = amount / 12;
          break;
        case ExpenseFrequency.MONTHLY:
        default:
          monthlyAmount = amount;
          break;
      }

      byCategory[expense.category as ExpenseCategory] += monthlyAmount;
      byPriority[expense.priority as ExpensePriority] += monthlyAmount;
      byFrequency[expense.frequency as ExpenseFrequency] += monthlyAmount;
    });

    // Round all totals to 2 decimal places
    const roundToTwoDecimals = (num: number) => Math.round(num * 100) / 100;

    const summary = {
      totalExpenses: userExpenses.length,
      monthlyTotal: roundToTwoDecimals(monthlyTotal),
      yearlyTotal: roundToTwoDecimals(yearlyTotal),
      byCategory: Object.fromEntries(
        Object.entries(byCategory).map(([key, value]) => [key, roundToTwoDecimals(value as number)])
      ) as Record<ExpenseCategory, number>,
      byPriority: Object.fromEntries(
        Object.entries(byPriority).map(([key, value]) => [key, roundToTwoDecimals(value as number)])
      ) as Record<ExpensePriority, number>,
      byFrequency: Object.fromEntries(
        Object.entries(byFrequency).map(([key, value]) => [key, roundToTwoDecimals(value as number)])
      ) as Record<ExpenseFrequency, number>,
    };

    return createSuccessResponse({ summary });
  } catch (error) {
    return handleApiError(error);
  }
});
