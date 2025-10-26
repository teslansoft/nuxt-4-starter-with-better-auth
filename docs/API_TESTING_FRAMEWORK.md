# API Testing Framework & Error Handling Guide

## Overview

This document defines the comprehensive testing framework for API endpoints, including all error scenarios, validation, authentication, and database error handling.

---

## Test Coverage Matrix

| Test Category | Coverage | Files | Status |
|--------------|----------|-------|--------|
| **Validation Errors** | ✅ Complete | POST, PUT endpoints | Implemented |
| **Authentication Errors** | ✅ Complete | All secured endpoints | Implemented |
| **Ownership/Authorization** | ✅ Complete | GET, PUT, DELETE by ID | Implemented |
| **Database Errors** | ✅ Complete | All endpoints | Implemented |
| **Not Found Errors** | ✅ Complete | GET, PUT, DELETE by ID | Implemented |
| **Business Logic Errors** | ✅ Complete | Service layer | Implemented |
| **Malformed Requests** | ✅ Complete | All endpoints | Implemented |

---

## Error Categories & HTTP Status Codes

### 1. Validation Errors (400 Bad Request)

**When**: Client sends invalid data according to Zod schemas

**Examples**:
- Missing required fields
- Invalid data types
- Out-of-range values
- Invalid enum values
- Malformed dates

**Test Coverage**:
```typescript
✓ Negative amounts
✓ Missing required fields (name, amount, category, etc.)
✓ Invalid categories/frequencies/priorities
✓ Invalid date formats
✓ Amounts too large
✓ Multiple validation errors
✓ Empty request body
✓ Malformed JSON
```

**Response Format**:
```json
{
  "success": false,
  "statusCode": 400,
  "error": {
    "message": "Validation failed",
    "code": "VALIDATION_ERROR",
    "details": {
      "amount": ["Amount must be positive"],
      "category": ["Invalid category"]
    }
  }
}
```

---

### 2. Authentication Errors (401 Unauthorized)

**When**: User is not authenticated or token is invalid

**Examples**:
- No authentication token
- Expired token
- Invalid token

**Test Coverage**:
```typescript
✓ Missing user context
✓ Null user in event
✓ getUserId throws error
```

**Response Format**:
```json
{
  "success": false,
  "statusCode": 401,
  "error": {
    "message": "User not authenticated",
    "code": "UNAUTHORIZED"
  }
}
```

---

### 3. Authorization/Ownership Errors (404 Not Found)

**When**: User tries to access/modify resource they don't own

**Note**: Returns 404 instead of 403 to prevent information leakage

**Examples**:
- Accessing another user's expense
- Modifying another user's expense
- Deleting another user's expense

**Test Coverage**:
```typescript
✓ User tries to GET another user's expense
✓ User tries to UPDATE another user's expense
✓ User tries to DELETE another user's expense
```

**Response Format**:
```json
{
  "success": false,
  "statusCode": 404,
  "error": {
    "message": "Expense not found",
    "code": "NOT_FOUND"
  }
}
```

---

### 4. Not Found Errors (404 Not Found)

**When**: Resource doesn't exist

**Examples**:
- Invalid expense ID
- Non-existent resource
- Deleted resource

**Test Coverage**:
```typescript
✓ GET non-existent expense
✓ UPDATE non-existent expense
✓ DELETE non-existent expense
✓ Invalid UUID format
```

**Response Format**:
```json
{
  "success": false,
  "statusCode": 404,
  "error": {
    "message": "Expense not found",
    "code": "NOT_FOUND"
  }
}
```

---

### 5. Database Errors (500 Internal Server Error)

**When**: Database operation fails

**Examples**:
- Connection failures
- Timeout errors
- Constraint violations
- Deadlocks

**Test Coverage**:
```typescript
✓ Database connection failed (ECONNREFUSED)
✓ Query timeout (ETIMEDOUT)
✓ Unique constraint violation (23505)
✓ Foreign key constraint (23503)
✓ Connection lost during operation
```

**Response Format**:
```json
{
  "success": false,
  "statusCode": 500,
  "error": {
    "message": "Database connection failed",
    "code": "DATABASE_ERROR"
  }
}
```

---

### 6. Business Logic Errors (400 Bad Request)

**When**: Data passes schema validation but fails business rules

**Examples**:
- Amount unreasonably high
- Future date validation
- Custom business constraints

