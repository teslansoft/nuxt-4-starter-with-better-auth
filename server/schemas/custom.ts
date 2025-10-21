import { z } from 'zod';
import { 
  ExpenseCategory, 
  ExpenseFrequency, 
  ExpensePriority, 
  AccountType, 
  TransactionType 
} from '../../types';

// Stock symbol validation
export const stockSymbolSchema = z
  .string()
  .min(1, 'Stock symbol is required')
  .max(10, 'Stock symbol must be 10 characters or less')
  .regex(/^[A-Z0-9.-]+$/, 'Stock symbol must contain only uppercase letters, numbers, dots, and hyphens')
  .transform((val) => val.toUpperCase());

// Add stock by symbol schema
export const addStockBySymbolSchema = z.object({
  symbol: stockSymbolSchema,
});

// Update stock cache schema
export const updateStockCacheSchema = z.object({
  symbol: stockSymbolSchema.optional(),
  force: z.boolean().optional().default(false),
});

// Expense enums
export const expenseCategoryEnum = z.nativeEnum(ExpenseCategory);
export const expenseFrequencyEnum = z.nativeEnum(ExpenseFrequency);
export const expensePriorityEnum = z.nativeEnum(ExpensePriority);

// Account type enum
export const accountTypeEnum = z.nativeEnum(AccountType);

// Transaction type enum
export const transactionTypeEnum = z.nativeEnum(TransactionType);

// Custom validation schemas for forms
export const createExpenseSchema = z.object({
  name: z.string().min(1, 'Expense name is required').max(255, 'Name too long'),
  amount: z.number().positive('Amount must be positive'),
  category: expenseCategoryEnum,
  frequency: expenseFrequencyEnum,
  priority: expensePriorityEnum,
  provider: z.string().optional(),
  nextDueDate: z.date().optional(),
});

export const updateExpenseSchema = createExpenseSchema.partial();

export const createInvestmentAccountSchema = z.object({
  name: z.string().min(1, 'Account name is required').max(255, 'Name too long'),
  accountType: accountTypeEnum,
  institution: z.string().min(1, 'Institution is required').max(255, 'Institution name too long'),
  accountNumber: z.string().optional(),
  contributionRoom: z.number().positive('Contribution room must be positive').optional(),
  usedRoom: z.number().min(0, 'Used room cannot be negative').optional(),
});

export const updateInvestmentAccountSchema = createInvestmentAccountSchema.partial();

export const createInvestmentPlanSchema = z.object({
  name: z.string().min(1, 'Plan name is required').max(255, 'Name too long'),
  description: z.string().optional(),
  targetAnnualAmount: z.number().positive('Target amount must be positive').optional(),
  status: z.enum(['active', 'planning', 'completed']).optional().default('planning'),
});

export const updateInvestmentPlanSchema = createInvestmentPlanSchema.partial();

export const createTransactionSchema = z.object({
  accountId: z.string().uuid('Invalid account ID'),
  stockId: z.string().uuid('Invalid stock ID'),
  userHoldingId: z.string().uuid('Invalid holding ID').optional(),
  planId: z.string().uuid('Invalid plan ID').optional(),
  transactionType: transactionTypeEnum,
  shares: z.number().positive('Shares must be positive').optional(),
  pricePerShare: z.number().positive('Price must be positive').optional(),
  fees: z.number().min(0, 'Fees cannot be negative').optional().default(0),
  totalAmount: z.number().positive('Total amount must be positive'),
  transactionDate: z.date(),
  notes: z.string().optional(),
});

export const updateTransactionSchema = createTransactionSchema.partial();

// Stock search and validation schemas
export const searchStockSchema = z.object({
  symbol: stockSymbolSchema,
});

export const stockPriceHistorySchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be in YYYY-MM-DD format'),
  open: z.number().positive(),
  high: z.number().positive(),
  low: z.number().positive(),
  close: z.number().positive(),
});

export const stockDividendHistorySchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be in YYYY-MM-DD format'),
  amount: z.number().positive(),
});

// API response schemas
export const stockPreviewSchema = z.object({
  symbol: z.string(),
  name: z.string(),
  currentPrice: z.number(),
  currency: z.string(),
  dividendYield: z.number().optional(),
  dividendFrequency: z.number().optional(),
  exchange: z.string(),
});

export const stockWithHoldingsSchema = z.object({
  id: z.string().uuid(),
  symbol: z.string(),
  name: z.string(),
  currentPrice: z.number(),
  currency: z.string(),
  dividendYield: z.number().optional(),
  dividendFrequency: z.number().optional(),
  exchange: z.string(),
  userHoldings: z.object({
    shares: z.number(),
    averageCost: z.number(),
    status: z.string(),
  }).optional(),
  priceHistory: z.array(stockPriceHistorySchema).optional(),
  dividendHistory: z.array(stockDividendHistorySchema).optional(),
});

// Pagination schemas
export const paginationSchema = z.object({
  page: z.number().int().positive().default(1),
  limit: z.number().int().positive().max(100).default(20),
  sortBy: z.string().optional(),
  sortOrder: z.enum(['asc', 'desc']).default('desc'),
});

export const searchQuerySchema = z.object({
  q: z.string().optional(),
  category: z.string().optional(),
  status: z.string().optional(),
}).merge(paginationSchema);
