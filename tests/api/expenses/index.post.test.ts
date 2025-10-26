/**
 * POST /api/expenses - Create Expense API Tests
 * Comprehensive tests for create expense endpoint including error cases
 */

import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest';
import {
  createMockEvent,
  TEST_EXPENSE_DATA,
  TEST_USERS,
  assertSuccessResponse,
  assertValidationError,
  assertUnauthorizedError,
  MockDatabaseError,
} from '../../utils/api-test-helpers';

// Mock dependencies
vi.mock('~/server/services/expenses.service', () => ({
  expenseService: {
    createExpense: vi.fn(),
  },
}));

vi.mock('~/server/schemas/expenses', () => ({
  createExpenseSchema: {
    parse: vi.fn(),
  },
}));

vi.mock('~/server/utils/crud-helpers', () => ({
  getUserId: vi.fn(),
}));

vi.mock('~/server/utils/validation', () => ({
  createSuccessResponse: vi.fn((data, message) => ({
    success: true,
    data,
    message,
  })),
  handleApiError: vi.fn((error) => {
    // Determine status code based on error type
    let statusCode = error.statusCode || 500;

    // Zod validation errors should return 400
    if (error.name === 'ZodError' || error.issues) {
      statusCode = 400;
    }

    return {
      success: false,
      statusCode,
      error: {
        message: error.message,
        code: error.code,
        issues: error.issues,
      },
    };
  }),
}));

