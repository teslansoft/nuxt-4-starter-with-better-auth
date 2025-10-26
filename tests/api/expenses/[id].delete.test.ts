/**
 * DELETE /api/expenses/:id - Delete Expense API Tests
 * Tests for ownership validation and proper deletion handling
 */

import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest';
import {
  createMockEvent,
  TEST_USERS,
  assertSuccessResponse,
  assertNotFoundError,
  MockDatabaseError,
} from '../../utils/api-test-helpers';

// Mock dependencies
vi.mock('~/server/services/expenses.service', () => ({
  expenseService: {
    deleteExpense: vi.fn(),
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

describe('DELETE /api/expenses/:id - Delete Expense', () => {
  let handler: any;

  beforeEach(async () => {
    vi.clearAllMocks();

    const module = await import('~/server/api/expenses/[id].delete');
    handler = module.default;
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('Success Cases', () => {
    it('should delete expense successfully when user owns it', async () => {
      const { expenseService } = await import('~/server/services/expenses.service');
      const { getUserId } = await import('~/server/utils/crud-helpers');

      (getUserId as any).mockReturnValue(TEST_USERS.VALID_USER);
      (expenseService.deleteExpense as any).mockResolvedValue(undefined);

      const event = createMockEvent({
        method: 'DELETE',
        params: { id: 'expense-123' },
      });

      vi.stubGlobal('getRouterParam', vi.fn((event, name) =>
        name === 'id' ? 'expense-123' : undefined
      ));

      const response = await handler(event);

      assertSuccessResponse(response);
      expect(expenseService.deleteExpense).toHaveBeenCalledWith('expense-123', TEST_USERS.VALID_USER);
    });
  });

  describe('Ownership Error Cases', () => {
    it('should return 404 when user tries to delete another user\'s expense', async () => {
      const { expenseService } = await import('~/server/services/expenses.service');
      const { getUserId } = await import('~/server/utils/crud-helpers');
      const { NotFoundError } = await import('~/server/utils/validation');

      (getUserId as any).mockReturnValue(TEST_USERS.OTHER_USER);
      (expenseService.deleteExpense as any).mockRejectedValue(
        new NotFoundError('Expense not found')
      );

      const event = createMockEvent({
        method: 'DELETE',
        params: { id: 'expense-123' },
        user: { id: TEST_USERS.OTHER_USER, email: 'other@example.com' },
      });

      vi.stubGlobal('getRouterParam', vi.fn((event, name) =>
        name === 'id' ? 'expense-123' : undefined
      ));

      const response = await handler(event);

      assertNotFoundError(response);
    });

    it('should return 404 when expense does not exist', async () => {
      const { expenseService } = await import('~/server/services/expenses.service');
      const { getUserId } = await import('~/server/utils/crud-helpers');
      const { NotFoundError } = await import('~/server/utils/validation');

      (getUserId as any).mockReturnValue(TEST_USERS.VALID_USER);
      (expenseService.deleteExpense as any).mockRejectedValue(
        new NotFoundError('Expense not found')
      );

      const event = createMockEvent({
        method: 'DELETE',
        params: { id: 'nonexistent-id' },
      });

      vi.stubGlobal('getRouterParam', vi.fn((event, name) =>
        name === 'id' ? 'nonexistent-id' : undefined
      ));

      const response = await handler(event);

      assertNotFoundError(response);
    });
  });

  describe('Database Error Cases', () => {
    it('should handle database foreign key constraint error', async () => {
      const { expenseService } = await import('~/server/services/expenses.service');
      const { getUserId } = await import('~/server/utils/crud-helpers');

      (getUserId as any).mockReturnValue(TEST_USERS.VALID_USER);
      (expenseService.deleteExpense as any).mockRejectedValue(
        new MockDatabaseError('Foreign key constraint violation', '23503')
      );

      const event = createMockEvent({
        method: 'DELETE',
        params: { id: 'expense-123' },
      });

      vi.stubGlobal('getRouterParam', vi.fn((event, name) =>
        name === 'id' ? 'expense-123' : undefined
      ));

      const response = await handler(event);

      expect(response.success).toBe(false);
      expect(response.error.message).toContain('constraint');
    });

    it('should handle database connection error during deletion', async () => {
      const { expenseService } = await import('~/server/services/expenses.service');
      const { getUserId } = await import('~/server/utils/crud-helpers');

      (getUserId as any).mockReturnValue(TEST_USERS.VALID_USER);
      (expenseService.deleteExpense as any).mockRejectedValue(
        new MockDatabaseError('Connection lost')
      );

      const event = createMockEvent({
        method: 'DELETE',
        params: { id: 'expense-123' },
      });

      vi.stubGlobal('getRouterParam', vi.fn((event, name) =>
        name === 'id' ? 'expense-123' : undefined
      ));

      const response = await handler(event);

      expect(response.success).toBe(false);
    });
  });
});
