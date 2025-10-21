import { handleApiError } from '../../utils/validation';
import { validateBody } from '../../utils/validation';
import { createExpenseSchema } from '../../schemas/expenses';
import { db } from '../../db';
import { expenses } from '../../db/schema';
import { dbOperations, crudResponses } from '../../utils/crud-helpers';
import { randomUUID } from 'crypto';

export default defineEventHandler(async (event) => {
  try {
    // User is guaranteed to be authenticated by security middleware
    const userId = event.context.user.id;

    // Validate request body
    const data = await validateBody(event, createExpenseSchema);

    // Create new expense
    const newExpense = {
      id: randomUUID(),
      userId: userId,
      name: data.name,
      amount: data.amount.toString(),
      category: data.category,
      frequency: data.frequency,
      priority: data.priority,
      provider: data.provider || null,
      nextDueDate: data.nextDueDate ? new Date(data.nextDueDate) : null,
    };

    // Use helper for creation
    const createdExpense = await dbOperations.create(expenses, newExpense, userId, 'Expense');

    return crudResponses.created(createdExpense);
  } catch (error) {
    return handleApiError(error);
  }
});
