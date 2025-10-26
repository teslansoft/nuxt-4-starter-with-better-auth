/**
 * GET /api/expenses/summary
 * Get expense summary with totals by category, priority, and frequency
 */

import { expenseService } from '~/server/services/expenses.service';
import { getUserId } from '~/server/utils/crud-helpers';
import { createSuccessResponse, handleApiError } from '~/server/utils/validation';

export default defineEventHandler(async (event) => {
  try {
    const userId = getUserId(event);
    const summary = await expenseService.getExpenseSummary(userId);

    return createSuccessResponse(summary, 'Expense summary calculated successfully');
  } catch (error) {
    return handleApiError(error);
  }
});
