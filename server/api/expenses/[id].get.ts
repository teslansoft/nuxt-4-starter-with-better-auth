import { handleApiError } from '../../utils/validation';
import { validateParams } from '../../utils/validation';
import { expenseIdSchema } from '../../schemas/expenses';
import { db } from '../../db';
import { expenses } from '../../db/schema';
import { dbOperations, crudResponses } from '../../utils/crud-helpers';

export default defineEventHandler(async (event) => {
  try {
    // User is guaranteed to be authenticated by security middleware
    const userId = event.context.user.id;

    // Validate expense ID parameter
    const params = validateParams(event, expenseIdSchema);
    const id = params as string;

    // Get expense by ID using helper
    const expense = await dbOperations.findById(expenses, id, userId, 'Expense');

    return crudResponses.created(expense);
  } catch (error) {
    return handleApiError(error);
  }
});
