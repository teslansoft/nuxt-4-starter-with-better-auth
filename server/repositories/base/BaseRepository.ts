/**
 * Base Repository Layer
 * Provides common database operations for all entities
 * Maximizes DRY principles with shared functionality
 */

import { eq, and, desc, asc, SQL, sql } from 'drizzle-orm';
import { NotFoundError } from '../../utils/validation';
import { logger } from '../../../utils/logger';
import { db } from '../../db';

/**
 * Query options for find operations
 */
export interface QueryOptions {
  orderBy?: SQL | SQL[];
  limit?: number;
  offset?: number;
  filters?: Record<string, any>;
}

/**
 * Pagination result
 */
export interface PaginatedResult<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

/**
 * Base repository interface that all repositories must implement
 */
export interface IBaseRepository<T, CreateInput, UpdateInput> {
  findById(id: string, userId: string): Promise<T>;
  findAll(userId: string, options?: QueryOptions): Promise<T[]>;
  findPaginated(userId: string, page: number, limit: number, options?: QueryOptions): Promise<PaginatedResult<T>>;
  create(data: CreateInput & { userId: string }): Promise<T>;
  update(id: string, data: UpdateInput, userId: string): Promise<T>;
  delete(id: string, userId: string): Promise<void>;
  exists(id: string, userId: string): Promise<boolean>;
  count(userId: string, filters?: Record<string, any>): Promise<number>;
}

/**
 * Base repository class providing common database operations
 */
export abstract class BaseRepository<T, CreateInput, UpdateInput> implements IBaseRepository<T, CreateInput, UpdateInput> {
  protected abstract table: any;

  /**
   * Get the table instance - must be implemented by concrete classes
   */
  protected abstract getTable(): any;

  /**
   * Validate that a resource belongs to the user
   */
  protected async validateOwnership(resourceId: string, userId: string): Promise<T> {
    const table = this.getTable();
    const resources = await db
      .select()
      .from(table)
      .where(and(eq(table.id, resourceId), eq(table.userId, userId)))
      .limit(1);

    if (!resources.length) {
      throw new NotFoundError(`${this.getResourceName()} not found or access denied`);
    }

    return resources[0];
  }

  /**
   * Get resource name for error messages - can be overridden
   */
  protected getResourceName(): string {
    return 'Resource';
  }

  /**
   * Find resource by ID with ownership validation
   */
  async findById(id: string, userId: string): Promise<T> {
    try {
      return await this.validateOwnership(id, userId);
    } catch (error) {
      logger.error('Repository findById error', { error, id, userId, resource: this.getResourceName() });
      throw error;
    }
  }

  /**
   * Find all resources for a user
   */
  async findAll(userId: string, options?: QueryOptions): Promise<T[]> {
    try {
      const table = this.getTable();
      let query = db.select().from(table).where(eq(table.userId, userId));

      // Apply ordering
      if (options?.orderBy) {
        query = query.orderBy(options.orderBy);
      }

      // Apply pagination
      if (options?.limit) {
        query = query.limit(options.limit);
      }
      if (options?.offset) {
        query = query.offset(options.offset);
      }

      return await query;
    } catch (error) {
      logger.error('Repository findAll error', { error, userId, resource: this.getResourceName() });
      throw error;
    }
  }

  /**
   * Find resources with pagination
   */
  async findPaginated(userId: string, page: number = 1, limit: number = 10, options?: QueryOptions): Promise<PaginatedResult<T>> {
    try {
      const offset = (page - 1) * limit;
      const table = this.getTable();

      // Get total count
      const totalQuery = db.select({ count: sql<number>`count(*)` }).from(table).where(eq(table.userId, userId));
      const [{ count: total }] = await totalQuery;

      // Get paginated data
      const data = await this.findAll(userId, { ...options, limit, offset });

      return {
        data,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit)
        }
      };
    } catch (error) {
      logger.error('Repository findPaginated error', { error, userId, page, limit, resource: this.getResourceName() });
      throw error;
    }
  }

  /**
   * Create new resource
   */
  async create(data: CreateInput & { userId: string }): Promise<T> {
    try {
      const table = this.getTable();
      const [created] = await db.insert(table).values(data).returning();

      logger.info('Resource created', {
        resourceId: created.id,
        userId: data.userId,
        resource: this.getResourceName()
      });

      return created;
    } catch (error) {
      logger.error('Repository create error', { error, userId: data.userId, resource: this.getResourceName() });
      throw error;
    }
  }

  /**
   * Update resource with ownership validation
   */
  async update(id: string, data: UpdateInput, userId: string): Promise<T> {
    try {
      const table = this.getTable();

      // Verify ownership first
      await this.validateOwnership(id, userId);

      // Update the resource
      await db
        .update(table)
        .set({ ...data, updatedAt: new Date() })
        .where(and(eq(table.id, id), eq(table.userId, userId)));

      // Return updated resource
      const [updated] = await db.select().from(table).where(eq(table.id, id)).limit(1);

      logger.info('Resource updated', { resourceId: id, userId, resource: this.getResourceName() });
      return updated;
    } catch (error) {
      logger.error('Repository update error', { error, id, userId, resource: this.getResourceName() });
      throw error;
    }
  }

  /**
   * Delete resource with ownership validation
   */
  async delete(id: string, userId: string): Promise<void> {
    try {
      const table = this.getTable();

      // Verify ownership first
      await this.validateOwnership(id, userId);

      // Delete the resource
      await db
        .delete(table)
        .where(and(eq(table.id, id), eq(table.userId, userId)));

      logger.info('Resource deleted', { resourceId: id, userId, resource: this.getResourceName() });
    } catch (error) {
      logger.error('Repository delete error', { error, id, userId, resource: this.getResourceName() });
      throw error;
    }
  }

  /**
   * Check if resource exists and belongs to user
   */
  async exists(id: string, userId: string): Promise<boolean> {
    try {
      const table = this.getTable();
      const resources = await db
        .select({ id: table.id })
        .from(table)
        .where(and(eq(table.id, id), eq(table.userId, userId)))
        .limit(1);

      return resources.length > 0;
    } catch (error) {
      logger.error('Repository exists error', { error, id, userId, resource: this.getResourceName() });
      return false;
    }
  }

  /**
   * Count resources for a user
   */
  async count(userId: string, filters?: Record<string, any>): Promise<number> {
    try {
      const table = this.getTable();
      let query = db.select({ count: sql<number>`count(*)` }).from(table).where(eq(table.userId, userId));

      // Apply additional filters if provided
      if (filters) {
        // This would need to be implemented based on specific filter requirements
        // For now, just count all user resources
      }

      const [{ count }] = await query;
      return count;
    } catch (error) {
      logger.error('Repository count error', { error, userId, resource: this.getResourceName() });
      throw error;
    }
  }

  /**
   * Execute raw query with error handling
   */
  protected async executeQuery<R>(operation: () => Promise<R>, operationName: string): Promise<R> {
    try {
      return await operation();
    } catch (error) {
      logger.error(`Repository ${operationName} error`, { error, resource: this.getResourceName() });
      throw error;
    }
  }
}
