/**
 * Expense Service Tests
 * Tests for the new simplified ExpenseService
 */

import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest';
import type { ExpenseCategory, ExpenseFrequency, ExpensePriority } from '~/types/expense';

// Mock the database
vi.mock('~/server/db', () => ({
  db: {
    select: vi.fn(),
    insert: vi.fn(),
    update: vi.fn(),
    delete: vi.fn(),
  },
}));

// Mock domain utilities
vi.mock('~/utils/domain/expenses', () => ({
  convertToMonthlyAmountFromString: vi.fn((amount: number, frequency: string) => {
    const map: Record<string, number> = {
      'Weekly': amount * 4.33,
      'Monthly': amount,
      'Quarterly': amount / 3,
      'Yearly': amount / 12,
    };
    return map[frequency] || amount;
  }),
  calculateTotalMonthlyExpenses: vi.fn((expenses: any[]) => {
    return expenses.reduce((sum, exp) => sum + exp.amount, 0);
  }),
}));

// Mock validation utilities
vi.mock('~/server/utils/validation', () => ({
  NotFoundError: class NotFoundError extends Error {
    constructor(message: string) {
      super(message);
      this.name = 'NotFoundError';
    }
  },
}));

describe('ExpenseService', () => {
  const mockUserId = 'user-123';
  const mockExpenseId = 'expense-456';

  const mockExpense = {
    id: mockExpenseId,
    userId: mockUserId,
    name: 'Netflix',
    amount: '15.99',
    category: 'Entertainment' as ExpenseCategory,
    frequency: 'Monthly' as ExpenseFrequency,
    priority: 'Low' as ExpensePriority,
    provider: 'Netflix Inc',
    nextDueDate: new Date('2025-11-01'),
    createdAt: new Date('2025-10-01'),
    updatedAt: new Date('2025-10-01'),
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('getAllExpenses', () => {
    it('should return all expenses for a user', async () => {
      const { db } = await import('~/server/db');
      const { expenseService } = await import('~/server/services/expenses.service');

      const mockFrom = vi.fn().mockReturnThis();
      const mockWhere = vi.fn().mockReturnThis();
      const mockOrderBy = vi.fn().mockResolvedValue([mockExpense]);

      (db.select as any).mockReturnValue({
        from: mockFrom,
      });
      mockFrom.mockReturnValue({
        where: mockWhere,
      });
      mockWhere.mockReturnValue({
        orderBy: mockOrderBy,
      });

      const result = await expenseService.getAllExpenses(mockUserId);

      expect(result).toEqual([mockExpense]);
      expect(db.select).toHaveBeenCalled();
    });
  });

  describe('getExpenseById', () => {
    it('should return expense by ID', async () => {
      const { db } = await import('~/server/db');
      const { expenseService } = await import('~/server/services/expenses.service');

      const mockFrom = vi.fn().mockReturnThis();
      const mockWhere = vi.fn().mockReturnThis();
      const mockLimit = vi.fn().mockResolvedValue([mockExpense]);

      (db.select as any).mockReturnValue({
        from: mockFrom,
      });
      mockFrom.mockReturnValue({
        where: mockWhere,
      });
      mockWhere.mockReturnValue({
        limit: mockLimit,
      });

      const result = await expenseService.getExpenseById(mockExpenseId, mockUserId);

      expect(result).toEqual(mockExpense);
    });

    it('should throw NotFoundError when expense not found', async () => {
      const { db } = await import('~/server/db');
      const { expenseService } = await import('~/server/services/expenses.service');

      const mockFrom = vi.fn().mockReturnThis();
      const mockWhere = vi.fn().mockReturnThis();
      const mockLimit = vi.fn().mockResolvedValue([]);

      (db.select as any).mockReturnValue({
        from: mockFrom,
      });
      mockFrom.mockReturnValue({
        where: mockWhere,
      });
      mockWhere.mockReturnValue({
        limit: mockLimit,
      });

      await expect(
        expenseService.getExpenseById(mockExpenseId, mockUserId)
      ).rejects.toThrow('Expense not found');
    });
  });

  describe('createExpense', () => {
    it('should create a new expense', async () => {
      const { db } = await import('~/server/db');
      const { expenseService } = await import('~/server/services/expenses.service');

      const createInput = {
        name: 'Spotify',
        amount: 9.99,
        category: 'Entertainment' as ExpenseCategory,
        frequency: 'Monthly' as ExpenseFrequency,
        priority: 'Low' as ExpensePriority,
        provider: 'Spotify',
      };

      const mockValues = vi.fn().mockReturnThis();
      const mockReturning = vi.fn().mockResolvedValue([mockExpense]);

      (db.insert as any).mockReturnValue({
        values: mockValues,
      });
      mockValues.mockReturnValue({
        returning: mockReturning,
      });

      const result = await expenseService.createExpense(createInput, mockUserId);

      expect(result).toEqual(mockExpense);
      expect(db.insert).toHaveBeenCalled();
    });

    it('should handle date parsing for nextDueDate', async () => {
      const { db } = await import('~/server/db');
      const { expenseService } = await import('~/server/services/expenses.service');

      const createInput = {
        name: 'Rent',
        amount: 1500,
        category: 'Housing' as ExpenseCategory,
        frequency: 'Monthly' as ExpenseFrequency,
        priority: 'High' as ExpensePriority,
        nextDueDate: '2025-11-01',
      };

      const mockValues = vi.fn().mockReturnThis();
      const mockReturning = vi.fn().mockResolvedValue([mockExpense]);

      (db.insert as any).mockReturnValue({
        values: mockValues,
      });
      mockValues.mockReturnValue({
        returning: mockReturning,
      });

      await expenseService.createExpense(createInput, mockUserId);

      const calledWith = mockValues.mock.calls[0][0];
      expect(calledWith.nextDueDate).toBeInstanceOf(Date);
    });
  });

  describe('updateExpense', () => {
    it('should update an expense', async () => {
      const { db } = await import('~/server/db');
      const { expenseService } = await import('~/server/services/expenses.service');

      const updateInput = {
        amount: 17.99,
      };

      // Mock getExpenseById
      const mockFromSelect = vi.fn().mockReturnThis();
      const mockWhereSelect = vi.fn().mockReturnThis();
      const mockLimitSelect = vi.fn().mockResolvedValue([mockExpense]);

      // Mock update
      const mockSet = vi.fn().mockReturnThis();
      const mockWhereUpdate = vi.fn().mockReturnThis();
      const mockReturning = vi.fn().mockResolvedValue([{ ...mockExpense, amount: '17.99' }]);

      (db.select as any).mockReturnValue({
        from: mockFromSelect,
      });
      mockFromSelect.mockReturnValue({
        where: mockWhereSelect,
      });
      mockWhereSelect.mockReturnValue({
        limit: mockLimitSelect,
      });

      (db.update as any).mockReturnValue({
        set: mockSet,
      });
      mockSet.mockReturnValue({
        where: mockWhereUpdate,
      });
      mockWhereUpdate.mockReturnValue({
        returning: mockReturning,
      });

      const result = await expenseService.updateExpense(mockExpenseId, updateInput, mockUserId);

      expect(result.amount).toBe('17.99');
      expect(db.update).toHaveBeenCalled();
    });
  });

  describe('deleteExpense', () => {
    it('should delete an expense', async () => {
      const { db } = await import('~/server/db');
      const { expenseService } = await import('~/server/services/expenses.service');

      // Mock getExpenseById
      const mockFromSelect = vi.fn().mockReturnThis();
      const mockWhereSelect = vi.fn().mockReturnThis();
      const mockLimitSelect = vi.fn().mockResolvedValue([mockExpense]);

      // Mock delete
      const mockWhereDelete = vi.fn().mockResolvedValue(undefined);

      (db.select as any).mockReturnValue({
        from: mockFromSelect,
      });
      mockFromSelect.mockReturnValue({
        where: mockWhereSelect,
      });
      mockWhereSelect.mockReturnValue({
        limit: mockLimitSelect,
      });

      (db.delete as any).mockReturnValue({
        where: mockWhereDelete,
      });

      await expenseService.deleteExpense(mockExpenseId, mockUserId);

      expect(db.delete).toHaveBeenCalled();
    });
  });

  describe('getExpenseSummary', () => {
    it('should calculate expense summary', async () => {
      const { db } = await import('~/server/db');
      const { expenseService } = await import('~/server/services/expenses.service');

      const mockExpenses = [
        mockExpense,
        { ...mockExpense, id: 'expense-789', amount: '100', frequency: 'Weekly' },
      ];

      const mockFrom = vi.fn().mockReturnThis();
      const mockWhere = vi.fn().mockReturnThis();
      const mockOrderBy = vi.fn().mockResolvedValue(mockExpenses);

      (db.select as any).mockReturnValue({
        from: mockFrom,
      });
      mockFrom.mockReturnValue({
        where: mockWhere,
      });
      mockWhere.mockReturnValue({
        orderBy: mockOrderBy,
      });

      const result = await expenseService.getExpenseSummary(mockUserId);

      expect(result).toHaveProperty('totalExpenses');
      expect(result).toHaveProperty('monthlyTotal');
      expect(result).toHaveProperty('yearlyTotal');
      expect(result).toHaveProperty('byCategory');
      expect(result).toHaveProperty('byPriority');
      expect(result).toHaveProperty('byFrequency');
      expect(result.totalExpenses).toBe(2);
    });
  });

  describe('getUpcomingExpenses', () => {
    it('should return upcoming expenses sorted by due date', async () => {
      const { db } = await import('~/server/db');
      const { expenseService } = await import('~/server/services/expenses.service');

      const futureDate1 = new Date('2025-11-15');
      const futureDate2 = new Date('2025-11-01');

      const mockExpenses = [
        { ...mockExpense, nextDueDate: futureDate1 },
        { ...mockExpense, id: 'expense-789', nextDueDate: futureDate2 },
        { ...mockExpense, id: 'expense-000', nextDueDate: new Date('2025-09-01') }, // Past date
      ];

      const mockFrom = vi.fn().mockReturnThis();
      const mockWhere = vi.fn().mockReturnThis();
      const mockOrderBy = vi.fn().mockResolvedValue(mockExpenses);

      (db.select as any).mockReturnValue({
        from: mockFrom,
      });
      mockFrom.mockReturnValue({
        where: mockWhere,
      });
      mockWhere.mockReturnValue({
        orderBy: mockOrderBy,
      });

      const result = await expenseService.getUpcomingExpenses(mockUserId, 10);

      expect(result.length).toBe(2); // Only future dates
      expect(result[0].nextDueDate).toEqual(futureDate2); // Sorted by date
      expect(result[1].nextDueDate).toEqual(futureDate1);
    });
  });

  describe('expenseExists', () => {
    it('should return true when expense exists', async () => {
      const { db } = await import('~/server/db');
      const { expenseService } = await import('~/server/services/expenses.service');

      const mockFrom = vi.fn().mockReturnThis();
      const mockWhere = vi.fn().mockReturnThis();
      const mockLimit = vi.fn().mockResolvedValue([mockExpense]);

      (db.select as any).mockReturnValue({
        from: mockFrom,
      });
      mockFrom.mockReturnValue({
        where: mockWhere,
      });
      mockWhere.mockReturnValue({
        limit: mockLimit,
      });

      const result = await expenseService.expenseExists(mockExpenseId, mockUserId);

      expect(result).toBe(true);
    });

    it('should return false when expense does not exist', async () => {
      const { db } = await import('~/server/db');
      const { expenseService } = await import('~/server/services/expenses.service');

      const mockFrom = vi.fn().mockReturnThis();
      const mockWhere = vi.fn().mockReturnThis();
      const mockLimit = vi.fn().mockResolvedValue([]);

      (db.select as any).mockReturnValue({
        from: mockFrom,
      });
      mockFrom.mockReturnValue({
        where: mockWhere,
      });
      mockWhere.mockReturnValue({
        limit: mockLimit,
      });

      const result = await expenseService.expenseExists(mockExpenseId, mockUserId);

      expect(result).toBe(false);
    });
  });
});
