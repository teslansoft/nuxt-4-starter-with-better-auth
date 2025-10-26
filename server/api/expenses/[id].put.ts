/**
 * PUT /api/expenses/:id
 * Update an existing expense
 */

import { expenseService } from '~/server/services/expenses.service';
import { updateExpenseSchema } from '~/server/schemas/expenses';
import { getUserId } from '~/server/utils/crud-helpers';
import { createSuccessResponse, handleApiError } from '~/server/utils/validation';

export default defineEventHandler(async (event) => {
  try {
    const userId = getUserId(event);
    const id = getRouterParam(event, 'id');
    const body = await readBody(event);

    if (!id) {
      throw new Error('Expense ID is required');
    }

    // Validate input with Zod
    const validatedData = updateExpenseSchema.parse(body);

    // Update expense via service
    const updatedExpense = await expenseService.updateExpense(id, validatedData, userId);

    return createSuccessResponse(updatedExpense, 'Expense updated successfully');
  } catch (error) {
    return handleApiError(error);
  }
});
