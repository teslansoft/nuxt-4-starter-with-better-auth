/**
 * GET /api/expenses/:id
 * Get a specific expense by ID
 */

import { expenseService } from '~/server/services/expenses.service';
import { getUserId } from '~/server/utils/crud-helpers';
import { createSuccessResponse, handleApiError } from '~/server/utils/validation';

export default defineEventHandler(async (event) => {
  try {
    const userId = getUserId(event);
    const id = getRouterParam(event, 'id');

    if (!id) {
      throw new Error('Expense ID is required');
    }

    const expense = await expenseService.getExpenseById(id, userId);

    return createSuccessResponse(expense, 'Expense retrieved successfully');
  } catch (error) {
    return handleApiError(error);
  }
});
