import { z } from 'zod';
import { ExpenseCategory, ExpenseFrequency, ExpensePriority } from '../../types/expense';

// Expense Category Enum Schema
export const expenseCategorySchema = z.nativeEnum(ExpenseCategory);

// Expense Frequency Enum Schema
export const expenseFrequencySchema = z.nativeEnum(ExpenseFrequency);

// Expense Priority Enum Schema
export const expensePrioritySchema = z.nativeEnum(ExpensePriority);

// Create Expense Schema
export const createExpenseSchema = z.object({
  name: z.string()
    .min(1, 'Expense name is required')
    .max(100, 'Expense name must be less than 100 characters'),

  amount: z.number()
    .positive('Amount must be positive')
    .max(1000000, 'Amount seems unreasonably high'),

  category: expenseCategorySchema,

  frequency: expenseFrequencySchema,

  priority: expensePrioritySchema,

  provider: z.string()
    .max(100, 'Provider name must be less than 100 characters')
    .optional(),

  nextDueDate: z.string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Invalid date format. Expected format: YYYY-MM-DD')
    .optional(),
});

// Update Expense Schema
export const updateExpenseSchema = z.object({
  name: z.string()
    .min(1, 'Expense name is required')
    .max(100, 'Expense name must be less than 100 characters')
    .optional(),

  amount: z.number()
    .positive('Amount must be positive')
    .max(1000000, 'Amount seems unreasonably high')
    .optional(),

  category: expenseCategorySchema.optional(),

  frequency: expenseFrequencySchema.optional(),

  priority: expensePrioritySchema.optional(),

  provider: z.string()
    .max(100, 'Provider name must be less than 100 characters')
    .optional(),

  nextDueDate: z.string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Invalid date format. Expected format: YYYY-MM-DD')
    .optional(),
});

// Expense ID Schema (for route parameters)
export const expenseIdSchema = z.string().uuid('Invalid expense ID format');

// Export types
export type CreateExpenseInput = z.infer<typeof createExpenseSchema>;
export type UpdateExpenseInput = z.infer<typeof updateExpenseSchema>;
