/**
 * Expense Transformer
 * Centralized transformation utility for Expense entities
 * Eliminates duplication and provides single source of truth
 */

import { ExpenseCategory, ExpenseFrequency, ExpensePriority } from '../../types/expense';
import { calculateTotalMonthlyExpenses } from '../../utils/domain/expenses';
import type {
  ExpenseDto,
  CreateExpenseDto,
  UpdateExpenseDto,
  ExpenseResponseDto,
  ExpenseSummaryDto
} from '../dto/expense.dto';

/**
 * Centralized expense transformation utility
 * Single source of truth for all expense data transformations
 */
export class ExpenseTransformer {
  /**
   * Transform database entity to DTO
   */
  static fromDatabaseEntity(dbEntity: any): ExpenseDto {
    return {
      id: dbEntity.id,
      userId: dbEntity.userId,
      name: dbEntity.name,
      amount: parseFloat(dbEntity.amount.toString()),
      category: dbEntity.category,
      frequency: dbEntity.frequency,
      priority: dbEntity.priority,
      provider: dbEntity.provider,
      nextDueDate: dbEntity.nextDueDate,
      createdAt: dbEntity.createdAt,
      updatedAt: dbEntity.updatedAt
    };
  }

  /**
   * Transform DTO to database entity for creation
   */
  static toDatabaseEntity(dto: CreateExpenseDto, userId: string): any {
    return {
      id: '', // Will be set by repository
      userId,
      name: dto.name,
      amount: dto.amount.toString(),
      category: dto.category,
      frequency: dto.frequency,
      priority: dto.priority,
      provider: dto.provider || null,
      nextDueDate: dto.nextDueDate ? new Date(dto.nextDueDate) : null,
      createdAt: new Date(),
      updatedAt: new Date()
    };
  }

  /**
   * Transform DTO to database entity for updates
   */
  static toUpdateEntity(dto: UpdateExpenseDto): any {
    const updateData: any = {};

    if (dto.name !== undefined) updateData.name = dto.name;
    if (dto.amount !== undefined) updateData.amount = dto.amount.toString();
    if (dto.category !== undefined) updateData.category = dto.category;
    if (dto.frequency !== undefined) updateData.frequency = dto.frequency;
    if (dto.priority !== undefined) updateData.priority = dto.priority;
    if (dto.provider !== undefined) updateData.provider = dto.provider;
    if (dto.nextDueDate !== undefined) updateData.nextDueDate = dto.nextDueDate ? new Date(dto.nextDueDate) : null;

    return updateData;
  }

  /**
   * Transform entity to response DTO
   */
  static toResponseDto(entity: ExpenseDto): ExpenseResponseDto {
    return {
      id: entity.id,
      userId: entity.userId,
      name: entity.name,
      amount: entity.amount,
      category: entity.category,
      frequency: entity.frequency,
      priority: entity.priority,
      provider: entity.provider || undefined,
      nextDueDate: entity.nextDueDate || undefined,
      createdAt: entity.createdAt,
      updatedAt: entity.updatedAt
    };
  }

  /**
   * Transform entity list to response DTOs
   */
  static toResponseDtoList(entities: ExpenseDto[]): ExpenseResponseDto[] {
    return entities.map(entity => this.toResponseDto(entity));
  }

  /**
   * Transform database entities to DTOs
   */
  static fromDatabaseEntityList(dbEntities: any[]): ExpenseDto[] {
    return dbEntities.map(entity => this.fromDatabaseEntity(entity));
  }

