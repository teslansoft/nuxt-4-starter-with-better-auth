/**
 * Expense DTOs
 * Data Transfer Objects for Expense API contracts
 */

import { z } from 'zod';
import { baseValidationSchemas, extendBaseSchema } from './base/BaseDto';
import { ExpenseTransformer } from '../utils/ExpenseTransformer';
import { ExpenseCategory, ExpenseFrequency, ExpensePriority } from '../../types/expense';

/**
 * Expense-specific DTOs extending base DTOs
 */
export interface ExpenseDto {
  id: string;
  userId: string;
  name: string;
  amount: number;
  category: ExpenseCategory;
  frequency: ExpenseFrequency;
  priority: ExpensePriority;
  provider?: string;
  nextDueDate?: Date;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Create expense input DTO
 */
export interface CreateExpenseDto {
  name: string;
  amount: number;
  category: ExpenseCategory;
  frequency: ExpenseFrequency;
  priority: ExpensePriority;
  provider?: string;
  nextDueDate?: string;
}

/**
 * Update expense input DTO
 */
export interface UpdateExpenseDto {
  name?: string;
  amount?: number;
  category?: ExpenseCategory;
  frequency?: ExpenseFrequency;
  priority?: ExpensePriority;
  provider?: string;
  nextDueDate?: string;
}

/**
 * Expense response DTO
 */
export interface ExpenseResponseDto {
  id: string;
  userId: string;
  name: string;
  amount: number;
  category: ExpenseCategory;
  frequency: ExpenseFrequency;
  priority: ExpensePriority;
  provider?: string;
  nextDueDate?: Date;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Expense summary response DTO
 */
export interface ExpenseSummaryDto {
  totalExpenses: number;
  monthlyTotal: number;
  yearlyTotal: number;
  byCategory: Record<ExpenseCategory, number>;
  byPriority: Record<ExpensePriority, number>;
  byFrequency: Record<ExpenseFrequency, number>;
}

/**
 * Expense validation schemas
 */
export const expenseValidationSchemas = {
  /**
   * Expense category validation
   */
  category: z.nativeEnum(ExpenseCategory),

  /**
   * Expense frequency validation
   */
  frequency: z.nativeEnum(ExpenseFrequency),

  /**
   * Expense priority validation
   */
  priority: z.nativeEnum(ExpensePriority),

  /**
   * Provider name validation
   */
  provider: z.string().min(1, 'Provider name is required').max(100, 'Provider name too long').optional(),

  /**
   * Next due date validation
   */
  nextDueDate: z.string().datetime('Invalid date format').optional(),

  /**
   * Create expense schema
   */
  createExpense: z.object({
    name: baseValidationSchemas.nonEmptyString.min(1, 'Expense name is required').max(100, 'Expense name too long'),
    amount: baseValidationSchemas.positiveNumber.max(999999.99, 'Amount too large'),
    category: z.nativeEnum(ExpenseCategory),
    frequency: z.nativeEnum(ExpenseFrequency),
    priority: z.nativeEnum(ExpensePriority),
    provider: z.string().min(1).max(100).optional(),
    nextDueDate: z.string().datetime().optional()
  }),

  /**
   * Update expense schema
   */
  updateExpense: z.object({
    name: baseValidationSchemas.optionalString,
    amount: baseValidationSchemas.optionalPositiveNumber,
    category: z.nativeEnum(ExpenseCategory).optional(),
    frequency: z.nativeEnum(ExpenseFrequency).optional(),
    priority: z.nativeEnum(ExpensePriority).optional(),
    provider: z.string().min(1).max(100).optional(),
    nextDueDate: z.string().datetime().optional()
  }).refine(
    data => Object.keys(data).length > 0,
    { message: 'At least one field must be provided for update' }
  ),

  /**
   * Expense ID parameter schema
   */
  expenseId: z.object({
    id: baseValidationSchemas.uuid
  }),

  /**
   * Expense query parameters
   */
  expenseQuery: z.object({
    category: z.nativeEnum(ExpenseCategory).optional(),
    priority: z.nativeEnum(ExpensePriority).optional(),
    frequency: z.nativeEnum(ExpenseFrequency).optional(),
    page: z.string().regex(/^\d+$/).transform(Number).optional(),
    limit: z.string().regex(/^\d+$/).transform(Number).optional(),
    orderBy: z.string().optional(),
    sort: z.enum(['asc', 'desc']).optional()
  })
};

/**
 * Helper functions for expense DTOs
 * @deprecated Use ExpenseTransformer instead for all transformations
 */
export const expenseDtoHelpers = {
  /**
   * Transform database expense to response DTO
   * @deprecated Use ExpenseTransformer.toResponseDto instead
   */
  toResponseDto: (expense: any): ExpenseResponseDto => ExpenseTransformer.toResponseDto({
    id: expense.id,
    userId: expense.userId,
    name: expense.name,
    amount: parseFloat(expense.amount.toString()),
    category: expense.category,
    frequency: expense.frequency,
    priority: expense.priority,
    provider: expense.provider,
    nextDueDate: expense.nextDueDate,
    createdAt: expense.createdAt,
    updatedAt: expense.updatedAt
  }),

  /**
   * Transform expense list to response DTOs
   * @deprecated Use ExpenseTransformer.toResponseDtoList instead
   */
  toResponseDtoList: (expenses: any[]): ExpenseResponseDto[] =>
    ExpenseTransformer.toResponseDtoList(
      expenses.map(expense => ({
        id: expense.id,
        userId: expense.userId,
        name: expense.name,
        amount: parseFloat(expense.amount.toString()),
        category: expense.category,
        frequency: expense.frequency,
        priority: expense.priority,
        provider: expense.provider,
        nextDueDate: expense.nextDueDate,
        createdAt: expense.createdAt,
        updatedAt: expense.updatedAt
      }))
    ),

  /**
   * Transform create DTO to database format
   * @deprecated Use ExpenseTransformer.toDatabaseEntity instead
   */
  fromCreateDto: (dto: CreateExpenseDto, userId: string) =>
    ExpenseTransformer.toDatabaseEntity(dto, userId),

  /**
   * Transform update DTO to database format
   * @deprecated Use ExpenseTransformer.toUpdateEntity instead
   */
  fromUpdateDto: (dto: UpdateExpenseDto) =>
    ExpenseTransformer.toUpdateEntity(dto)
};