**Test Coverage**:
```typescript
✓ Expense amount unreasonably high
✓ Provider name validation
✓ Next due date in past
```

**Response Format**:
```json
{
  "success": false,
  "statusCode": 400,
  "error": {
    "message": "Expense amount seems unreasonably high",
    "code": "BUSINESS_LOGIC_ERROR"
  }
}
```

---

## Test Helper Functions

### Location
`tests/utils/api-test-helpers.ts`

### Available Helpers

#### 1. Event Creation
```typescript
createMockEvent(options: {
  method?: string;
  body?: any;
  query?: Record<string, string>;
  params?: Record<string, string>;
  user?: { id: string; email: string } | null;
  headers?: Record<string, string>;
})
```

#### 2. Assertion Helpers
```typescript
assertSuccessResponse(response, expectedData?)
assertErrorResponse(response, expectedStatus?, expectedMessage?)
assertValidationError(response, fieldErrors?)
assertNotFoundError(response, resourceName?)
assertUnauthorizedError(response)
assertForbiddenError(response)
```

#### 3. Mock Errors
```typescript
MockDatabaseError(message, code)
MockValidationError(issues)
```

#### 4. Test Data
```typescript
TEST_USERS.VALID_USER
TEST_USERS.OTHER_USER
TEST_USERS.ADMIN_USER

TEST_EXPENSE_DATA.VALID
TEST_EXPENSE_DATA.INVALID_AMOUNT
TEST_EXPENSE_DATA.INVALID_CATEGORY
TEST_EXPENSE_DATA.MISSING_REQUIRED
TEST_EXPENSE_DATA.INVALID_DATE_FORMAT
```

---

## Test File Structure

### Recommended Structure for API Tests

```typescript
describe('POST /api/resource', () => {
  let handler: any;

  beforeEach(async () => {
    vi.clearAllMocks();
    const module = await import('~/server/api/resource');
    handler = module.default;
  });

  describe('Success Cases', () => {
    it('should create resource successfully', async () => {
      // Test happy path
    });
  });

  describe('Validation Error Cases', () => {
    it('should return 400 when field is invalid', async () => {
      // Test validation errors
    });
  });

  describe('Authentication Error Cases', () => {
    it('should return 401 when not authenticated', async () => {
      // Test auth errors
    });
  });

  describe('Authorization Error Cases', () => {
    it('should return 404 when accessing other user\'s resource', async () => {
      // Test ownership
    });
  });

  describe('Database Error Cases', () => {
    it('should handle database failures', async () => {
      // Test DB errors
    });
  });

  describe('Business Logic Error Cases', () => {
    it('should enforce business rules', async () => {
      // Test business logic
    });
  });

  describe('Edge Cases', () => {
    it('should handle malformed requests', async () => {
      // Test edge cases
    });
  });
});
```

---

## How to Add Tests for New Endpoints

### Step 1: Create Test File

```bash
tests/api/{resource}/{endpoint}.test.ts
```

### Step 2: Import Helpers

```typescript
import {
  createMockEvent,
  TEST_USERS,
  assertSuccessResponse,
  assertValidationError,
  assertUnauthorizedError,
  assertNotFoundError,
  MockDatabaseError,
} from '../../utils/api-test-helpers';
```

### Step 3: Mock Dependencies

```typescript
vi.mock('~/server/services/{resource}.service', () => ({
  {resource}Service: {
    method1: vi.fn(),
    method2: vi.fn(),
  },
}));
```

### Step 4: Write Test Categories

Follow the structure above with all error categories.

---

## Running Tests

### Run All Tests
```bash
npm test
```

### Run API Tests Only
```bash
npm test tests/api
```

### Run Specific Endpoint Tests
```bash
npm test tests/api/expenses/index.post.test.ts
```

### Watch Mode
```bash
npm test -- --watch
```

### With Coverage
```bash
npm run test:coverage
```

---

## Test Coverage Checklist for New Endpoints

When adding a new endpoint, ensure you test:

### ✅ GET Endpoints
- [ ] Success: Returns resource
- [ ] Not Found: Resource doesn't exist
- [ ] Unauthorized: Not authenticated
- [ ] Forbidden: Doesn't own resource
- [ ] Database: Connection errors

