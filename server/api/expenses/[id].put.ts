import { handleApiError, createSuccessResponse, NotFoundError } from '../../utils/validation';
import { validateBody } from '../../utils/validation';
import { updateExpenseSchema } from '../../schemas/expenses';
import { db } from '../../db';
import { expenses } from '../../db/schema';
import { eq, and } from 'drizzle-orm';

export default defineEventHandler(async (event) => {
  try {
    // User is guaranteed to be authenticated by security middleware
    const userId = event.context.user.id;

    // Validate expense ID parameter
    const params = getRouterParams(event);
    const id = params.id as string;

    // Validate request body
    const data = await validateBody(event, updateExpenseSchema);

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

    // Prepare update data
    const updateData: any = {};

    // Only update provided fields
    if (data.name !== undefined) updateData.name = data.name;
    if (data.amount !== undefined) updateData.amount = data.amount.toString();
    if (data.category !== undefined) updateData.category = data.category;
    if (data.frequency !== undefined) updateData.frequency = data.frequency;
    if (data.priority !== undefined) updateData.priority = data.priority;
    if (data.provider !== undefined) updateData.provider = data.provider;
    if (data.nextDueDate !== undefined) updateData.nextDueDate = data.nextDueDate ? new Date(data.nextDueDate) : null;

    // Update expense
    await db
      .update(expenses)
      .set(updateData)
      .where(and(
        eq(expenses.id, id),
        eq(expenses.userId, userId)
      ));

    // Get updated expense
    const updatedExpense = await db
      .select()
      .from(expenses)
      .where(eq(expenses.id, id))
      .limit(1);

    return createSuccessResponse(updatedExpense[0]);
  } catch (error) {
    return handleApiError(error);
  }
});