  /**
   * Calculate expense summary using domain logic
   */
  static calculateExpenseSummary(expenses: ExpenseDto[]): ExpenseSummaryDto {
    // Use domain logic for calculations
    const expenseData = expenses.map(expense => ({
      amount: expense.amount,
      frequency: expense.frequency as any
    }));

    const monthlyTotal = calculateTotalMonthlyExpenses(expenseData);
    const yearlyTotal = monthlyTotal * 12;

    // Calculate category totals
    const byCategory: Record<ExpenseCategory, number> = {} as any;
    Object.values(ExpenseCategory).forEach(category => {
      byCategory[category] = 0;
    });

    // Calculate priority totals
    const byPriority: Record<ExpensePriority, number> = {} as any;
    Object.values(ExpensePriority).forEach(priority => {
      byPriority[priority] = 0;
    });

    // Calculate frequency totals
    const byFrequency: Record<ExpenseFrequency, number> = {} as any;
    Object.values(ExpenseFrequency).forEach(frequency => {
      byFrequency[frequency] = 0;
    });

    // Group expenses by categories, priorities, and frequencies
    expenses.forEach(expense => {
      const amount = expense.amount;

      // Convert to monthly amount for consistent comparison
      let monthlyAmount = amount;
      switch (expense.frequency) {
        case ExpenseFrequency.WEEKLY:
          monthlyAmount = amount * 4.33;
          break;
        case ExpenseFrequency.QUARTERLY:
          monthlyAmount = amount / 3;
          break;
        case ExpenseFrequency.YEARLY:
          monthlyAmount = amount / 12;
          break;
        case ExpenseFrequency.MONTHLY:
        default:
          monthlyAmount = amount;
          break;
      }

      byCategory[expense.category] += monthlyAmount;
      byPriority[expense.priority] += monthlyAmount;
      byFrequency[expense.frequency] += monthlyAmount;
    });

    // Round all totals to 2 decimal places
    const roundToTwoDecimals = (num: number) => Math.round(num * 100) / 100;

    return {
      totalExpenses: expenses.length,
      monthlyTotal: roundToTwoDecimals(monthlyTotal),
      yearlyTotal: roundToTwoDecimals(yearlyTotal),
      byCategory: Object.fromEntries(
        Object.entries(byCategory).map(([key, value]) => [key, roundToTwoDecimals(value as number)])
      ) as Record<ExpenseCategory, number>,
      byPriority: Object.fromEntries(
        Object.entries(byPriority).map(([key, value]) => [key, roundToTwoDecimals(value as number)])
      ) as Record<ExpensePriority, number>,
      byFrequency: Object.fromEntries(
        Object.entries(byFrequency).map(([key, value]) => [key, roundToTwoDecimals(value as number)])
      ) as Record<ExpenseFrequency, number>,
    };
  }

  /**
   * Validate expense data
   */
  static validateExpenseData(dto: CreateExpenseDto | UpdateExpenseDto): void {
    // Validate amount is reasonable
    if ('amount' in dto && dto.amount !== undefined) {
      if (dto.amount <= 0) {
        throw new Error('Expense amount must be greater than 0');
      }

      if (dto.amount > 1000000) {
        throw new Error('Expense amount seems unreasonably high');
      }
    }

    // Validate provider name if provided
    if ('provider' in dto && dto.provider !== undefined && dto.provider) {
      if (dto.provider.trim().length === 0) {
        throw new Error('Provider name cannot be empty');
      }

      if (dto.provider.length > 100) {
        throw new Error('Provider name is too long');
      }
    }

    // Validate next due date is in the future if provided
    if ('nextDueDate' in dto && dto.nextDueDate !== undefined && dto.nextDueDate) {
      const dueDate = new Date(dto.nextDueDate);
      const now = new Date();

      if (dueDate <= now) {
        throw new Error('Next due date must be in the future');
      }
    }
  }

  /**
   * Get upcoming expenses (expenses with due dates in the future)
   */
  static getUpcomingExpenses(expenses: ExpenseDto[], limit: number = 10): ExpenseDto[] {
    const now = new Date();

    // Filter expenses that have due dates in the future
    const upcomingExpenses = expenses.filter(expense =>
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
   * Filter expenses by category
   */
  static filterByCategory(expenses: ExpenseDto[], category: ExpenseCategory): ExpenseDto[] {
    return expenses.filter(expense => expense.category === category);
  }

  /**
   * Get total monthly amount from expenses
   */
  static getMonthlyTotal(expenses: ExpenseDto[]): number {
    const expenseData = expenses.map(expense => ({
      amount: expense.amount,
      frequency: expense.frequency as any
    }));

    return calculateTotalMonthlyExpenses(expenseData);
  }
}
