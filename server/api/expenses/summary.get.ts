import { ExpenseController } from '../../controllers/ExpenseController';

const expenseController = new ExpenseController();

export default defineEventHandler(async (event) => {
  return await expenseController.getExpenseSummary(event);
});
