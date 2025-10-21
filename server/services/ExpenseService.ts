/**
 * Expense Service
 * Business logic layer for expense operations
 */

import { BaseService } from './base/BaseService';
import { ExpenseRepository } from '../repositories/ExpenseRepository';
import { expenseDtoHelpers, expenseValidationSchemas } from '../dto/expense.dto';
import { calculateTotalMonthlyExpenses } from '../../utils/domain/expenses';
import { ExpenseTransformer } from '../utils/ExpenseTransformer';
import { ExpenseCategory, ExpenseFrequency, ExpensePriority } from '../../types/expense';
import type {
  ExpenseDto,
  CreateExpenseDto,
  UpdateExpenseDto,
  ExpenseResponseDto,
  ExpenseSummaryDto
} from '../dto/expense.dto';

/**
 * Expense service implementation
 */
export class ExpenseService extends BaseService<
  ExpenseDto,
  CreateExpenseDto,
  UpdateExpenseDto,
  ExpenseResponseDto
> {
  protected repository = new ExpenseRepository();

  /**
   * Get resource name for logging
   */
  protected override getResourceName(): string {
    return 'Expense';
  }

  /**
   * Transform entity to response DTO
   */
  override transformToResponse(entity: ExpenseDto): ExpenseResponseDto {
    return expenseDtoHelpers.toResponseDto(entity);
  }

  /**
   * Validate business rules for expense creation and updates
   */
  override async validateBusinessRules(data: CreateExpenseDto | UpdateExpenseDto): Promise<void> {
    // Use centralized validation from ExpenseTransformer
    ExpenseTransformer.validateExpenseData(data);
  }

  /**
   * Create expense with business logic validation
   */
  async createExpense(data: CreateExpenseDto, userId: string): Promise<ExpenseResponseDto> {
    // Validate input data
    const validatedData = this.validateInput(data, expenseValidationSchemas.createExpense);

    // Create expense through base service
    const result = await this.create(validatedData, userId);

    if (!result.success || !result.data) {
      throw new Error(result.error || 'Failed to create expense');
    }

    return result.data;
  }

  /**
   * Update expense with business logic validation
   */
  async updateExpense(id: string, data: UpdateExpenseDto, userId: string): Promise<ExpenseResponseDto> {
    // Validate input data
    const validatedData = this.validateInput(data, expenseValidationSchemas.updateExpense);

    // Update expense through base service
    const result = await this.update(id, validatedData, userId);

    if (!result.success || !result.data) {
      throw new Error(result.error || 'Failed to update expense');
    }

    return result.data;
  }

  /**
   * Get expense by ID
   */
  async getExpenseById(id: string, userId: string): Promise<ExpenseResponseDto> {
    const result = await this.findById(id, userId);

    if (!result.success || !result.data) {
      throw new Error(result.error || 'Failed to find expense');
    }

    return result.data;
  }

  /**
   * Get all expenses for user
   */
  async getAllExpenses(userId: string): Promise<ExpenseResponseDto[]> {
    const result = await this.findAll(userId);

    if (!result.success || !result.data) {
      throw new Error(result.error || 'Failed to find expenses');
    }

    return result.data;
  }

  /**
   * Delete expense
   */
  async deleteExpense(id: string, userId: string): Promise<void> {
    const result = await this.delete(id, userId);

    if (!result.success) {
      throw new Error(result.error || 'Failed to delete expense');
    }
  }

  /**
   * Calculate expense summary with business logic
   */
  async calculateExpenseSummary(userId: string): Promise<ExpenseSummaryDto> {
    // Get all user expenses
    const expensesResult = await this.findAll(userId);

    if (!expensesResult.success || !expensesResult.data) {
      throw new Error('Failed to retrieve expenses for summary');
    }

    const expenses = expensesResult.data;

    // Use centralized transformer for calculations
    return ExpenseTransformer.calculateExpenseSummary(expenses);
  }

  /**
   * Get expenses by category
   */
  async getExpensesByCategory(category: ExpenseCategory, userId: string): Promise<ExpenseResponseDto[]> {
    // For now, get all expenses and filter by category
    // In a real implementation, you might want to add this method to the repository
    const allExpenses = await this.getAllExpenses(userId);
    return allExpenses.filter(expense => expense.category === category);
  }

  /**
   * Get upcoming expenses (expenses with due dates)
   */
  async getUpcomingExpenses(limit: number = 10, userId: string): Promise<ExpenseResponseDto[]> {
    const allExpenses = await this.getAllExpenses(userId);

    // Filter expenses that have due dates in the future
    const now = new Date();
    const upcomingExpenses = allExpenses.filter(expense =>
      expense.nextDueDate && new Date(expense.nextDueDate) > now
    );

    // Sort by due date
    upcomingExpenses.sort((a, b) => {
      if (!a.nextDueDate || !b.nextDueDate) return 0;
      return new Date(a.nextDueDate).getTime() - new Date(b.nextDueDate).getTime();
    });

    return upcomingExpenses.slice(0, limit);
  }

  /**
   * Check if user can delete expense (business rules)
   */
  async canDeleteExpense(id: string, userId: string): Promise<boolean> {
    try {
      await this.getExpenseById(id, userId);
      return true;
    } catch (error) {
      return false;
    }
  }

  /**
   * Get total monthly expense amount
   */
  async getMonthlyTotal(userId: string): Promise<number> {
    try {
      // Use repository method for optimized query
      return await this.repository.getMonthlyTotal(userId);
    } catch (error) {
      // Fallback to service calculation using domain logic
      const expenses = await this.getAllExpenses(userId);
      return ExpenseTransformer.getMonthlyTotal(expenses);
    }
  }
}