describe('POST /api/expenses - Create Expense', () => {
  let handler: any;

  beforeEach(async () => {
    vi.clearAllMocks();

    // Dynamically import the handler
    const module = await import('~/server/api/expenses/index.post');
    handler = module.default;
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('Success Cases', () => {
    it('should create expense successfully with valid data', async () => {
      const { expenseService } = await import('~/server/services/expenses.service');
      const { createExpenseSchema } = await import('~/server/schemas/expenses');
      const { getUserId } = await import('~/server/utils/crud-helpers');

      const mockExpense = {
        id: 'expense-123',
        userId: TEST_USERS.VALID_USER,
        ...TEST_EXPENSE_DATA.VALID,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      // Mock implementations
      (getUserId as any).mockReturnValue(TEST_USERS.VALID_USER);
      (createExpenseSchema.parse as any).mockReturnValue(TEST_EXPENSE_DATA.VALID);
      (expenseService.createExpense as any).mockResolvedValue(mockExpense);

      // Mock event with body
      const event = createMockEvent({
        method: 'POST',
        user: { id: TEST_USERS.VALID_USER, email: 'test@example.com' },
      });

      // Mock readBody
      vi.stubGlobal('readBody', vi.fn().mockResolvedValue(TEST_EXPENSE_DATA.VALID));

      const response = await handler(event);

      assertSuccessResponse(response);
      expect(response.data).toEqual(mockExpense);
      expect(expenseService.createExpense).toHaveBeenCalledWith(
        TEST_EXPENSE_DATA.VALID,
        TEST_USERS.VALID_USER
      );
    });

    it('should handle optional fields correctly', async () => {
      const { expenseService } = await import('~/server/services/expenses.service');
      const { createExpenseSchema } = await import('~/server/schemas/expenses');
      const { getUserId } = await import('~/server/utils/crud-helpers');

      const dataWithoutOptionals = {
        name: 'Simple Expense',
        amount: 50,
        category: 'Food',
        frequency: 'Monthly',
        priority: 'Medium',
        // No provider or nextDueDate
      };

      (getUserId as any).mockReturnValue(TEST_USERS.VALID_USER);
      (createExpenseSchema.parse as any).mockReturnValue(dataWithoutOptionals);
      (expenseService.createExpense as any).mockResolvedValue({
        id: 'expense-456',
        userId: TEST_USERS.VALID_USER,
        ...dataWithoutOptionals,
      });

      const event = createMockEvent({ method: 'POST' });
      vi.stubGlobal('readBody', vi.fn().mockResolvedValue(dataWithoutOptionals));

      const response = await handler(event);

      assertSuccessResponse(response);
      expect(response.data.provider).toBeUndefined();
      expect(response.data.nextDueDate).toBeUndefined();
    });
  });

  describe('Validation Error Cases', () => {
    it('should return 400 when amount is negative', async () => {
      const { createExpenseSchema } = await import('~/server/schemas/expenses');
      const { getUserId } = await import('~/server/utils/crud-helpers');

      (getUserId as any).mockReturnValue(TEST_USERS.VALID_USER);
      (createExpenseSchema.parse as any).mockImplementation(() => {
        throw {
          name: 'ZodError',
          message: 'Validation failed',
          issues: [{ path: ['amount'], message: 'Amount must be positive' }],
        };
      });

      const event = createMockEvent({ method: 'POST' });
      vi.stubGlobal('readBody', vi.fn().mockResolvedValue(TEST_EXPENSE_DATA.INVALID_AMOUNT));

      const response = await handler(event);

      assertValidationError(response, ['amount']);
    });

    it('should return 400 when amount is too large', async () => {
      const { createExpenseSchema } = await import('~/server/schemas/expenses');
      const { getUserId } = await import('~/server/utils/crud-helpers');

      (getUserId as any).mockReturnValue(TEST_USERS.VALID_USER);
      (createExpenseSchema.parse as any).mockImplementation(() => {
        throw {
          name: 'ZodError',
          issues: [{ path: ['amount'], message: 'Amount too large' }],
        };
      });

      const event = createMockEvent({ method: 'POST' });
      vi.stubGlobal('readBody', vi.fn().mockResolvedValue({ ...TEST_EXPENSE_DATA.VALID, amount: 9999999 }));

      const response = await handler(event);

      assertValidationError(response, ['amount']);
    });

    it('should return 400 when name is missing', async () => {
      const { createExpenseSchema } = await import('~/server/schemas/expenses');
      const { getUserId } = await import('~/server/utils/crud-helpers');

      (getUserId as any).mockReturnValue(TEST_USERS.VALID_USER);
      (createExpenseSchema.parse as any).mockImplementation(() => {
        throw {
          name: 'ZodError',
          issues: [{ path: ['name'], message: 'Expense name is required' }],
        };
      });

      const event = createMockEvent({ method: 'POST' });
      vi.stubGlobal('readBody', vi.fn().mockResolvedValue(TEST_EXPENSE_DATA.MISSING_REQUIRED));

      const response = await handler(event);

      assertValidationError(response, ['name']);
    });

    it('should return 400 when category is invalid', async () => {
      const { createExpenseSchema } = await import('~/server/schemas/expenses');
      const { getUserId } = await import('~/server/utils/crud-helpers');

      (getUserId as any).mockReturnValue(TEST_USERS.VALID_USER);
      (createExpenseSchema.parse as any).mockImplementation(() => {
        throw {
          name: 'ZodError',
          issues: [{ path: ['category'], message: 'Invalid category' }],
        };
      });

      const event = createMockEvent({ method: 'POST' });
      vi.stubGlobal('readBody', vi.fn().mockResolvedValue(TEST_EXPENSE_DATA.INVALID_CATEGORY));

      const response = await handler(event);

      assertValidationError(response, ['category']);
    });

    it('should return 400 when date format is invalid', async () => {
      const { createExpenseSchema } = await import('~/server/schemas/expenses');
      const { getUserId } = await import('~/server/utils/crud-helpers');

      (getUserId as any).mockReturnValue(TEST_USERS.VALID_USER);
      (createExpenseSchema.parse as any).mockImplementation(() => {
        throw {
          name: 'ZodError',
          issues: [{ path: ['nextDueDate'], message: 'Invalid date format. Expected format: YYYY-MM-DD' }],
        };
      });

      const event = createMockEvent({ method: 'POST' });
      vi.stubGlobal('readBody', vi.fn().mockResolvedValue(TEST_EXPENSE_DATA.INVALID_DATE_FORMAT));

      const response = await handler(event);

      assertValidationError(response, ['nextDueDate']);
    });

    it('should return 400 with multiple validation errors', async () => {
      const { createExpenseSchema } = await import('~/server/schemas/expenses');
      const { getUserId } = await import('~/server/utils/crud-helpers');

      (getUserId as any).mockReturnValue(TEST_USERS.VALID_USER);
      (createExpenseSchema.parse as any).mockImplementation(() => {
        throw {
          name: 'ZodError',
          issues: [
            { path: ['name'], message: 'Name is required' },
            { path: ['amount'], message: 'Amount must be positive' },
            { path: ['category'], message: 'Invalid category' },
          ],
        };
      });

      const event = createMockEvent({ method: 'POST' });
      vi.stubGlobal('readBody', vi.fn().mockResolvedValue({}));

      const response = await handler(event);

      assertValidationError(response, ['name', 'amount', 'category']);
    });
  });

  describe('Authentication Error Cases', () => {
    it('should return 401 when user is not authenticated', async () => {
      const { getUserId } = await import('~/server/utils/crud-helpers');

      (getUserId as any).mockImplementation(() => {
        throw new Error('User not authenticated');
      });

      const event = createMockEvent({
        method: 'POST',
        user: null, // No user
      });
      vi.stubGlobal('readBody', vi.fn().mockResolvedValue(TEST_EXPENSE_DATA.VALID));

      const response = await handler(event);

      expect(response.success).toBe(false);
      expect(response.error.message).toContain('not authenticated');
    });
  });

  describe('Database Error Cases', () => {
    it('should handle database connection error', async () => {
      const { expenseService } = await import('~/server/services/expenses.service');
      const { createExpenseSchema } = await import('~/server/schemas/expenses');
      const { getUserId } = await import('~/server/utils/crud-helpers');

      (getUserId as any).mockReturnValue(TEST_USERS.VALID_USER);
      (createExpenseSchema.parse as any).mockReturnValue(TEST_EXPENSE_DATA.VALID);
      (expenseService.createExpense as any).mockRejectedValue(
        new MockDatabaseError('Database connection failed', 'ECONNREFUSED')
      );

      const event = createMockEvent({ method: 'POST' });
      vi.stubGlobal('readBody', vi.fn().mockResolvedValue(TEST_EXPENSE_DATA.VALID));

      const response = await handler(event);

      expect(response.success).toBe(false);
      expect(response.error.message).toContain('Database connection failed');
    });

    it('should handle database constraint violation', async () => {
      const { expenseService } = await import('~/server/services/expenses.service');
      const { createExpenseSchema } = await import('~/server/schemas/expenses');
      const { getUserId } = await import('~/server/utils/crud-helpers');

      (getUserId as any).mockReturnValue(TEST_USERS.VALID_USER);
      (createExpenseSchema.parse as any).mockReturnValue(TEST_EXPENSE_DATA.VALID);
      (expenseService.createExpense as any).mockRejectedValue(
        new MockDatabaseError('Unique constraint violation', '23505')
      );

      const event = createMockEvent({ method: 'POST' });
      vi.stubGlobal('readBody', vi.fn().mockResolvedValue(TEST_EXPENSE_DATA.VALID));

      const response = await handler(event);

      expect(response.success).toBe(false);
      expect(response.error.message).toContain('constraint');
    });

    it('should handle database timeout', async () => {
      const { expenseService } = await import('~/server/services/expenses.service');
      const { createExpenseSchema } = await import('~/server/schemas/expenses');
      const { getUserId } = await import('~/server/utils/crud-helpers');

      (getUserId as any).mockReturnValue(TEST_USERS.VALID_USER);
      (createExpenseSchema.parse as any).mockReturnValue(TEST_EXPENSE_DATA.VALID);
      (expenseService.createExpense as any).mockRejectedValue(
        new MockDatabaseError('Query timeout', 'ETIMEDOUT')
      );

      const event = createMockEvent({ method: 'POST' });
      vi.stubGlobal('readBody', vi.fn().mockResolvedValue(TEST_EXPENSE_DATA.VALID));

      const response = await handler(event);

      expect(response.success).toBe(false);
      expect(response.error.message).toContain('timeout');
    });
  });

  describe('Business Logic Error Cases', () => {
    it('should handle service-level validation errors', async () => {
      const { expenseService } = await import('~/server/services/expenses.service');
      const { createExpenseSchema } = await import('~/server/schemas/expenses');
      const { getUserId } = await import('~/server/utils/crud-helpers');

      (getUserId as any).mockReturnValue(TEST_USERS.VALID_USER);
      (createExpenseSchema.parse as any).mockReturnValue(TEST_EXPENSE_DATA.VALID);
      (expenseService.createExpense as any).mockRejectedValue(
        new Error('Expense amount seems unreasonably high')
      );

      const event = createMockEvent({ method: 'POST' });
      vi.stubGlobal('readBody', vi.fn().mockResolvedValue({
        ...TEST_EXPENSE_DATA.VALID,
        amount: 5000000,
      }));

      const response = await handler(event);

      expect(response.success).toBe(false);
      expect(response.error.message).toContain('unreasonably high');
    });
  });

  describe('Edge Cases', () => {
    it('should handle malformed JSON in request body', async () => {
      const { getUserId } = await import('~/server/utils/crud-helpers');

      (getUserId as any).mockReturnValue(TEST_USERS.VALID_USER);

      const event = createMockEvent({ method: 'POST' });
      vi.stubGlobal('readBody', vi.fn().mockRejectedValue(new SyntaxError('Unexpected token')));

      const response = await handler(event);

      expect(response.success).toBe(false);
    });

    it('should handle empty request body', async () => {
      const { createExpenseSchema } = await import('~/server/schemas/expenses');
      const { getUserId } = await import('~/server/utils/crud-helpers');

      (getUserId as any).mockReturnValue(TEST_USERS.VALID_USER);
      (createExpenseSchema.parse as any).mockImplementation(() => {
        throw {
          name: 'ZodError',
          issues: [{ path: ['name'], message: 'Required' }],
        };
      });

      const event = createMockEvent({ method: 'POST' });
      vi.stubGlobal('readBody', vi.fn().mockResolvedValue({}));

      const response = await handler(event);

      assertValidationError(response);
    });
  });
});
