/**
 * Base Service Layer
 * Provides common business logic operations for all entities
 * Handles validation, transformation, and coordination between repositories
 */

import { z } from 'zod';
import { H3Event } from 'h3';
import type { IBaseRepository, QueryOptions, PaginatedResult } from '../../repositories/base/BaseRepository';
import { handleApiError, createSuccessResponse, BadRequestError } from '../../utils/validation';
import { logger } from '../../../utils/logger';

/**
 * Standard response format for all services
 */
export interface ServiceResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

/**
 * Pagination parameters
 */
export interface PaginationParams {
  page?: number;
  limit?: number;
}

/**
 * Base service interface that all services must implement
 */
export interface IBaseService<T, CreateInput, UpdateInput, ResponseDto> {
  create(data: CreateInput, userId: string): Promise<ServiceResponse<ResponseDto>>;
  findById(id: string, userId: string): Promise<ServiceResponse<ResponseDto>>;
  findAll(userId: string, options?: QueryOptions): Promise<ServiceResponse<ResponseDto[]>>;
  findPaginated(userId: string, pagination: PaginationParams, options?: QueryOptions): Promise<ServiceResponse<PaginatedResult<ResponseDto>>>;
  update(id: string, data: UpdateInput, userId: string): Promise<ServiceResponse<ResponseDto>>;
  delete(id: string, userId: string): Promise<ServiceResponse<void>>;

  // Business logic methods
  validateBusinessRules?(data: CreateInput | UpdateInput): Promise<void>;
  transformToResponse(entity: T): ResponseDto;
  transformToResponseList(entities: T[]): ResponseDto[];
}

/**
 * Base service class providing common business logic operations
 */
export abstract class BaseService<T, CreateInput, UpdateInput, ResponseDto> implements IBaseService<T, CreateInput, UpdateInput, ResponseDto> {
  protected abstract repository: IBaseRepository<T, CreateInput, UpdateInput>;

  /**
   * Get resource name for logging - can be overridden
   */
  protected getResourceName(): string {
    return 'Resource';
  }

  /**
   * Validate business rules before operations - can be overridden
   */
  protected async validateBusinessRules?(data: CreateInput | UpdateInput): Promise<void>;

  /**
   * Transform entity to response DTO - must be implemented
   */
  abstract transformToResponse(entity: T): ResponseDto;

  /**
   * Transform entity list to response DTO list
   */
  transformToResponseList(entities: T[]): ResponseDto[] {
    return entities.map(entity => this.transformToResponse(entity));
  }

