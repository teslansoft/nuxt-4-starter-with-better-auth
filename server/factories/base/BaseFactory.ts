/**
 * Base Factory Layer
 * Provides common object creation and transformation patterns
 * Handles conversion between database entities, DTOs, and API responses
 */

import type { BaseEntityDto, BaseCreateInput, BaseUpdateInput } from '../../dto/base/BaseDto';

/**
 * Factory interface for type-safe object creation
 */
export interface IBaseFactory<
  T extends BaseEntityDto,
  CreateInput extends BaseCreateInput,
  UpdateInput extends BaseUpdateInput,
  CreateDto,
  UpdateDto,
  ResponseDto
> {
  /**
   * Create entity from creation DTO
   */
  createEntityFromDto(dto: CreateDto, userId: string): Omit<T, 'id' | 'createdAt' | 'updatedAt'> & { userId: string };

  /**
   * Create entity from update DTO
   */
  createEntityFromUpdateDto(dto: UpdateDto): Partial<Omit<T, 'id' | 'userId' | 'createdAt'>>;

  /**
   * Transform entity to response DTO
   */
  toResponseDto(entity: T): ResponseDto;

  /**
   * Transform entity list to response DTO list
   */
  toResponseDtoList(entities: T[]): ResponseDto[];

  /**
   * Transform partial entity data for updates
   */
  toUpdateEntity(dto: UpdateDto): Partial<T>;
}

/**
 * Base factory class providing common transformation patterns
 */
export abstract class BaseFactory<
  T extends BaseEntityDto,
  CreateInput extends BaseCreateInput,
  UpdateInput extends BaseUpdateInput,
  CreateDto,
  UpdateDto,
  ResponseDto
