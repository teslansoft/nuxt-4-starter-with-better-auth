import { z, ZodError } from 'zod';
import { ref, computed } from 'vue';

export interface ValidationResult<T> {
  data: T | null;
  errors: Record<string, string[]>;
  isValid: boolean;
}

export function useValidation<T>(schema: z.ZodSchema<T>) {
  const errors = ref<Record<string, string[]>>({});
  const isValid = computed(() => Object.keys(errors.value).length === 0);

  /**
   * Validate data against the schema
   */
  function validate(data: unknown): ValidationResult<T> {
    try {
      const validatedData = schema.parse(data);
      errors.value = {};
      return {
        data: validatedData,
        errors: {},
        isValid: true,
      };
    } catch (error) {
      if (error instanceof ZodError) {
        const formattedErrors = formatZodErrors(error);
        errors.value = formattedErrors;
        return {
          data: null,
          errors: formattedErrors,
          isValid: false,
        };
      }
      
      // Handle unexpected errors
      errors.value = { general: ['An unexpected validation error occurred'] };
      return {
        data: null,
        errors: errors.value,
        isValid: false,
      };
    }
  }

  /**
   * Validate a specific field
   */
  function validateField(fieldName: string, value: unknown): boolean {
    try {
      // Create a partial schema for the specific field
      const fieldSchema = schema.pick({ [fieldName]: true } as any);
      fieldSchema.parse({ [fieldName]: value });
      
      // Remove field error if validation passes
      if (errors.value[fieldName]) {
        delete errors.value[fieldName];
      }
      
      return true;
    } catch (error) {
      if (error instanceof ZodError) {
        const fieldErrors = formatZodErrors(error);
        errors.value = { ...errors.value, ...fieldErrors };
      }
      return false;
    }
  }

  /**
   * Clear all errors
   */
  function clearErrors() {
    errors.value = {};
  }

  /**
   * Clear errors for a specific field
   */
  function clearFieldError(fieldName: string) {
    if (errors.value[fieldName]) {
      delete errors.value[fieldName];
    }
  }

  /**
   * Get error message for a specific field
   */
  function getFieldError(fieldName: string): string | null {
    const fieldErrors = errors.value[fieldName];
    return fieldErrors && fieldErrors.length > 0 ? fieldErrors[0] : null;
  }

  /**
   * Check if a field has errors
   */
  function hasFieldError(fieldName: string): boolean {
    return !!errors.value[fieldName] && errors.value[fieldName].length > 0;
  }

  /**
   * Get all error messages as a flat array
   */
  function getAllErrors(): string[] {
    return Object.values(errors.value).flat();
  }

  /**
   * Format Zod errors into a more user-friendly structure
   */
  function formatZodErrors(error: ZodError): Record<string, string[]> {
    const formattedErrors: Record<string, string[]> = {};
    
    error.errors.forEach((err) => {
      const path = err.path.join('.');
      if (!formattedErrors[path]) {
        formattedErrors[path] = [];
      }
      formattedErrors[path].push(err.message);
    });
    
    return formattedErrors;
  }

  return {
    errors: readonly(errors),
    isValid,
    validate,
    validateField,
    clearErrors,
    clearFieldError,
    getFieldError,
    hasFieldError,
    getAllErrors,
  };
}

/**
 * Composable for form validation with reactive state
 */
export function useFormValidation<T>(schema: z.ZodSchema<T>, initialData?: Partial<T>) {
  const formData = ref<Partial<T>>(initialData || {});
  const validation = useValidation(schema);
  const isDirty = ref(false);
  const isSubmitting = ref(false);

  /**
   * Update form data and validate
   */
  function updateField<K extends keyof T>(field: K, value: T[K]) {
    formData.value[field] = value;
    isDirty.value = true;
    validation.validateField(field as string, value);
  }

  /**
   * Validate entire form
   */
  function validateForm(): ValidationResult<T> {
    return validation.validate(formData.value);
  }

  /**
   * Reset form to initial state
   */
  function resetForm() {
    formData.value = { ...initialData } || {};
    validation.clearErrors();
    isDirty.value = false;
    isSubmitting.value = false;
  }

  /**
   * Submit form with validation
   */
  async function submitForm(
    onSubmit: (data: T) => Promise<void> | void
  ): Promise<boolean> {
    const result = validateForm();
    
    if (!result.isValid) {
      return false;
    }

    try {
      isSubmitting.value = true;
      await onSubmit(result.data!);
      return true;
    } catch (error) {
      logger.error('Form submission error:', error);
      return false;
    } finally {
      isSubmitting.value = false;
    }
  }

  return {
    formData: readonly(formData),
    isDirty: readonly(isDirty),
    isSubmitting: readonly(isSubmitting),
    ...validation,
    updateField,
    validateForm,
    resetForm,
    submitForm,
  };
}

/**
 * Composable for async validation (e.g., checking if email exists)
 */
export function useAsyncValidation<T>(
  schema: z.ZodSchema<T>,
  asyncValidator?: (data: T) => Promise<Record<string, string[]>>
) {
  const validation = useValidation(schema);
  const isAsyncValidating = ref(false);
  const asyncErrors = ref<Record<string, string[]>>({});

  /**
   * Validate with async checks
   */
  async function validateAsync(data: unknown): Promise<ValidationResult<T>> {
    // First, do synchronous validation
    const syncResult = validation.validate(data);
    
    if (!syncResult.isValid) {
      return syncResult;
    }

    // If async validator is provided, run it
    if (asyncValidator) {
      try {
        isAsyncValidating.value = true;
        const asyncValidationErrors = await asyncValidator(syncResult.data!);
        
        if (Object.keys(asyncValidationErrors).length > 0) {
          asyncErrors.value = asyncValidationErrors;
          return {
            data: null,
            errors: { ...syncResult.errors, ...asyncValidationErrors },
            isValid: false,
          };
        }
        
        asyncErrors.value = {};
        return syncResult;
      } catch (error) {
        logger.error('Async validation error:', error);
        asyncErrors.value = { general: ['Async validation failed'] };
        return {
          data: null,
          errors: { ...syncResult.errors, general: ['Async validation failed'] },
          isValid: false,
        };
      } finally {
        isAsyncValidating.value = false;
      }
    }

    return syncResult;
  }

  return {
    ...validation,
    isAsyncValidating: readonly(isAsyncValidating),
    asyncErrors: readonly(asyncErrors),
    validateAsync,
  };
}