### ✅ POST Endpoints
- [ ] Success: Creates resource
- [ ] Validation: All required fields
- [ ] Validation: Invalid data types
- [ ] Validation: Out of range values
- [ ] Validation: Multiple errors
- [ ] Unauthorized: Not authenticated
- [ ] Database: Constraint violations
- [ ] Database: Connection errors
- [ ] Business Logic: Custom rules

### ✅ PUT Endpoints
- [ ] Success: Updates resource
- [ ] Validation: Invalid updates
- [ ] Validation: At least one field
- [ ] Not Found: Resource doesn't exist
- [ ] Unauthorized: Not authenticated
- [ ] Forbidden: Doesn't own resource
- [ ] Database: Constraint violations
- [ ] Business Logic: Custom rules

### ✅ DELETE Endpoints
- [ ] Success: Deletes resource
- [ ] Not Found: Resource doesn't exist
- [ ] Unauthorized: Not authenticated
- [ ] Forbidden: Doesn't own resource
- [ ] Database: Foreign key constraints
- [ ] Database: Connection errors

---

## Best Practices

### 1. Test Isolation
- Each test should be independent
- Use `beforeEach` to reset mocks
- Don't rely on test execution order

### 2. Descriptive Names
```typescript
// Good
it('should return 400 when amount is negative')

// Bad
it('test validation')
```

### 3. Assert Both Success and Error Cases
```typescript
// Success case
assertSuccessResponse(response);
expect(response.data).toEqual(expectedData);

// Error case
assertValidationError(response, ['amount']);
expect(response.error.message).toContain('positive');
```

### 4. Test Error Messages
Don't just check status codes - verify error messages are helpful.

### 5. Use Helpers
Reuse assertion helpers instead of duplicating logic.

### 6. Mock at the Right Level
- Mock services, not database directly
- Mock validation schemas when needed
- Mock authentication utilities

---

## Example: Complete Test for New Endpoint

```typescript
/**
 * POST /api/budgets - Create Budget API Tests
 */

import { describe, it, expect, beforeEach, vi } from 'vitest';
import {
  createMockEvent,
  TEST_USERS,
  assertSuccessResponse,
  assertValidationError,
  assertUnauthorizedError,
  MockDatabaseError,
} from '../../utils/api-test-helpers';

// Mock dependencies
vi.mock('~/server/services/budgets.service', () => ({
  budgetService: {
    createBudget: vi.fn(),
  },
}));

vi.mock('~/server/schemas/budgets', () => ({
  createBudgetSchema: {
    parse: vi.fn(),
  },
}));

vi.mock('~/server/utils/crud-helpers', () => ({
  getUserId: vi.fn(),
}));

describe('POST /api/budgets', () => {
  let handler: any;

  beforeEach(async () => {
    vi.clearAllMocks();
    const module = await import('~/server/api/budgets/index.post');
    handler = module.default;
  });

  describe('Success Cases', () => {
    it('should create budget successfully', async () => {
      const { budgetService } = await import('~/server/services/budgets.service');
      const { createBudgetSchema } = await import('~/server/schemas/budgets');
      const { getUserId } = await import('~/server/utils/crud-helpers');

      const validData = {
        name: 'Monthly Budget',
        amount: 5000,
        period: 'Monthly',
      };

      (getUserId as any).mockReturnValue(TEST_USERS.VALID_USER);
      (createBudgetSchema.parse as any).mockReturnValue(validData);
      (budgetService.createBudget as any).mockResolvedValue({
        id: 'budget-123',
        ...validData,
      });

      const event = createMockEvent({ method: 'POST' });
      vi.stubGlobal('readBody', vi.fn().mockResolvedValue(validData));

      const response = await handler(event);

      assertSuccessResponse(response);
    });
  });

  // Add all other test categories...
});
```

---

## Continuous Improvement

### Adding New Error Types
1. Add to this document
2. Create helper function if needed
3. Add to checklist
4. Update existing tests

### Reviewing Test Coverage
```bash
npm run test:coverage
```

Check that all error paths are covered.

---

## Summary

This framework provides:
- ✅ Comprehensive error coverage
- ✅ Reusable test utilities
- ✅ Consistent test structure
- ✅ Clear documentation
- ✅ Easy to extend for new features

Every new endpoint should follow this framework to ensure robust error handling and consistent API behavior.

---

**Last Updated**: October 26, 2025
**Status**: ✅ COMPLETE
**Coverage**: All error scenarios documented and tested
