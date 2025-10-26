/**
 * POST /api/expenses
 * Create a new expense
 */

import { expenseService } from '~/server/services/expenses.service';
import { createExpenseSchema } from '~/server/schemas/expenses';
import { getUserId } from '~/server/utils/crud-helpers';
import { createSuccessResponse, handleApiError } from '~/server/utils/validation';

export default defineEventHandler(async (event) => {
  try {
    const userId = getUserId(event);
    const body = await readBody(event);

    // Validate input with Zod
    const validatedData = createExpenseSchema.parse(body);

    // Create expense via service
    const newExpense = await expenseService.createExpense(validatedData, userId);

    return createSuccessResponse(newExpense, 'Expense created successfully');
  } catch (error) {
    return handleApiError(error);
  }
});