  /**
   * Create new resource with business logic validation
   */
  async create(data: CreateInput, userId: string): Promise<ServiceResponse<ResponseDto>> {
    try {
      // Validate business rules if implemented
      if (this.validateBusinessRules) {
        await this.validateBusinessRules(data);
      }

      // Create resource through repository
      const entity = await this.repository.create({ ...data, userId });

      // Transform to response DTO
      const responseDto = this.transformToResponse(entity);

      logger.info('Service create successful', {
        userId,
        resourceId: (entity as any).id,
        resource: this.getResourceName()
      });

      return {
        success: true,
        data: responseDto,
        message: `${this.getResourceName()} created successfully`
      };
    } catch (error) {
      logger.error('Service create error', { error, userId, resource: this.getResourceName() });
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to create resource'
      };
    }
  }

  /**
   * Find resource by ID
   */
  async findById(id: string, userId: string): Promise<ServiceResponse<ResponseDto>> {
    try {
      const entity = await this.repository.findById(id, userId);
      const responseDto = this.transformToResponse(entity);

      return {
        success: true,
        data: responseDto
      };
    } catch (error) {
      logger.error('Service findById error', { error, id, userId, resource: this.getResourceName() });
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to find resource'
      };
    }
  }

  /**
   * Find all resources for a user
   */
  async findAll(userId: string, options?: QueryOptions): Promise<ServiceResponse<ResponseDto[]>> {
    try {
      const entities = await this.repository.findAll(userId, options);
      const responseDtos = this.transformToResponseList(entities);

      return {
        success: true,
        data: responseDtos
      };
    } catch (error) {
      logger.error('Service findAll error', { error, userId, resource: this.getResourceName() });
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to find resources'
      };
    }
  }

  /**
   * Find resources with pagination
   */
  async findPaginated(
    userId: string,
    pagination: PaginationParams,
    options?: QueryOptions
  ): Promise<ServiceResponse<PaginatedResult<ResponseDto>>> {
    try {
      const page = pagination.page || 1;
      const limit = pagination.limit || 10;

      const result = await this.repository.findPaginated(userId, page, limit, options);

      // Transform entities to response DTOs
      const responseDtos = this.transformToResponseList(result.data);

      return {
        success: true,
        data: {
          data: responseDtos,
          pagination: result.pagination
        }
      };
    } catch (error) {
      logger.error('Service findPaginated error', { error, userId, pagination, resource: this.getResourceName() });
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to find resources'
      };
    }
  }

  /**
   * Update resource with business logic validation
   */
  async update(id: string, data: UpdateInput, userId: string): Promise<ServiceResponse<ResponseDto>> {
    try {
      // Validate business rules if implemented
      if (this.validateBusinessRules) {
        await this.validateBusinessRules(data);
      }

      // Update resource through repository
      const entity = await this.repository.update(id, data, userId);

      // Transform to response DTO
      const responseDto = this.transformToResponse(entity);

      logger.info('Service update successful', {
        userId,
        resourceId: id,
        resource: this.getResourceName()
      });

      return {
        success: true,
        data: responseDto,
        message: `${this.getResourceName()} updated successfully`
      };
    } catch (error) {
      logger.error('Service update error', { error, id, userId, resource: this.getResourceName() });
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to update resource'
      };
    }
  }

  /**
   * Delete resource
   */
  async delete(id: string, userId: string): Promise<ServiceResponse<void>> {
    try {
      await this.repository.delete(id, userId);

      logger.info('Service delete successful', {
        userId,
        resourceId: id,
        resource: this.getResourceName()
      });

      return {
        success: true,
        message: `${this.getResourceName()} deleted successfully`
      };
    } catch (error) {
      logger.error('Service delete error', { error, id, userId, resource: this.getResourceName() });
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to delete resource'
      };
    }
  }

  /**
   * Validate input data using Zod schema
   */
  protected validateInput<T>(data: T, schema: z.ZodSchema<T>): T {
    try {
      return schema.parse(data);
    } catch (error) {
      if (error instanceof z.ZodError) {
        const errorMessages = error.issues.map(issue =>
          `${issue.path.join('.')}: ${issue.message}`
        );
        throw new BadRequestError(`Validation failed: ${errorMessages.join(', ')}`);
      }
      throw new BadRequestError('Invalid input data');
    }
  }

  /**
   * Execute service operation with error handling
   */
  protected async executeServiceOperation<R>(
    operation: () => Promise<R>,
    operationName: string
  ): Promise<ServiceResponse<R>> {
    try {
      const result = await operation();
      return {
        success: true,
        data: result
      };
    } catch (error) {
      logger.error(`Service ${operationName} error`, { error, resource: this.getResourceName() });
      return {
        success: false,
        error: error instanceof Error ? error.message : `Failed to ${operationName}`
      };
    }
  }

  /**
   * Check if resource exists
   */
  async exists(id: string, userId: string): Promise<boolean> {
    try {
      return await this.repository.exists(id, userId);
    } catch (error) {
      logger.error('Service exists error', { error, id, userId, resource: this.getResourceName() });
      return false;
    }
  }

  /**
   * Count resources for a user
   */
  async count(userId: string): Promise<number> {
    try {
      return await this.repository.count(userId);
    } catch (error) {
      logger.error('Service count error', { error, userId, resource: this.getResourceName() });
      return 0;
    }
  }
}
