/**
 * Base Controller Layer
 * Provides common HTTP request/response handling for all entities
 * Handles API concerns while delegating business logic to services
 */

import { H3Event } from 'h3';
import type { IBaseService, ServiceResponse, PaginationParams } from '../../services/base/BaseService';
import { handleApiError, createSuccessResponse } from '../../utils/validation';
import { logger } from '../../../utils/logger';

/**
 * Standard API response format
 */
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
  statusCode?: number;
}

/**
 * Query parameters for list operations
 */
export interface ListQueryParams {
  page?: string;
  limit?: string;
  orderBy?: string;
  sort?: 'asc' | 'desc';
}

/**
 * Base controller interface that all controllers must implement
 */
export interface IBaseController<
  T,
  CreateInput,
  UpdateInput,
  CreateDto,
  UpdateDto,
  ResponseDto
> {
  getAll(event: H3Event): Promise<ApiResponse<ResponseDto[]>>;
  getById(event: H3Event): Promise<ApiResponse<ResponseDto>>;
  create(event: H3Event): Promise<ApiResponse<ResponseDto>>;
  update(event: H3Event): Promise<ApiResponse<ResponseDto>>;
  delete(event: H3Event): Promise<ApiResponse<void>>;
}

/**
 * Base controller class providing common HTTP operations
 */
export abstract class BaseController<
  T,
  CreateInput,
  UpdateInput,
  CreateDto,
  UpdateDto,
  ResponseDto
