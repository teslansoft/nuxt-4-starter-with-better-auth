/**
 * API Test Helpers
 * Utilities for testing API routes with proper error handling
 */

import { vi } from 'vitest';
import type { H3Event, EventHandlerRequest } from 'h3';

/**
 * Create a mock H3 event for testing API routes
 */
export function createMockEvent(options: {
  method?: string;
  body?: any;
  query?: Record<string, string>;
  params?: Record<string, string>;
  user?: { id: string; email: string } | null;
  headers?: Record<string, string>;
} = {}): H3Event<EventHandlerRequest> {
  const {
    method = 'GET',
    body = null,
    query = {},
    params = {},
    user = { id: 'test-user-123', email: 'test@example.com' },
    headers = {},
  } = options;

  return {
    node: {
      req: {
        method,
        headers,
      },
      res: {},
    },
    context: {
      user,
      params,
    },
    _method: method,
    path: '/api/test',
    headers: new Map(Object.entries(headers)),
  } as any;
}

/**
 * Mock readBody to return specific data
 */
export function mockReadBody(data: any) {
  return vi.fn().mockResolvedValue(data);
}

/**
 * Mock getRouterParam to return specific parameter
 */
export function mockGetRouterParam(paramName: string, value: string) {
  return vi.fn((event: any, name: string) => {
    return name === paramName ? value : undefined;
  });
}

/**
 * Mock database error
 */
export class MockDatabaseError extends Error {
  code: string;

  constructor(message: string, code: string = 'DB_ERROR') {
    super(message);
    this.name = 'DatabaseError';
    this.code = code;
  }
}

/**
 * Mock validation error (Zod)
 */
export class MockValidationError extends Error {
  issues: Array<{ path: string[]; message: string }>;

  constructor(issues: Array<{ path: string[]; message: string }>) {
    super('Validation failed');
    this.name = 'ZodError';
    this.issues = issues;
  }
}

/**
 * Common test user IDs
 */
export const TEST_USERS = {
  VALID_USER: 'user-123',
  OTHER_USER: 'user-456',
  ADMIN_USER: 'admin-789',
};

/**
 * Common test expense data
 */
export const TEST_EXPENSE_DATA = {
  VALID: {
    name: 'Netflix Subscription',
    amount: 15.99,
    category: 'Entertainment',
    frequency: 'Monthly',
    priority: 'Low',
    provider: 'Netflix Inc',
    nextDueDate: '2025-11-01',
  },
  INVALID_AMOUNT: {
    name: 'Invalid Expense',
    amount: -10,
    category: 'Entertainment',
    frequency: 'Monthly',
    priority: 'Low',
  },
  INVALID_CATEGORY: {
    name: 'Invalid Category',
    amount: 50,
    category: 'InvalidCategory',
    frequency: 'Monthly',
    priority: 'Low',
  },
  MISSING_REQUIRED: {
    amount: 100,
    category: 'Food',
  },
  INVALID_DATE_FORMAT: {
    name: 'Bad Date',
    amount: 50,
    category: 'Utilities',
    frequency: 'Monthly',
    priority: 'High',
    nextDueDate: 'invalid-date',
  },
};

/**
 * Assert API success response format
 */
export function assertSuccessResponse(response: any, expectedData?: any) {
  expect(response).toHaveProperty('success', true);
  expect(response).toHaveProperty('data');

  if (expectedData) {
    expect(response.data).toEqual(expectedData);
  }
}

/**
 * Assert API error response format
 */
export function assertErrorResponse(
  response: any,
  expectedStatus?: number,
  expectedMessage?: string
) {
  expect(response).toHaveProperty('success', false);
  expect(response).toHaveProperty('error');

  if (expectedStatus) {
    expect(response.statusCode || response.error?.statusCode).toBe(expectedStatus);
  }

  if (expectedMessage) {
    expect(response.error?.message || response.message).toContain(expectedMessage);
  }
}

/**
 * Assert validation error response
 */
export function assertValidationError(response: any, fieldErrors?: string[]) {
  assertErrorResponse(response, 400);

  if (fieldErrors) {
    fieldErrors.forEach(field => {
      expect(JSON.stringify(response)).toContain(field);
    });
  }
}

/**
 * Assert not found error
 */
export function assertNotFoundError(response: any, resourceName?: string) {
  assertErrorResponse(response, 404);

  if (resourceName) {
    expect(response.error?.message || response.message).toContain(resourceName);
  }
}

/**
 * Assert unauthorized error
 */
export function assertUnauthorizedError(response: any) {
  assertErrorResponse(response, 401);
}

/**
 * Assert forbidden error
 */
export function assertForbiddenError(response: any) {
  assertErrorResponse(response, 403);
}

/**
 * Create mock database query builder
 */
export function createMockQueryBuilder(mockData: any, shouldFail = false) {
  const mockLimit = vi.fn().mockImplementation(() => {
    if (shouldFail) return Promise.reject(new MockDatabaseError('Database connection failed'));
    return Promise.resolve(Array.isArray(mockData) ? mockData : [mockData]);
  });

  const mockWhere = vi.fn().mockReturnValue({
    limit: mockLimit,
    orderBy: vi.fn().mockResolvedValue(mockData),
  });

  const mockFrom = vi.fn().mockReturnValue({
    where: mockWhere,
  });

  return {
    select: vi.fn().mockReturnValue({ from: mockFrom }),
    insert: vi.fn().mockReturnValue({
      values: vi.fn().mockReturnValue({
        returning: vi.fn().mockImplementation(() => {
          if (shouldFail) return Promise.reject(new MockDatabaseError('Insert failed'));
          return Promise.resolve([mockData]);
        }),
      }),
    }),
    update: vi.fn().mockReturnValue({
      set: vi.fn().mockReturnValue({
        where: vi.fn().mockReturnValue({
          returning: vi.fn().mockImplementation(() => {
            if (shouldFail) return Promise.reject(new MockDatabaseError('Update failed'));
            return Promise.resolve([mockData]);
          }),
        }),
      }),
    }),
    delete: vi.fn().mockReturnValue({
      where: vi.fn().mockImplementation(() => {
        if (shouldFail) return Promise.reject(new MockDatabaseError('Delete failed'));
        return Promise.resolve();
      }),
    }),
  };
}
