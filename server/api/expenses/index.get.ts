/**
 * GET /api/expenses
 * Get all expenses for authenticated user
 */

import { expenseService } from '~/server/services/expenses.service';
import { getUserId } from '~/server/utils/crud-helpers';
import { createSuccessResponse, handleApiError } from '~/server/utils/validation';

export default defineEventHandler(async (event) => {
  try {
    const userId = getUserId(event);
    const expenses = await expenseService.getAllExpenses(userId);

    return createSuccessResponse(expenses, 'Expenses retrieved successfully');
  } catch (error) {
    return handleApiError(error);
  }
});