> implements IBaseController<T, CreateInput, UpdateInput, CreateDto, UpdateDto, ResponseDto> {

  protected abstract service: IBaseService<T, CreateInput, UpdateInput, ResponseDto>;
  protected abstract createDtoValidator: any; // ZodSchema<CreateDto>
  protected abstract updateDtoValidator: any; // ZodSchema<UpdateDto>

  /**
   * Get resource name for logging - can be overridden
   */
  protected getResourceName(): string {
    return 'Resource';
  }

  /**
   * Get user ID from authenticated request
   */
  protected getUserId(event: H3Event): string {
    const userId = event.context.user?.id;
    if (!userId) {
      throw new Error('User not authenticated');
    }
    return userId;
  }

  /**
   * Parse pagination parameters from query string
   */
  protected parsePaginationParams(event: H3Event): PaginationParams {
    const query = getQuery(event);

    return {
      page: query.page ? parseInt(query.page as string) : undefined,
      limit: query.limit ? parseInt(query.limit as string) : undefined
    };
  }

  /**
   * Parse list query parameters
   */
  protected parseListQueryParams(event: H3Event): ListQueryParams {
    const query = getQuery(event);

    return {
      page: query.page as string,
      limit: query.limit as string,
      orderBy: query.orderBy as string,
      sort: query.sort as 'asc' | 'desc'
    };
  }

  /**
   * Validate request body against DTO schema
   */
  protected async validateCreateBody(event: H3Event): Promise<CreateDto> {
    try {
      const body = await readBody(event);
      return this.createDtoValidator.parse(body);
    } catch (error) {
      if (error instanceof Error) {
        throw new Error(`Validation failed: ${error.message}`);
      }
      throw new Error('Invalid request body');
    }
  }

  /**
   * Validate request body against update DTO schema
   */
  protected async validateUpdateBody(event: H3Event): Promise<UpdateDto> {
    try {
      const body = await readBody(event);
      return this.updateDtoValidator.parse(body);
    } catch (error) {
      if (error instanceof Error) {
        throw new Error(`Validation failed: ${error.message}`);
      }
      throw new Error('Invalid request body');
    }
  }

  /**
   * Get resource ID from route parameters
   */
  protected getResourceId(event: H3Event): string {
    const params = getRouterParams(event);
    const id = params.id;

    if (!id) {
      throw new Error('Resource ID is required');
    }

    return id;
  }

  /**
   * Handle successful service response
   */
  protected handleServiceSuccess<T>(serviceResponse: ServiceResponse<T>): ApiResponse<T> {
    if (serviceResponse.success && serviceResponse.data !== undefined) {
      return createSuccessResponse(serviceResponse.data, serviceResponse.message);
    } else {
      return {
        success: false,
        error: serviceResponse.error || 'Operation failed',
        statusCode: 500
      };
    }
  }

  /**
   * Handle service error response
   */
  protected handleServiceError(error: any): ApiResponse<any> {
    return handleApiError(error);
  }

  /**
   * Get all resources
   */
  async getAll(event: H3Event): Promise<ApiResponse<ResponseDto[]>> {
    try {
      const userId = this.getUserId(event);
      const queryParams = this.parseListQueryParams(event);

      logger.info('Controller getAll request', {
        userId,
        queryParams,
        resource: this.getResourceName()
      });

      // For now, use simple findAll - can be enhanced with query options later
      const serviceResponse = await this.service.findAll(userId);

      if (serviceResponse.success && serviceResponse.data) {
        return createSuccessResponse(serviceResponse.data, 'Resources retrieved successfully');
      } else {
        return {
          success: false,
          error: serviceResponse.error || 'Failed to retrieve resources',
          statusCode: 500
        };
      }
    } catch (error) {
      logger.error('Controller getAll error', { error, resource: this.getResourceName() });
      return this.handleServiceError(error);
    }
  }

  /**
   * Get resource by ID
   */
  async getById(event: H3Event): Promise<ApiResponse<ResponseDto>> {
    try {
      const userId = this.getUserId(event);
      const id = this.getResourceId(event);

      logger.info('Controller getById request', {
        userId,
        resourceId: id,
        resource: this.getResourceName()
      });

      const serviceResponse = await this.service.findById(id, userId);
      return this.handleServiceSuccess(serviceResponse);
    } catch (error) {
      logger.error('Controller getById error', { error, resource: this.getResourceName() });
      return this.handleServiceError(error);
    }
  }

  /**
   * Create new resource
   */
  async create(event: H3Event): Promise<ApiResponse<ResponseDto>> {
    try {
      const userId = this.getUserId(event);

      // Validate request body
      const dto = await this.validateCreateBody(event);

      logger.info('Controller create request', {
        userId,
        resource: this.getResourceName()
      });

      const serviceResponse = await this.service.create(dto as any, userId);
      return this.handleServiceSuccess(serviceResponse);
    } catch (error) {
      logger.error('Controller create error', { error, resource: this.getResourceName() });
      return this.handleServiceError(error);
    }
  }

  /**
   * Update resource
   */
  async update(event: H3Event): Promise<ApiResponse<ResponseDto>> {
    try {
      const userId = this.getUserId(event);
      const id = this.getResourceId(event);

      // Validate request body
      const dto = await this.validateUpdateBody(event);

      logger.info('Controller update request', {
        userId,
        resourceId: id,
        resource: this.getResourceName()
      });

      const serviceResponse = await this.service.update(id, dto as any, userId);
      return this.handleServiceSuccess(serviceResponse);
    } catch (error) {
      logger.error('Controller update error', { error, resourceId: this.getResourceId(event), resource: this.getResourceName() });
      return this.handleServiceError(error);
    }
  }

  /**
   * Delete resource
   */
  async delete(event: H3Event): Promise<ApiResponse<void>> {
    try {
      const userId = this.getUserId(event);
      const id = this.getResourceId(event);

      logger.info('Controller delete request', {
        userId,
        resourceId: id,
        resource: this.getResourceName()
      });

      const serviceResponse = await this.service.delete(id, userId);

      if (serviceResponse.success) {
        return createSuccessResponse(undefined, serviceResponse.message);
      } else {
        return {
          success: false,
          error: serviceResponse.error || 'Failed to delete resource',
          statusCode: 500
        };
      }
    } catch (error) {
      logger.error('Controller delete error', { error, resourceId: this.getResourceId(event), resource: this.getResourceName() });
      return this.handleServiceError(error);
    }
  }

  /**
   * Execute controller operation with comprehensive error handling
   */
  protected async executeControllerOperation<R>(
    operation: () => Promise<ApiResponse<R>>,
    operationName: string
  ): Promise<ApiResponse<R>> {
    try {
      return await operation();
    } catch (error) {
      logger.error(`Controller ${operationName} error`, { error, resource: this.getResourceName() });
      return this.handleServiceError(error);
    }
  }
}
