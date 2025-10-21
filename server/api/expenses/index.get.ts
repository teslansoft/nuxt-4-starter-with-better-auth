import { handleApiError } from '../../utils/validation';
import { dbOperations, crudResponses } from '../../utils/crud-helpers';
import { expenses } from '../../db/schema';

export default defineEventHandler(async (event) => {
  try {
    // User is guaranteed to be authenticated by security middleware
    const userId = event.context.user.id;

    // Get all user expenses using helper
    const userExpenses = await dbOperations.findAll(expenses, userId, expenses.createdAt);

    return crudResponses.created({
      expenses: userExpenses,
      total: userExpenses.length,
    });
  } catch (error) {
    return handleApiError(error);
  }
});
