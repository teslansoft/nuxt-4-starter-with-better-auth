/**
 * CRUD Helper Functions
 * Simple utilities to reduce code duplication in API endpoints
 */

import { eq, and } from 'drizzle-orm';
import { handleApiError, createSuccessResponse, NotFoundError, ConflictError } from './validation';
import { logger } from '../../utils/logger';

/**
 * Get user ID from authenticated request context
 */
export function getUserId(event: any): string {
  const userId = event.context.user?.id;
  if (!userId) {
    throw new Error('User not authenticated');
  }
  return userId;
}

/**
 * Validate resource ownership and existence
 */
export async function validateOwnership<T>(
  table: any,
  resourceId: string,
  userId: string,
  resourceName: string = 'Resource'
): Promise<T> {
  const resources = await table
    .select()
    .where(and(eq(table.id, resourceId), eq(table.userId, userId)))
    .limit(1);

  if (!resources.length) {
    throw new NotFoundError(`${resourceName} not found or access denied`);
  }

  return resources[0];
}

/**
 * Standard CRUD response handlers
 */
export const crudResponses = {
  /**
   * Handle successful resource creation
   */
  created: <T>(data: T, message?: string) =>
    createSuccessResponse(data, message || 'Resource created successfully'),

  /**
   * Handle successful resource update
   */
  updated: <T>(data: T, message?: string) =>
    createSuccessResponse(data, message || 'Resource updated successfully'),

  /**
   * Handle successful resource deletion
   */
  deleted: (message?: string) =>
    createSuccessResponse({ message: message || 'Resource deleted successfully' }),

  /**
   * Handle resource not found
   */
  notFound: (resourceName: string = 'Resource') =>
    handleApiError(new NotFoundError(resourceName)),

  /**
   * Handle validation errors with detailed logging
   */
  validationError: (error: any, operation: string) => {
    logger.warn('Validation error', { operation, error: error.message });
    return handleApiError(error);
  },

  /**
   * Handle database errors with detailed logging
   */
  databaseError: (error: any, operation: string) => {
    logger.error('Database error', { operation, error: error.message });
    return handleApiError(error);
  }
};

/**
 * Common database operations with error handling
 */
export const dbOperations = {
  /**
   * Find all resources for a user with error handling
   */
  findAll: async <T>(
    table: any,
    userId: string,
    orderBy?: any
  ): Promise<T[]> => {
    try {
      let query = table.select().where(eq(table.userId, userId));

      if (orderBy) {
        query = query.orderBy(orderBy);
      }

      return await query;
    } catch (error) {
      logger.error('Database findAll error', { error, userId });
      throw error;
    }
  },

  /**
   * Find resource by ID with ownership validation
   */
  findById: async <T>(
    table: any,
    resourceId: string,
    userId: string,
    resourceName: string = 'Resource'
  ): Promise<T> => {
    try {
      return await validateOwnership(table, resourceId, userId, resourceName);
    } catch (error) {
      logger.error('Database findById error', { error, resourceId, userId });
      throw error;
    }
  },

  /**
   * Create new resource with error handling
   */
  create: async <T>(
    table: any,
    data: any,
    userId: string,
    resourceName: string = 'Resource'
  ): Promise<T> => {
    try {
      const [created] = await table.insert(data).values({ ...data, userId }).returning();
      logger.info('Resource created', { resourceId: created.id, userId, resourceName });
      return created;
    } catch (error) {
      logger.error('Database create error', { error, userId, resourceName });
      throw error;
    }
  },

  /**
   * Update resource with error handling
   */
  update: async <T>(
    table: any,
    resourceId: string,
    data: any,
    userId: string,
    resourceName: string = 'Resource'
  ): Promise<T> => {
    try {
      // Verify ownership first
      await validateOwnership(table, resourceId, userId, resourceName);

      // Update the resource
      await table
        .update()
        .set(data)
        .where(and(eq(table.id, resourceId), eq(table.userId, userId)));

      // Return updated resource
      const [updated] = await table.select().where(eq(table.id, resourceId)).limit(1);
      logger.info('Resource updated', { resourceId, userId, resourceName });
      return updated;
    } catch (error) {
      logger.error('Database update error', { error, resourceId, userId });
      throw error;
    }
  },

  /**
   * Delete resource with error handling
   */
  delete: async (
    table: any,
    resourceId: string,
    userId: string,
    resourceName: string = 'Resource'
  ): Promise<void> => {
    try {
      // Verify ownership first
      await validateOwnership(table, resourceId, userId, resourceName);

      // Delete the resource
      await table
        .delete()
        .where(and(eq(table.id, resourceId), eq(table.userId, userId)));

      logger.info('Resource deleted', { resourceId, userId, resourceName });
    } catch (error) {
      logger.error('Database delete error', { error, resourceId, userId });
      throw error;
    }
  }
};

/**
 * API endpoint wrapper with standard error handling
 */
export function withCrudErrorHandling<T extends any[], R>(
  operation: string,
  handler: (...args: T) => Promise<R>
) {
  return async (...args: T): Promise<R> => {
    try {
      return await handler(...args);
    } catch (error) {
      logger.error(`${operation} failed`, { error, args });
      throw error;
    }
  };
}

/**
 * Standard expense-specific operations
 */
export const expenseOperations = {
  /**
   * Calculate expense totals by category
   */
  calculateCategoryTotals: (expenses: any[]) => {
    const totals: Record<string, number> = {};

    expenses.forEach(expense => {
      const category = expense.category;
      const amount = parseFloat(expense.amount.toString());

      if (!totals[category]) {
        totals[category] = 0;
      }

      // Convert to monthly amount for consistent comparison
      let monthlyAmount = amount;
      switch (expense.frequency) {
        case 'Weekly':
          monthlyAmount = amount * 4.33;
          break;
        case 'Quarterly':
          monthlyAmount = amount / 3;
          break;
        case 'Yearly':
          monthlyAmount = amount / 12;
          break;
        case 'Monthly':
        default:
          monthlyAmount = amount;
          break;
      }

      totals[category] += monthlyAmount;
    });

    return totals;
  },

  /**
   * Validate expense data before database operations
   */
  validateExpenseData: (data: any) => {
    const errors: string[] = [];

    if (!data.name || data.name.trim().length === 0) {
      errors.push('Expense name is required');
    }

    if (!data.amount || data.amount <= 0) {
      errors.push('Amount must be greater than 0');
    }

    if (!data.category) {
      errors.push('Category is required');
    }

    if (!data.frequency) {
      errors.push('Frequency is required');
    }

    if (!data.priority) {
      errors.push('Priority is required');
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  }
};
