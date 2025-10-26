/**
 * DELETE /api/expenses/:id
 * Delete an expense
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

    await expenseService.deleteExpense(id, userId);

    return createSuccessResponse(undefined, 'Expense deleted successfully');
  } catch (error) {
    return handleApiError(error);
  }
});
