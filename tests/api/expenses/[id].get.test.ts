/**
 * GET /api/expenses/:id - Get Expense By ID API Tests
 * Tests for ownership validation, not found errors, and auth errors
 */

import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest';
import {
  createMockEvent,
  TEST_USERS,
  assertSuccessResponse,
  assertNotFoundError,
  assertUnauthorizedError,
  MockDatabaseError,
} from '../../utils/api-test-helpers';

// Mock dependencies
vi.mock('~/server/services/expenses.service', () => ({
  expenseService: {
    getExpenseById: vi.fn(),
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
  handleApiError: vi.fn((error) => ({
    success: false,
    statusCode: error.statusCode || error.name === 'NotFoundError' ? 404 : 500,
    error: {
      message: error.message,
      code: error.code,
    },
  })),
  NotFoundError: class NotFoundError extends Error {
    constructor(message: string) {
      super(message);
      this.name = 'NotFoundError';
    }
  },
}));

describe('GET /api/expenses/:id - Get Expense By ID', () => {
  let handler: any;

  const mockExpense = {
    id: 'expense-123',
    userId: TEST_USERS.VALID_USER,
    name: 'Netflix',
    amount: '15.99',
    category: 'Entertainment',
    frequency: 'Monthly',
    priority: 'Low',
    provider: 'Netflix Inc',
    nextDueDate: new Date('2025-11-01'),
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  beforeEach(async () => {
    vi.clearAllMocks();

    // Dynamically import the handler
    const module = await import('~/server/api/expenses/[id].get');
    handler = module.default;
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('Success Cases', () => {
    it('should return expense when user owns the expense', async () => {
      const { expenseService } = await import('~/server/services/expenses.service');
      const { getUserId } = await import('~/server/utils/crud-helpers');

      (getUserId as any).mockReturnValue(TEST_USERS.VALID_USER);
      (expenseService.getExpenseById as any).mockResolvedValue(mockExpense);

      const event = createMockEvent({
        method: 'GET',
        params: { id: 'expense-123' },
        user: { id: TEST_USERS.VALID_USER, email: 'test@example.com' },
      });

      vi.stubGlobal('getRouterParam', vi.fn((event, name) =>
        name === 'id' ? 'expense-123' : undefined
      ));

      const response = await handler(event);

      assertSuccessResponse(response);
      expect(response.data).toEqual(mockExpense);
      expect(expenseService.getExpenseById).toHaveBeenCalledWith('expense-123', TEST_USERS.VALID_USER);
    });
  });

  describe('Not Found Error Cases', () => {
    it('should return 404 when expense does not exist', async () => {
      const { expenseService } = await import('~/server/services/expenses.service');
      const { getUserId } = await import('~/server/utils/crud-helpers');
      const { NotFoundError } = await import('~/server/utils/validation');

      (getUserId as any).mockReturnValue(TEST_USERS.VALID_USER);
      (expenseService.getExpenseById as any).mockRejectedValue(
        new NotFoundError('Expense not found')
      );

      const event = createMockEvent({
        method: 'GET',
        params: { id: 'nonexistent-id' },
      });

      vi.stubGlobal('getRouterParam', vi.fn((event, name) =>
        name === 'id' ? 'nonexistent-id' : undefined
      ));

      const response = await handler(event);

      assertNotFoundError(response, 'Expense');
    });

    it('should return 404 when ID is invalid format', async () => {
      const { expenseService } = await import('~/server/services/expenses.service');
      const { getUserId } = await import('~/server/utils/crud-helpers');
      const { NotFoundError } = await import('~/server/utils/validation');

      (getUserId as any).mockReturnValue(TEST_USERS.VALID_USER);
      (expenseService.getExpenseById as any).mockRejectedValue(
        new NotFoundError('Expense not found')
      );

      const event = createMockEvent({
        method: 'GET',
        params: { id: 'invalid-uuid' },
      });

      vi.stubGlobal('getRouterParam', vi.fn((event, name) =>
        name === 'id' ? 'invalid-uuid' : undefined
      ));

      const response = await handler(event);

      assertNotFoundError(response);
    });
  });

  describe('Ownership/Authorization Error Cases', () => {
    it('should return 404 when user does not own the expense', async () => {
      const { expenseService } = await import('~/server/services/expenses.service');
      const { getUserId } = await import('~/server/utils/crud-helpers');
      const { NotFoundError } = await import('~/server/utils/validation');

      // User tries to access another user's expense
      (getUserId as any).mockReturnValue(TEST_USERS.OTHER_USER);
      (expenseService.getExpenseById as any).mockRejectedValue(
        new NotFoundError('Expense not found')
      );

      const event = createMockEvent({
        method: 'GET',
        params: { id: 'expense-123' },
        user: { id: TEST_USERS.OTHER_USER, email: 'other@example.com' },
      });

      vi.stubGlobal('getRouterParam', vi.fn((event, name) =>
        name === 'id' ? 'expense-123' : undefined
      ));

      const response = await handler(event);

      assertNotFoundError(response);
      expect(expenseService.getExpenseById).toHaveBeenCalledWith('expense-123', TEST_USERS.OTHER_USER);
    });
  });

  describe('Authentication Error Cases', () => {
    it('should return error when user is not authenticated', async () => {
      const { getUserId } = await import('~/server/utils/crud-helpers');

      (getUserId as any).mockImplementation(() => {
        throw new Error('User not authenticated');
      });

      const event = createMockEvent({
        method: 'GET',
        params: { id: 'expense-123' },
        user: null,
      });

      vi.stubGlobal('getRouterParam', vi.fn((event, name) =>
        name === 'id' ? 'expense-123' : undefined
      ));

      const response = await handler(event);

      expect(response.success).toBe(false);
      expect(response.error.message).toContain('not authenticated');
    });
  });

  describe('Parameter Validation', () => {
    it('should return error when ID parameter is missing', async () => {
      const { getUserId } = await import('~/server/utils/crud-helpers');

      (getUserId as any).mockReturnValue(TEST_USERS.VALID_USER);

      const event = createMockEvent({
        method: 'GET',
        params: {},
      });

      vi.stubGlobal('getRouterParam', vi.fn(() => undefined));

      const response = await handler(event);

      expect(response.success).toBe(false);
      expect(response.error.message).toContain('required');
    });
  });

  describe('Database Error Cases', () => {
    it('should handle database connection error', async () => {
      const { expenseService } = await import('~/server/services/expenses.service');
      const { getUserId } = await import('~/server/utils/crud-helpers');

      (getUserId as any).mockReturnValue(TEST_USERS.VALID_USER);
      (expenseService.getExpenseById as any).mockRejectedValue(
        new MockDatabaseError('Database connection failed')
      );

      const event = createMockEvent({
        method: 'GET',
        params: { id: 'expense-123' },
      });

      vi.stubGlobal('getRouterParam', vi.fn((event, name) =>
        name === 'id' ? 'expense-123' : undefined
      ));

      const response = await handler(event);

      expect(response.success).toBe(false);
      expect(response.error.message).toContain('Database');
    });
  });
});