> implements IBaseFactory<T, CreateInput, UpdateInput, CreateDto, UpdateDto, ResponseDto> {

  /**
   * Get current timestamp - can be overridden for testing
   */
  protected getCurrentTimestamp(): Date {
    return new Date();
  }

  /**
   * Generate UUID - can be overridden for testing
   */
  protected generateId(): string {
    return crypto.randomUUID();
  }

  /**
   * Create entity from creation DTO with common fields
   */
  createEntityFromDto(dto: CreateDto, userId: string): Omit<T, 'id' | 'createdAt' | 'updatedAt'> & { userId: string } {
    const now = this.getCurrentTimestamp();

    return {
      id: this.generateId(),
      userId,
      createdAt: now,
      updatedAt: now,
      ...this.createEntitySpecificFields(dto)
    } as Omit<T, 'id' | 'createdAt' | 'updatedAt'> & { userId: string };
  }

  /**
   * Create entity-specific fields from DTO - must be implemented
   */
  protected abstract createEntitySpecificFields(dto: CreateDto): Partial<Omit<T, 'id' | 'userId' | 'createdAt' | 'updatedAt'>>;

  /**
   * Create entity from update DTO
   */
  createEntityFromUpdateDto(dto: UpdateDto): Partial<Omit<T, 'id' | 'userId' | 'createdAt'>> {
    const updateData: Partial<Omit<T, 'id' | 'userId' | 'createdAt'>> = {};

    // Only include fields that are provided in the DTO
    (Object.keys(dto) as Array<keyof UpdateDto>).forEach(key => {
      if (dto[key] !== undefined) {
        (updateData as any)[key] = dto[key];
      }
    });

    // Always update the updatedAt timestamp
    updateData.updatedAt = this.getCurrentTimestamp();

    return updateData;
  }

  /**
   * Transform entity to response DTO
   */
  toResponseDto(entity: T): ResponseDto {
    return {
      id: entity.id,
      userId: entity.userId,
      createdAt: entity.createdAt,
      updatedAt: entity.updatedAt,
      ...this.toResponseSpecificFields(entity)
    } as ResponseDto;
  }

  /**
   * Transform entity-specific fields to response - must be implemented
   */
  protected abstract toResponseSpecificFields(entity: T): Partial<Omit<ResponseDto, keyof BaseEntityDto>>;

  /**
   * Transform entity list to response DTO list
   */
  toResponseDtoList(entities: T[]): ResponseDto[] {
    return entities.map(entity => this.toResponseDto(entity));
  }

  /**
   * Transform partial entity data for updates
   */
  toUpdateEntity(dto: UpdateDto): Partial<T> {
    const updateData: Partial<T> = {};

    // Only include fields that are provided in the DTO
    (Object.keys(dto) as Array<keyof UpdateDto>).forEach(key => {
      if (dto[key] !== undefined) {
        (updateData as any)[key] = dto[key];
      }
    });

    return updateData;
  }

  /**
   * Helper method to transform DTO fields with validation
   */
  protected transformField<K extends keyof CreateDto, V>(
    dto: CreateDto,
    field: K,
    transformer?: (value: CreateDto[K]) => V,
    defaultValue?: V
  ): V | undefined {
    const value = dto[field];

    if (value === undefined || value === null) {
      return defaultValue;
    }

    return transformer ? transformer(value) : (value as unknown as V);
  }

  /**
   * Helper method to transform optional fields
   */
  protected transformOptionalField<K extends keyof UpdateDto, V>(
    dto: UpdateDto,
    field: K,
    transformer?: (value: UpdateDto[K]) => V
  ): V | undefined {
    const value = dto[field];

    if (value === undefined || value === null) {
      return undefined;
    }

    return transformer ? transformer(value) : (value as unknown as V);
  }

  /**
   * Helper method to handle date transformations
   */
  protected transformDate(dateString?: string | Date): Date | undefined {
    if (!dateString) return undefined;

    if (dateString instanceof Date) return dateString;

    return new Date(dateString);
  }

  /**
   * Helper method to handle numeric transformations
   */
  protected transformNumber(numberString?: string | number): number | undefined {
    if (numberString === undefined || numberString === null || numberString === '') return undefined;

    const num = typeof numberString === 'string' ? parseFloat(numberString) : numberString;

    if (isNaN(num)) return undefined;

    return num;
  }

  /**
   * Helper method to handle string transformations
   */
  protected transformString(value?: string | null): string | undefined {
    if (value === undefined || value === null || value.trim() === '') return undefined;

    return value.trim();
  }

  /**
   * Helper method to handle boolean transformations
   */
  protected transformBoolean(value?: string | boolean): boolean | undefined {
    if (value === undefined || value === null) return undefined;

    if (typeof value === 'boolean') return value;

    if (typeof value === 'string') {
      return value.toLowerCase() === 'true';
    }

    return undefined;
  }

  /**
   * Validate required fields in DTO
   */
  protected validateRequiredFields(dto: CreateDto, requiredFields: (keyof CreateDto)[]): void {
    const missingFields = requiredFields.filter(field => {
      const value = dto[field];
      return value === undefined || value === null || value === '';
    });

    if (missingFields.length > 0) {
      throw new Error(`Missing required fields: ${missingFields.join(', ')}`);
    }
  }

  /**
   * Validate field types and ranges
   */
  protected validateFieldTypes(dto: CreateDto, validations: Record<keyof CreateDto, (value: any) => boolean>): void {
    const invalidFields = Object.entries(validations)
      .filter(([field, validator]) => {
        const value = dto[field as keyof CreateDto];
        return value !== undefined && !(validator as (value: any) => boolean)(value);
      })
      .map(([field]) => field);

    if (invalidFields.length > 0) {
      throw new Error(`Invalid field values: ${invalidFields.join(', ')}`);
    }
  }
}

/**
 * Common factory patterns for different entity types
 */
export const commonFactoryPatterns = {
  /**
   * Simple named entity factory pattern
   */
  namedEntity: {
    createEntitySpecificFields: (dto: { name: string }) => ({
      name: dto.name
    }),
    toResponseSpecificFields: (entity: { name: string }) => ({
      name: entity.name
    })
  },

  /**
   * Amount-based entity factory pattern
   */
  amountEntity: {
    createEntitySpecificFields: (dto: { name: string; amount: number | string }) => ({
      name: dto.name,
      amount: typeof dto.amount === 'number' ? dto.amount.toString() : dto.amount
    }),
    toResponseSpecificFields: (entity: { name: string; amount: string | number }) => ({
      name: entity.name,
      amount: typeof entity.amount === 'string' ? parseFloat(entity.amount) : entity.amount
    })
  },

  /**
   * Dated entity factory pattern
   */
  datedEntity: {
    createEntitySpecificFields: (dto: { name: string; startDate: string | Date; endDate?: string | Date }) => ({
      name: dto.name,
      startDate: dto.startDate instanceof Date ? dto.startDate : new Date(dto.startDate),
      ...(dto.endDate && { endDate: dto.endDate instanceof Date ? dto.endDate : new Date(dto.endDate) })
    }),
    toResponseSpecificFields: (entity: { name: string; startDate: Date; endDate?: Date }) => ({
      name: entity.name,
      startDate: entity.startDate,
      ...(entity.endDate && { endDate: entity.endDate })
    })
  }
};
