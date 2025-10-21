import { handleApiError, createSuccessResponse, NotFoundError, ConflictError } from '../../utils/validation';
import { db } from '../../db';
import { expenses, planExpenses } from '../../db/schema';
import { eq, and } from 'drizzle-orm';

export default defineEventHandler(async (event) => {
  try {
    // User is guaranteed to be authenticated by security middleware
    const userId = event.context.user.id;

    // Validate expense ID parameter
    const params = getRouterParams(event);
    const id = params.id as string;

    // Check if expense exists and belongs to user
    const existingExpense = await db
      .select()
      .from(expenses)
      .where(and(
        eq(expenses.id, id),
        eq(expenses.userId, userId)
      ))
      .limit(1);

    if (!existingExpense.length) {
      throw new NotFoundError('Expense');
    }

    // Check if expense is linked to any investment plans
    const linkedPlans = await db
      .select()
      .from(planExpenses)
      .where(eq(planExpenses.expenseId, id))
      .limit(1);

    if (linkedPlans.length > 0) {
      throw new ConflictError('Cannot delete expense that is linked to investment plans. Please remove it from plans first.');
    }

    // Delete expense
    await db
      .delete(expenses)
      .where(and(
        eq(expenses.id, id),
        eq(expenses.userId, userId)
      ));

    return createSuccessResponse({ message: 'Expense deleted successfully' });
  } catch (error) {
    return handleApiError(error);
  }
});
