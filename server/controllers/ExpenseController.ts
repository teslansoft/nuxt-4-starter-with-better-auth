/**
 * Expense Controller
 * HTTP request/response handling for expense operations
 */

import { BaseController } from './base/BaseController';
import { ExpenseService } from '../services/ExpenseService';
import { ExpenseTransformer } from '../utils/ExpenseTransformer';
import { expenseValidationSchemas } from '../dto/expense.dto';
import { ExpenseCategory } from '../../types/expense';
import type {
  ExpenseDto,
  CreateExpenseDto,
  UpdateExpenseDto,
  ExpenseResponseDto
} from '../dto/expense.dto';

/**
 * Expense controller implementation
 */
export class ExpenseController extends BaseController<
  ExpenseDto,
  any, // CreateInput (not used directly)
  any, // UpdateInput (not used directly)
  CreateExpenseDto,
  UpdateExpenseDto,
  ExpenseResponseDto
> {
  protected service = new ExpenseService();
  protected createDtoValidator = expenseValidationSchemas.createExpense;
  protected updateDtoValidator = expenseValidationSchemas.updateExpense;

  /**
   * Get resource name for logging
   */
  protected override getResourceName(): string {
    return 'Expense';
  }

  /**
   * Get all expenses for user
   */
  async getAllExpenses(event: any) {
    const userId = this.getUserId(event);
    const serviceResponse = await this.service.getAllExpenses(userId);

    return {
      success: true,
      data: serviceResponse,
      message: 'Expenses retrieved successfully'
    };
  }

  /**
   * Get expense by ID
   */
  async getExpenseById(event: any) {
    const userId = this.getUserId(event);
    const id = this.getResourceId(event);

    const serviceResponse = await this.service.getExpenseById(id, userId);

    return {
      success: true,
      data: serviceResponse,
      message: 'Expense retrieved successfully'
    };
  }

  /**
   * Create new expense
   */
  async createExpense(event: any) {
    const userId = this.getUserId(event);
    const dto = await this.validateCreateBody(event);

    const serviceResponse = await this.service.createExpense(dto, userId);

    return {
      success: true,
      data: serviceResponse,
      message: 'Expense created successfully'
    };
  }

  /**
   * Update expense
   */
  async updateExpense(event: any) {
    const userId = this.getUserId(event);
    const id = this.getResourceId(event);
    const dto = await this.validateUpdateBody(event);

    const serviceResponse = await this.service.updateExpense(id, dto, userId);

    return {
      success: true,
      data: serviceResponse,
      message: 'Expense updated successfully'
    };
  }

  /**
   * Delete expense
   */
  async deleteExpense(event: any) {
    const userId = this.getUserId(event);
    const id = this.getResourceId(event);

    await this.service.deleteExpense(id, userId);

    return {
      success: true,
      message: 'Expense deleted successfully'
    };
  }

  /**
   * Get expense summary
   */
  async getExpenseSummary(event: any) {
    const userId = this.getUserId(event);

    const summary = await this.service.calculateExpenseSummary(userId);

    return {
      success: true,
      data: summary,
      message: 'Expense summary calculated successfully'
    };
  }

  /**
   * Get expenses by category
   */
  async getExpensesByCategory(event: any) {
    const userId = this.getUserId(event);
    const query = getQuery(event);

    const category = query.category as string;

    if (!category) {
      throw new Error('Category parameter is required');
    }

    // Validate category using centralized validation
    ExpenseTransformer.validateExpenseData({ category } as any);

    // Get all expenses and filter using transformer
    const allExpenses = await this.service.getAllExpenses(userId);
    const filteredExpenses = ExpenseTransformer.filterByCategory(allExpenses, category as ExpenseCategory);

    return {
      success: true,
      data: filteredExpenses,
      message: `Expenses for category ${category} retrieved successfully`
    };
  }

  /**
   * Get upcoming expenses
   */
  async getUpcomingExpenses(event: any) {
    const userId = this.getUserId(event);
    const query = getQuery(event);

    const limit = query.limit ? parseInt(query.limit as string) : 10;

    // Get all expenses and filter using transformer
    const allExpenses = await this.service.getAllExpenses(userId);
    const upcomingExpenses = ExpenseTransformer.getUpcomingExpenses(allExpenses, limit);

    return {
      success: true,
      data: upcomingExpenses,
      message: 'Upcoming expenses retrieved successfully'
    };
  }

  /**
   * Get monthly total
   */
  async getMonthlyTotal(event: any) {
    const userId = this.getUserId(event);

    const monthlyTotal = await this.service.getMonthlyTotal(userId);

    return {
      success: true,
      data: { monthlyTotal },
      message: 'Monthly total calculated successfully'
    };
  }
}
