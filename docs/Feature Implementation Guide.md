# Feature Implementation Guide - End-to-End

**Purpose**: Step-by-step guide to implement any feature following Nuxt Project Governance  
**Reference**: [Nuxt Project Governance & Architecture](./NUXT_GOVERNANCE.md)  
**Version**: 1.0

---

## Quick Start Checklist

Before implementing ANY feature, ensure:

- [ ] Read the [Governance Document](./NUXT_GOVERNANCE.md)
- [ ] Understand the domain layer architecture
- [ ] TypeScript strict mode enabled
- [ ] Test suite configured
- [ ] Logger utility exists

---

## Feature Implementation Process

### Phase 1: Planning & Design (15-30 min)

#### 1.1 Define Requirements

**Checklist**:
- [ ] What data does this feature need?
- [ ] What calculations/business logic are required?
- [ ] What user interactions are involved?
- [ ] What are the edge cases?

**Output**: Requirements document or user story

---

#### 1.2 Design Data Model

**Create TypeScript interfaces FIRST**:

```typescript
// types/[domain].ts
export interface MyFeature {
  id: string;
  name: string;
  amount: number;
  createdAt: string;
  // ... all required fields
}

export interface MyFeatureCreateInput {
  name: string;
  amount: number;
}

export interface MyFeatureUpdateInput extends Partial<MyFeatureCreateInput> {
  id: string;
}
```

**Checklist**:
- [ ] All types defined in `/types` directory
- [ ] No `any` types
- [ ] Include input/output types for API
- [ ] Export all types

**Estimated Time**: 15 min

---

### Phase 2: Domain Layer - Business Logic (30-60 min)

#### 2.1 Create Domain Functions

**Location**: `utils/domain/[feature]/calculations.ts`

```typescript
// utils/domain/myfeature/calculations.ts

/**
 * Calculate total amount with tax
 *
 * @param amount - Base amount
 * @param taxRate - Tax rate as percentage (e.g., 5 for 5%)
 * @returns Total amount including tax
 *
 * @example
 * ```typescript
 * calculateTotalWithTax(100, 5)
 * // Returns: 105
 * ```
 */
export function calculateTotalWithTax(
  amount: number,
  taxRate: number
): number {
  if (amount <= 0 || taxRate < 0) return amount;
  return amount * (1 + taxRate / 100);
}

/**
 * Validate feature data
 */
export function validateFeatureData(
  data: MyFeatureCreateInput
): { valid: boolean; errors: string[] } {
  const errors: string[] = [];
  
  if (!data.name || data.name.trim().length === 0) {
    errors.push('Name is required');
  }
  
  if (data.amount <= 0) {
    errors.push('Amount must be positive');
  }
  
  return {
    valid: errors.length === 0,
    errors,
  };
}
```

**Checklist**:
- [ ] All business logic in domain functions
- [ ] Pure functions (no side effects)
- [ ] JSDoc comments for all functions
- [ ] Named constants for magic numbers
- [ ] Proper error handling

**Barrel Export**:
```typescript
// utils/domain/myfeature/index.ts
export * from './calculations';
export * from './validators';

// utils/domain/index.ts
export * from './myfeature';
```

**Estimated Time**: 30-45 min

---

#### 2.2 Write Domain Tests (100% Coverage Required)

**Location**: `tests/utils/domain/myfeature/calculations.test.ts`

```typescript
import { describe, it, expect } from 'vitest';
import { calculateTotalWithTax, validateFeatureData } from '~/utils/domain';

describe('calculateTotalWithTax', () => {
  it('should calculate total with tax correctly', () => {
    expect(calculateTotalWithTax(100, 5)).toBe(105);
  });

  it('should handle zero amount', () => {
    expect(calculateTotalWithTax(0, 5)).toBe(0);
  });

  it('should handle negative amount', () => {
    expect(calculateTotalWithTax(-100, 5)).toBe(-100);
  });

  it('should handle zero tax rate', () => {
    expect(calculateTotalWithTax(100, 0)).toBe(100);
  });
});

describe('validateFeatureData', () => {
  it('should validate correct data', () => {
    const result = validateFeatureData({ name: 'Test', amount: 100 });
    expect(result.valid).toBe(true);
    expect(result.errors).toHaveLength(0);
  });

  it('should reject empty name', () => {
    const result = validateFeatureData({ name: '', amount: 100 });
    expect(result.valid).toBe(false);
    expect(result.errors).toContain('Name is required');
  });

  it('should reject negative amount', () => {
    const result = validateFeatureData({ name: 'Test', amount: -10 });
    expect(result.valid).toBe(false);
    expect(result.errors).toContain('Amount must be positive');
  });
});
```

**Run Tests**:
```bash
npm run test utils/domain/myfeature
npm run test:coverage utils/domain/myfeature
```

**Checklist**:
- [ ] 100% coverage for domain functions
- [ ] Test happy path
- [ ] Test edge cases (zero, negative, empty, null)
- [ ] Test error conditions
- [ ] All tests pass

**Estimated Time**: 45 min - 1 hour

---

### Phase 3: Database Layer (30-45 min)

#### 3.1 Create Database Schema

**Location**: `server/database/schema/[feature].ts`

```typescript
import { pgTable, serial, varchar, decimal, timestamp } from 'drizzle-orm/pg-core';

export const myFeatures = pgTable('my_features', {
  id: serial('id').primaryKey(),
  name: varchar('name', { length: 255 }).notNull(),
  amount: decimal('amount', { precision: 10, scale: 2 }).notNull(),
  userId: varchar('user_id', { length: 255 }).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});
```

**Generate Migration**:
```bash
npm run db:generate
npm run db:push
```

**Checklist**:
- [ ] Schema defined with Drizzle ORM
- [ ] All fields have proper types
- [ ] Required fields marked `.notNull()`
- [ ] Timestamps included
- [ ] Foreign keys defined
- [ ] Migration generated and pushed

**Estimated Time**: 30 min

---

#### 3.2 Create Server Service

**Location**: `server/services/myfeature-service.ts`

```typescript
import { eq, and } from 'drizzle-orm';
import type { MyFeature, MyFeatureCreateInput } from '~/types/myfeature';
import { calculateTotalWithTax } from '~/utils/domain';
import { logger } from '~/utils/logger';

export class MyFeatureService {
  /**
   * Get all features for a user
   */
  static async getAllByUser(userId: string): Promise<MyFeature[]> {
    try {
      const db = useDatabase();
      const results = await db
        .select()
        .from(myFeatures)
        .where(eq(myFeatures.userId, userId));
      
      return results as MyFeature[];
    } catch (error) {
      logger.error('Failed to fetch features', error);
      throw error;
    }
  }

  /**
   * Create new feature
   */
  static async create(
    userId: string,
    data: MyFeatureCreateInput
  ): Promise<MyFeature> {
    try {
      const db = useDatabase();
      
      // Use domain function for calculation
      const total = calculateTotalWithTax(data.amount, 5);
      
      const [result] = await db
        .insert(myFeatures)
        .values({
          ...data,
          userId,
          amount: total.toString(),
        })
        .returning();
      
      return result as MyFeature;
    } catch (error) {
      logger.error('Failed to create feature', error);
      throw error;
    }
  }

  /**
   * Delete feature
   */
  static async delete(id: number, userId: string): Promise<void> {
    try {
      const db = useDatabase();
      await db
        .delete(myFeatures)
        .where(and(
          eq(myFeatures.id, id),
          eq(myFeatures.userId, userId)
        ));
    } catch (error) {
      logger.error('Failed to delete feature', error);
      throw error;
    }
  }
}
```

**Checklist**:
- [ ] Service class with static methods
- [ ] Uses domain functions for business logic
- [ ] Uses logger (not console.log)
- [ ] Proper error handling
- [ ] Type-safe database queries
- [ ] User authorization checks

**Estimated Time**: 45 min

---

### Phase 4: API Layer (30-45 min)

#### 4.1 Create API Routes

**Location**: `server/api/myfeatures/index.get.ts`

```typescript
import { MyFeatureService } from '~/server/services/myfeature-service';

export default defineEventHandler(async (event) => {
  try {
    // Get authenticated user
    const session = await requireUserSession(event);
    const userId = session.user.id;

    const features = await MyFeatureService.getAllByUser(userId);

    return {
      success: true,
      data: { features },
    };
  } catch (error: any) {
    logger.error('GET /api/myfeatures failed', error);
    
    throw createError({
      statusCode: error.statusCode || 500,
      message: error.message || 'Failed to fetch features',
    });
  }
});
```

**Location**: `server/api/myfeatures/index.post.ts`

```typescript
import { MyFeatureService } from '~/server/services/myfeature-service';
import { validateFeatureData } from '~/utils/domain';
import type { MyFeatureCreateInput } from '~/types/myfeature';

export default defineEventHandler(async (event) => {
  try {
    const session = await requireUserSession(event);
    const userId = session.user.id;

    const body = await readBody<MyFeatureCreateInput>(event);

    // Validate using domain function
    const validation = validateFeatureData(body);
    if (!validation.valid) {
      throw createError({
        statusCode: 400,
        message: validation.errors.join(', '),
      });
    }

    const feature = await MyFeatureService.create(userId, body);

    return {
      success: true,
      data: { feature },
    };
  } catch (error: any) {
    logger.error('POST /api/myfeatures failed', error);
    
    throw createError({
      statusCode: error.statusCode || 500,
      message: error.message || 'Failed to create feature',
    });
  }
});
```

**Checklist**:
- [ ] Authentication check (requireUserSession)
- [ ] Input validation using domain functions
- [ ] Service layer for business logic
- [ ] Consistent response format
- [ ] Proper error handling
- [ ] Logger usage

**Estimated Time**: 30-45 min

---

### Phase 5: Store Layer - State Management (45 min - 1 hour)

#### 5.1 Create Pinia Store (Composition API)

**Location**: `stores/myfeature.ts`

```typescript
import { defineStore } from 'pinia';
import { ref, computed, readonly } from 'vue';
import type { MyFeature } from '~/types/myfeature';
import { useApiError } from '~/composables/useApiError';
import { logger } from '~/utils/logger';
import { calculateTotalWithTax } from '~/utils/domain';

export const useMyFeatureStore = defineStore('myfeature', () => {
  // ============================================
  // STATE
  // ============================================
  const features = ref<MyFeature[]>([]);
  const loading = ref(false);
  const error = ref<string | null>(null);

  // ============================================
  // COMPUTED (Use domain functions)
  // ============================================
  const totalAmount = computed(() => {
    return features.value.reduce((sum, f) => sum + Number(f.amount), 0);
  });

  const featureCount = computed(() => features.value.length);

  // ============================================
  // ACTIONS
  // ============================================
  const { handleApiError } = useApiError();

  const fetchFeatures = async () => {
    loading.value = true;
    error.value = null;

    try {
      const response = await $fetch('/api/myfeatures');
      features.value = response.data.features;
    } catch (err: any) {
      handleApiError(err, error, 'Failed to fetch features');
    } finally {
      loading.value = false;
    }
  };

  const createFeature = async (data: MyFeatureCreateInput) => {
    loading.value = true;
    error.value = null;

    try {
      const response = await $fetch('/api/myfeatures', {
        method: 'POST',
        body: data,
      });
      
      features.value.push(response.data.feature);
      logger.debug('Feature created successfully', response.data.feature);
    } catch (err: any) {
      handleApiError(err, error, 'Failed to create feature');
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const deleteFeature = async (id: number) => {
    loading.value = true;
    error.value = null;

    try {
      await $fetch(`/api/myfeatures/${id}`, { method: 'DELETE' });
      features.value = features.value.filter(f => f.id !== id);
      logger.debug('Feature deleted successfully', id);
    } catch (err: any) {
      handleApiError(err, error, 'Failed to delete feature');
      throw err;
    } finally {
      loading.value = false;
    }
  };

  return {
    // State (readonly)
    features: readonly(features),
    loading: readonly(loading),
    error: readonly(error),

    // Computed
    totalAmount,
    featureCount,

    // Actions
    fetchFeatures,
    createFeature,
    deleteFeature,
  };
});
```

**Checklist**:
- [ ] Composition API (not Options API)
- [ ] State is readonly for external access
- [ ] Uses useApiError composable
- [ ] Uses logger (not console)
- [ ] Computed properties use domain functions
- [ ] No business logic in store (delegate to domain)

**Estimated Time**: 45 min - 1 hour

---

### Phase 6: UI Components (1-2 hours)

#### 6.1 Create Domain Components

**Location**: `components/myfeature/MyFeatureCard.vue`

```vue
<script setup lang="ts">
import type { MyFeature } from '~/types/myfeature';
import { formatCurrency } from '~/utils/formatters';
import { calculateTotalWithTax } from '~/utils/domain';

interface Props {
  feature: MyFeature;
}

interface Emits {
  (e: 'delete', id: number): void;
  (e: 'edit', feature: MyFeature): void;
}

const props = defineProps<Props>();
const emit = defineEmits<Emits>();

// Use domain function for calculations
const displayTotal = computed(() => 
  calculateTotalWithTax(Number(props.feature.amount), 5)
);
</script>

<template>
  <div class="border rounded-lg p-4">
    <h3 class="text-lg font-semibold">{{ feature.name }}</h3>
    <p class="text-gray-600">
      {{ formatCurrency(displayTotal) }}
    </p>
    <div class="mt-4 flex gap-2">
      <button @click="emit('edit', feature)" class="btn-secondary">
        Edit
      </button>
      <button @click="emit('delete', feature.id)" class="btn-danger">
        Delete
      </button>
    </div>
  </div>
</template>
```

**Checklist**:
- [ ] Component < 300 lines
- [ ] Props and emits typed
- [ ] Uses domain functions for calculations
- [ ] Uses formatters from utils
- [ ] No inline business logic
- [ ] Proper event handling

**Estimated Time**: 30-45 min

---

#### 6.2 Create Form Component

**Location**: `components/myfeature/MyFeatureForm.vue`

```vue
<script setup lang="ts">
import type { MyFeatureCreateInput } from '~/types/myfeature';
import { validateFeatureData } from '~/utils/domain';

interface Props {
  initialData?: MyFeatureCreateInput;
}

interface Emits {
  (e: 'submit', data: MyFeatureCreateInput): void;
  (e: 'cancel'): void;
}

const props = defineProps<Props>();
const emit = defineEmits<Emits>();

const formData = ref<MyFeatureCreateInput>({
  name: props.initialData?.name || '',
  amount: props.initialData?.amount || 0,
});

const errors = ref<string[]>([]);

const handleSubmit = () => {
  // Validate using domain function
  const validation = validateFeatureData(formData.value);
  
  if (!validation.valid) {
    errors.value = validation.errors;
    return;
  }

  errors.value = [];
  emit('submit', formData.value);
};
</script>

<template>
  <form @submit.prevent="handleSubmit" class="space-y-4">
    <div v-if="errors.length > 0" class="alert-error">
      <ul>
        <li v-for="error in errors" :key="error">{{ error }}</li>
      </ul>
    </div>

    <div>
      <label>Name</label>
      <input 
        v-model="formData.name" 
        type="text" 
        class="input"
      />
    </div>

    <div>
      <label>Amount</label>
      <input 
        v-model.number="formData.amount" 
        type="number" 
        step="0.01"
        class="input"
      />
    </div>

    <div class="flex gap-2">
      <button type="submit" class="btn-primary">Submit</button>
      <button type="button" @click="emit('cancel')" class="btn-secondary">
        Cancel
      </button>
    </div>
  </form>
</template>
```

**Checklist**:
- [ ] Client-side validation using domain functions
- [ ] Proper v-model bindings
- [ ] Error display
- [ ] Emit events (don't call store directly)

**Estimated Time**: 30-45 min

---

#### 6.3 Create Modal Component

**Location**: `components/myfeature/MyFeatureCreateModal.vue`

```vue
<script setup lang="ts">
import { useMyFeatureStore } from '~/stores/myfeature';
import { useModal } from '~/composables/useModal';
import type { MyFeatureCreateInput } from '~/types/myfeature';

const featureStore = useMyFeatureStore();
const { isOpen, close } = useModal();

const handleSubmit = async (data: MyFeatureCreateInput) => {
  try {
    await featureStore.createFeature(data);
    close();
  } catch (error) {
    // Error already handled by store
  }
};
</script>

<template>
  <UiModal :open="isOpen" @close="close">
    <template #title>Create New Feature</template>
    
    <MyFeatureForm 
      @submit="handleSubmit" 
      @cancel="close"
    />
    
    <div v-if="featureStore.error" class="alert-error mt-4">
      {{ featureStore.error }}
    </div>
  </UiModal>
</template>
```

**Estimated Time**: 20 min

---

### Phase 7: Page Integration (30-45 min)

#### 7.1 Create Feature Page

**Location**: `pages/myfeatures/index.vue`

```vue
<script setup lang="ts">
import { useMyFeatureStore } from '~/stores/myfeature';
import { storeToRefs } from 'pinia';

const featureStore = useMyFeatureStore();
const { features, loading, error } = storeToRefs(featureStore);

const showCreateModal = ref(false);

onMounted(() => {
  featureStore.fetchFeatures();
});

const handleDelete = async (id: number) => {
  const { confirm } = useConfirm();
  
  const confirmed = await confirm({
    title: 'Delete Feature',
    message: 'Are you sure you want to delete this feature?',
  });

  if (confirmed) {
    await featureStore.deleteFeature(id);
  }
};
</script>

<template>
  <div class="container mx-auto p-6">
    <div class="flex justify-between items-center mb-6">
      <h1 class="text-3xl font-bold">My Features</h1>
      <button @click="showCreateModal = true" class="btn-primary">
        Add Feature
      </button>
    </div>

    <div v-if="loading" class="flex justify-center">
      <UiLoadingSpinner />
    </div>

    <div v-else-if="error" class="alert-error">
      {{ error }}
    </div>

    <div v-else-if="features.length === 0">
      <UiEmptyState
        title="No features yet"
        description="Get started by creating your first feature"
        action-label="Add Feature"
        @action="showCreateModal = true"
      />
    </div>

    <div v-else class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      <MyFeatureCard
        v-for="feature in features"
        :key="feature.id"
        :feature="feature"
        @delete="handleDelete"
      />
    </div>

    <MyFeatureCreateModal 
      v-if="showCreateModal"
      @close="showCreateModal = false"
    />
  </div>
</template>
```

**Checklist**:
- [ ] Page < 400 lines
- [ ] Uses store for state
- [ ] Handles loading/error states
- [ ] Uses UI components (UiEmptyState, UiLoadingSpinner)
- [ ] Uses composables (useConfirm)
- [ ] Proper lifecycle (onMounted)

**Estimated Time**: 30-45 min

---

### Phase 8: Testing (2-3 hours)

#### 8.1 Unit Tests - Store

**Location**: `tests/stores/myfeature.test.ts`

```typescript
import { setActivePinia, createPinia } from 'pinia';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { useMyFeatureStore } from '~/stores/myfeature';

describe('useMyFeatureStore', () => {
  beforeEach(() => {
    setActivePinia(createPinia());
    
    // Mock $fetch
    global.$fetch = vi.fn();
  });

  it('should fetch features', async () => {
    const mockFeatures = [
      { id: 1, name: 'Test', amount: 100 },
    ];
    
    vi.mocked($fetch).mockResolvedValue({
      success: true,
      data: { features: mockFeatures },
    });

    const store = useMyFeatureStore();
    await store.fetchFeatures();

    expect(store.features).toEqual(mockFeatures);
    expect(store.loading).toBe(false);
    expect(store.error).toBeNull();
  });

  it('should handle fetch error', async () => {
    vi.mocked($fetch).mockRejectedValue({
      data: { error: { message: 'Failed' } },
    });

    const store = useMyFeatureStore();
    await store.fetchFeatures();

    expect(store.error).toBe('Failed');
  });

  it('should create feature', async () => {
    const newFeature = { id: 2, name: 'New', amount: 200 };
    
    vi.mocked($fetch).mockResolvedValue({
      success: true,
      data: { feature: newFeature },
    });

    const store = useMyFeatureStore();
    await store.createFeature({ name: 'New', amount: 200 });

    expect(store.features).toContainEqual(newFeature);
  });
});
```

**Estimated Time**: 1 hour

---

#### 8.2 Component Tests

**Location**: `tests/components/myfeature/MyFeatureCard.test.ts`

```typescript
import { describe, it, expect } from 'vitest';
import { mount } from '@vue/test-utils';
import MyFeatureCard from '~/components/myfeature/MyFeatureCard.vue';

describe('MyFeatureCard', () => {
  it('should render feature data', () => {
    const feature = {
      id: 1,
      name: 'Test Feature',
      amount: 100,
    };

    const wrapper = mount(MyFeatureCard, {
      props: { feature },
    });

    expect(wrapper.text()).toContain('Test Feature');
    expect(wrapper.text()).toContain('$105.00'); // With 5% tax
  });

  it('should emit delete event', async () => {
    const feature = { id: 1, name: 'Test', amount: 100 };
    const wrapper = mount(MyFeatureCard, {
      props: { feature },
    });

    await wrapper.find('button').trigger('click');
    
    expect(wrapper.emitted('delete')).toBeTruthy();
    expect(wrapper.emitted('delete')?.[0]).toEqual([1]);
  });
});
```

**Estimated Time**: 1 hour

---

#### 8.3 Integration Tests

**Location**: `tests/integration/myfeature.test.ts`

```typescript
import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { setup, $fetch } from '@nuxt/test-utils';

describe('MyFeature Integration', () => {
  beforeAll(async () => {
    await setup();
  });

  it('should create and fetch feature', async () => {
    // Create
    const createResponse = await $fetch('/api/myfeatures', {
      method: 'POST',
      body: { name: 'Test', amount: 100 },
    });

    expect(createResponse.success).toBe(true);
    expect(createResponse.data.feature.name).toBe('Test');

    // Fetch
    const fetchResponse = await $fetch('/api/myfeatures');
    
    expect(fetchResponse.success).toBe(true);
    expect(fetchResponse.data.features.length).toBeGreaterThan(0);
  });
});
```

**Estimated Time**: 30-45 min

---

#### 8.4 Manual Testing Checklist

**UI Testing**:
- [ ] Page loads without errors
- [ ] Create modal opens
- [ ] Form validation works
- [ ] Feature is created successfully
- [ ] Features list displays correctly
- [ ] Edit feature works
- [ ] Delete confirmation shows
- [ ] Feature is deleted successfully
- [ ] Empty state displays when no features
- [ ] Loading states display correctly
- [ ] Error states display correctly

**Edge Cases**:
- [ ] Network error handling
- [ ] Validation errors display
- [ ] Duplicate name handling
- [ ] Large numbers display correctly
- [ ] Special characters in names

**Responsive Testing**:
- [ ] Works on mobile (< 640px)
- [ ] Works on tablet (640px - 1024px)
- [ ] Works on desktop (> 1024px)

**Browser Testing**:
- [ ] Chrome
- [ ] Firefox
- [ ] Safari
- [ ] Edge

**Estimated Time**: 30-45 min

---

### Phase 9: Finalization (30 min)

#### 9.1 Pre-Commit Checklist

```bash
# Type check
npm run type-check

# Run all tests
npm run test

# Run linter
npm run lint

# Build check
npm run build

# Code coverage check
npm run test:coverage
```

**Checklist**:
- [ ] All tests pass
- [ ] 90%+ test coverage
- [ ] Zero TypeScript errors
- [ ] Zero linter errors
- [ ] Build succeeds
- [ ] No console.log statements
- [ ] No `any` types
- [ ] All functions have JSDoc

**Estimated Time**: 15 min

---

#### 9.2 Documentation

**Update README or create feature doc**:

```markdown
## My Feature

### Overview
Brief description of the feature.

### Usage
How to use the feature in the UI.

### API Endpoints
- `GET /api/myfeatures` - Fetch all features
- `POST /api/myfeatures` - Create feature
- `DELETE /api/myfeatures/:id` - Delete feature

### Domain Functions
- `calculateTotalWithTax(amount, taxRate)` - Calculate total with tax
- `validateFeatureData(data)` - Validate feature input

### Testing
Run tests: `npm run test tests/utils/domain/myfeature`
```

**Estimated Time**: 15 min

---

## Summary - Time Estimates

| Phase | Task | Time |
|-------|------|------|
| 1 | Planning & Design | 15-30 min |
| 2 | Domain Layer + Tests | 1.5-2 hours |
| 3 | Database Layer | 30-45 min |
| 4 | API Layer | 30-45 min |
| 5 | Store Layer | 45 min - 1 hour |
| 6 | UI Components | 1-2 hours |
| 7 | Page Integration | 30-45 min |
| 8 | Testing (all types) | 2-3 hours |
| 9 | Finalization & Docs | 30 min |
| **TOTAL** | **7-10 hours** |

---

## Quality Gates

**Cannot proceed to next phase without**:

âœ… Phase 2: 100% test coverage for domain functions  
âœ… Phase 5: Store uses domain functions (no business logic)  
âœ… Phase 6: Components < 300 lines each  
âœ… Phase 8: All tests pass, 90%+ overall coverage  
âœ… Phase 9: Zero TypeScript/linter errors, build succeeds

---

## Common Pitfalls to Avoid

| ❌ Anti-Pattern | âœ… Correct Approach |
|----------------|---------------------|
| Business logic in components | Extract to domain functions |
| Business logic in stores | Delegate to domain layer |
| Inline calculations | Use domain functions |
| `console.log` for debugging | Use `logger.debug()` |
| `catch (err: any)` | Use `ApiError` type + composable |
| Duplicate formatters | Import from utils/formatters |
| Large components (500+ lines) | Extract smaller components |
| Native `confirm()` dialogs | Use `useConfirm` composable |
| Options API stores | Use Composition API |
| Direct DOM manipulation | Use Vue refs and directives |

---

## Quick Reference: File Organization

### For Each Feature, Create:

```
📁 Feature: "MyFeature"

Server Side:
├── server/database/schema/myfeature.ts
├── server/services/myfeature-service.ts
└── server/api/myfeatures/
    ├── index.get.ts
    ├── index.post.ts
    ├── [id].get.ts
    ├── [id].put.ts
    └── [id].delete.ts

Client Side:
├── types/myfeature.ts
├── utils/domain/myfeature/
│   ├── calculations.ts
│   ├── validators.ts
│   └── index.ts
├── stores/myfeature.ts
├── components/myfeature/
│   ├── MyFeatureCard.vue
│   ├── MyFeatureForm.vue
│   ├── MyFeatureList.vue
│   └── MyFeatureCreateModal.vue
└── pages/myfeatures/
    ├── index.vue
    └── [id].vue

Tests:
├── tests/utils/domain/myfeature/
│   └── calculations.test.ts
├── tests/stores/
│   └── myfeature.test.ts
├── tests/components/myfeature/
│   ├── MyFeatureCard.test.ts
│   └── MyFeatureForm.test.ts
└── tests/integration/
    └── myfeature.test.ts
```

---

## Example: Real-World Feature Implementation

### Scenario: Implement "Goals" Feature

User wants to set financial goals and track progress.

---

#### Step 1: Define Requirements (10 min)

**User Story**:
```
As a user, I want to create financial goals with target amounts
and deadlines, so I can track my progress toward financial independence.
```

**Requirements**:
- Create/edit/delete goals
- Set target amount and deadline
- Track current progress
- Calculate completion percentage
- Display time remaining

---

#### Step 2: Create Types (10 min)

```typescript
// types/goal.ts
export interface Goal {
  id: number;
  userId: string;
  name: string;
  targetAmount: number;
  currentAmount: number;
  deadline: string;
  category: GoalCategory;
  createdAt: string;
  updatedAt: string;
}

export enum GoalCategory {
  EMERGENCY_FUND = 'Emergency Fund',
  RETIREMENT = 'Retirement',
  INVESTMENT = 'Investment',
  DEBT_PAYOFF = 'Debt Payoff',
  OTHER = 'Other',
}

export interface GoalCreateInput {
  name: string;
  targetAmount: number;
  currentAmount?: number;
  deadline: string;
  category: GoalCategory;
}

export interface GoalUpdateInput extends Partial<GoalCreateInput> {
  id: number;
}
```

---

#### Step 3: Domain Functions (45 min)

```typescript
// utils/domain/goals/calculations.ts

/**
 * Calculate goal completion percentage
 */
export function calculateGoalProgress(
  currentAmount: number,
  targetAmount: number
): number {
  if (targetAmount <= 0) return 0;
  const progress = (currentAmount / targetAmount) * 100;
  return Math.min(progress, 100); // Cap at 100%
}

/**
 * Calculate days remaining until deadline
 */
export function calculateDaysRemaining(deadline: string): number {
  const today = new Date();
  const deadlineDate = new Date(deadline);
  const diffTime = deadlineDate.getTime() - today.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return Math.max(diffDays, 0); // Don't return negative
}

/**
 * Calculate required monthly savings to reach goal
 */
export function calculateRequiredMonthlySavings(
  currentAmount: number,
  targetAmount: number,
  deadline: string
): number {
  const remaining = targetAmount - currentAmount;
  if (remaining <= 0) return 0;

  const daysRemaining = calculateDaysRemaining(deadline);
  if (daysRemaining <= 0) return 0;

  const monthsRemaining = daysRemaining / 30;
  return remaining / monthsRemaining;
}

/**
 * Determine goal status based on progress and deadline
 */
export function getGoalStatus(
  currentAmount: number,
  targetAmount: number,
  deadline: string
): 'completed' | 'on-track' | 'at-risk' | 'overdue' {
  const progress = calculateGoalProgress(currentAmount, targetAmount);
  const daysRemaining = calculateDaysRemaining(deadline);

  if (progress >= 100) return 'completed';
  if (daysRemaining <= 0) return 'overdue';

  // Calculate expected progress based on time elapsed
  const deadlineDate = new Date(deadline);
  const createdDate = new Date(); // Simplified - should be actual creation date
  const totalDays = 365; // Simplified
  const daysElapsed = totalDays - daysRemaining;
  const expectedProgress = (daysElapsed / totalDays) * 100;

  if (progress >= expectedProgress * 0.9) return 'on-track';
  return 'at-risk';
}

// utils/domain/goals/validators.ts

export function validateGoalData(
  data: GoalCreateInput
): { valid: boolean; errors: string[] } {
  const errors: string[] = [];

  if (!data.name || data.name.trim().length === 0) {
    errors.push('Goal name is required');
  }

  if (data.name && data.name.length > 100) {
    errors.push('Goal name must be less than 100 characters');
  }

  if (data.targetAmount <= 0) {
    errors.push('Target amount must be positive');
  }

  if (data.currentAmount && data.currentAmount < 0) {
    errors.push('Current amount cannot be negative');
  }

  if (data.currentAmount && data.currentAmount > data.targetAmount) {
    errors.push('Current amount cannot exceed target amount');
  }

  const deadline = new Date(data.deadline);
  const today = new Date();
  if (deadline < today) {
    errors.push('Deadline must be in the future');
  }

  if (!Object.values(GoalCategory).includes(data.category)) {
    errors.push('Invalid goal category');
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}
```

**Write Tests** (30 min):
```typescript
// tests/utils/domain/goals/calculations.test.ts
import { describe, it, expect } from 'vitest';
import {
  calculateGoalProgress,
  calculateDaysRemaining,
  calculateRequiredMonthlySavings,
  getGoalStatus,
} from '~/utils/domain';

describe('calculateGoalProgress', () => {
  it('should calculate progress correctly', () => {
    expect(calculateGoalProgress(5000, 10000)).toBe(50);
  });

  it('should cap progress at 100%', () => {
    expect(calculateGoalProgress(12000, 10000)).toBe(100);
  });

  it('should handle zero target', () => {
    expect(calculateGoalProgress(5000, 0)).toBe(0);
  });
});

describe('calculateDaysRemaining', () => {
  it('should calculate days correctly', () => {
    const futureDate = new Date();
    futureDate.setDate(futureDate.getDate() + 30);
    const days = calculateDaysRemaining(futureDate.toISOString());
    expect(days).toBeGreaterThanOrEqual(29);
    expect(days).toBeLessThanOrEqual(31);
  });

  it('should return 0 for past dates', () => {
    const pastDate = new Date();
    pastDate.setDate(pastDate.getDate() - 30);
    expect(calculateDaysRemaining(pastDate.toISOString())).toBe(0);
  });
});

describe('getGoalStatus', () => {
  it('should return completed for 100% progress', () => {
    const future = new Date();
    future.setDate(future.getDate() + 30);
    expect(getGoalStatus(10000, 10000, future.toISOString())).toBe('completed');
  });

  it('should return overdue for past deadline', () => {
    const past = new Date();
    past.setDate(past.getDate() - 1);
    expect(getGoalStatus(5000, 10000, past.toISOString())).toBe('overdue');
  });
});
```

---

#### Step 4: Database Schema (20 min)

```typescript
// server/database/schema/goals.ts
import { pgTable, serial, varchar, decimal, timestamp } from 'drizzle-orm/pg-core';

export const goals = pgTable('goals', {
  id: serial('id').primaryKey(),
  userId: varchar('user_id', { length: 255 }).notNull(),
  name: varchar('name', { length: 100 }).notNull(),
  targetAmount: decimal('target_amount', { precision: 12, scale: 2 }).notNull(),
  currentAmount: decimal('current_amount', { precision: 12, scale: 2 }).notNull().default('0'),
  deadline: timestamp('deadline').notNull(),
  category: varchar('category', { length: 50 }).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});
```

```bash
npm run db:generate
npm run db:push
```

---

#### Step 5: Service Layer (30 min)

```typescript
// server/services/goal-service.ts
import { eq, and } from 'drizzle-orm';
import type { Goal, GoalCreateInput, GoalUpdateInput } from '~/types/goal';
import { logger } from '~/utils/logger';

export class GoalService {
  static async getAllByUser(userId: string): Promise<Goal[]> {
    try {
      const db = useDatabase();
      const results = await db
        .select()
        .from(goals)
        .where(eq(goals.userId, userId))
        .orderBy(goals.deadline);
      
      return results as Goal[];
    } catch (error) {
      logger.error('Failed to fetch goals', error);
      throw error;
    }
  }

  static async getById(id: number, userId: string): Promise<Goal | null> {
    try {
      const db = useDatabase();
      const [result] = await db
        .select()
        .from(goals)
        .where(and(
          eq(goals.id, id),
          eq(goals.userId, userId)
        ));
      
      return result as Goal || null;
    } catch (error) {
      logger.error('Failed to fetch goal', error);
      throw error;
    }
  }

  static async create(userId: string, data: GoalCreateInput): Promise<Goal> {
    try {
      const db = useDatabase();
      const [result] = await db
        .insert(goals)
        .values({
          userId,
          name: data.name,
          targetAmount: data.targetAmount.toString(),
          currentAmount: (data.currentAmount || 0).toString(),
          deadline: new Date(data.deadline),
          category: data.category,
        })
        .returning();
      
      return result as Goal;
    } catch (error) {
      logger.error('Failed to create goal', error);
      throw error;
    }
  }

  static async update(id: number, userId: string, data: GoalUpdateInput): Promise<Goal> {
    try {
      const db = useDatabase();
      const [result] = await db
        .update(goals)
        .set({
          ...data,
          updatedAt: new Date(),
        })
        .where(and(
          eq(goals.id, id),
          eq(goals.userId, userId)
        ))
        .returning();
      
      if (!result) {
        throw new Error('Goal not found');
      }
      
      return result as Goal;
    } catch (error) {
      logger.error('Failed to update goal', error);
      throw error;
    }
  }

  static async delete(id: number, userId: string): Promise<void> {
    try {
      const db = useDatabase();
      await db
        .delete(goals)
        .where(and(
          eq(goals.id, id),
          eq(goals.userId, userId)
        ));
    } catch (error) {
      logger.error('Failed to delete goal', error);
      throw error;
    }
  }
}
```

---

#### Step 6: API Routes (20 min each)

```typescript
// server/api/goals/index.get.ts
import { GoalService } from '~/server/services/goal-service';

export default defineEventHandler(async (event) => {
  try {
    const session = await requireUserSession(event);
    const goals = await GoalService.getAllByUser(session.user.id);

    return {
      success: true,
      data: { goals },
    };
  } catch (error: any) {
    logger.error('GET /api/goals failed', error);
    throw createError({
      statusCode: 500,
      message: 'Failed to fetch goals',
    });
  }
});

// server/api/goals/index.post.ts
import { GoalService } from '~/server/services/goal-service';
import { validateGoalData } from '~/utils/domain';
import type { GoalCreateInput } from '~/types/goal';

export default defineEventHandler(async (event) => {
  try {
    const session = await requireUserSession(event);
    const body = await readBody<GoalCreateInput>(event);

    const validation = validateGoalData(body);
    if (!validation.valid) {
      throw createError({
        statusCode: 400,
        message: validation.errors.join(', '),
      });
    }

    const goal = await GoalService.create(session.user.id, body);

    return {
      success: true,
      data: { goal },
    };
  } catch (error: any) {
    logger.error('POST /api/goals failed', error);
    throw createError({
      statusCode: error.statusCode || 500,
      message: error.message || 'Failed to create goal',
    });
  }
});
```

---

#### Step 7: Store (45 min)

```typescript
// stores/goals.ts
import { defineStore } from 'pinia';
import { ref, computed, readonly } from 'vue';
import type { Goal, GoalCreateInput, GoalUpdateInput } from '~/types/goal';
import { useApiError } from '~/composables/useApiError';
import { logger } from '~/utils/logger';
import {
  calculateGoalProgress,
  calculateDaysRemaining,
  getGoalStatus,
} from '~/utils/domain';

export const useGoalsStore = defineStore('goals', () => {
  // State
  const goals = ref<Goal[]>([]);
  const loading = ref(false);
  const error = ref<string | null>(null);

  // Computed
  const activeGoals = computed(() => 
    goals.value.filter(g => getGoalStatus(
      Number(g.currentAmount),
      Number(g.targetAmount),
      g.deadline
    ) !== 'completed')
  );

  const completedGoals = computed(() =>
    goals.value.filter(g => getGoalStatus(
      Number(g.currentAmount),
      Number(g.targetAmount),
      g.deadline
    ) === 'completed')
  );

  const totalTargetAmount = computed(() =>
    activeGoals.value.reduce((sum, g) => sum + Number(g.targetAmount), 0)
  );

  const totalCurrentAmount = computed(() =>
    activeGoals.value.reduce((sum, g) => sum + Number(g.currentAmount), 0)
  );

  const overallProgress = computed(() =>
    calculateGoalProgress(totalCurrentAmount.value, totalTargetAmount.value)
  );

  // Actions
  const { handleApiError } = useApiError();

  const fetchGoals = async () => {
    loading.value = true;
    error.value = null;

    try {
      const response = await $fetch('/api/goals');
      goals.value = response.data.goals;
    } catch (err: any) {
      handleApiError(err, error, 'Failed to fetch goals');
    } finally {
      loading.value = false;
    }
  };

  const createGoal = async (data: GoalCreateInput) => {
    loading.value = true;
    error.value = null;

    try {
      const response = await $fetch('/api/goals', {
        method: 'POST',
        body: data,
      });
      
      goals.value.push(response.data.goal);
      logger.debug('Goal created successfully', response.data.goal);
    } catch (err: any) {
      handleApiError(err, error, 'Failed to create goal');
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const updateGoal = async (id: number, data: GoalUpdateInput) => {
    loading.value = true;
    error.value = null;

    try {
      const response = await $fetch(`/api/goals/${id}`, {
        method: 'PUT',
        body: data,
      });
      
      const index = goals.value.findIndex(g => g.id === id);
      if (index !== -1) {
        goals.value[index] = response.data.goal;
      }
      
      logger.debug('Goal updated successfully', response.data.goal);
    } catch (err: any) {
      handleApiError(err, error, 'Failed to update goal');
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const deleteGoal = async (id: number) => {
    loading.value = true;
    error.value = null;

    try {
      await $fetch(`/api/goals/${id}`, { method: 'DELETE' });
      goals.value = goals.value.filter(g => g.id !== id);
      logger.debug('Goal deleted successfully', id);
    } catch (err: any) {
      handleApiError(err, error, 'Failed to delete goal');
      throw err;
    } finally {
      loading.value = false;
    }
  };

  return {
    // State
    goals: readonly(goals),
    loading: readonly(loading),
    error: readonly(error),

    // Computed
    activeGoals,
    completedGoals,
    totalTargetAmount,
    totalCurrentAmount,
    overallProgress,

    // Actions
    fetchGoals,
    createGoal,
    updateGoal,
    deleteGoal,
  };
});
```

---

#### Step 8: UI Components (30 min each)

```vue
<!-- components/goals/GoalCard.vue -->
<script setup lang="ts">
import type { Goal } from '~/types/goal';
import { formatCurrency, formatDate } from '~/utils/formatters';
import {
  calculateGoalProgress,
  calculateDaysRemaining,
  getGoalStatus,
  calculateRequiredMonthlySavings,
} from '~/utils/domain';

interface Props {
  goal: Goal;
}

interface Emits {
  (e: 'edit', goal: Goal): void;
  (e: 'delete', id: number): void;
}

const props = defineProps<Props>();
const emit = defineEmits<Emits>();

const progress = computed(() => 
  calculateGoalProgress(
    Number(props.goal.currentAmount),
    Number(props.goal.targetAmount)
  )
);

const daysRemaining = computed(() =>
  calculateDaysRemaining(props.goal.deadline)
);

const status = computed(() =>
  getGoalStatus(
    Number(props.goal.currentAmount),
    Number(props.goal.targetAmount),
    props.goal.deadline
  )
);

const requiredMonthlySavings = computed(() =>
  calculateRequiredMonthlySavings(
    Number(props.goal.currentAmount),
    Number(props.goal.targetAmount),
    props.goal.deadline
  )
);

const statusColor = computed(() => {
  switch (status.value) {
    case 'completed': return 'text-green-600 bg-green-100';
    case 'on-track': return 'text-blue-600 bg-blue-100';
    case 'at-risk': return 'text-yellow-600 bg-yellow-100';
    case 'overdue': return 'text-red-600 bg-red-100';
    default: return 'text-gray-600 bg-gray-100';
  }
});

const progressBarColor = computed(() => {
  if (progress.value >= 100) return 'bg-green-500';
  if (progress.value >= 75) return 'bg-blue-500';
  if (progress.value >= 50) return 'bg-yellow-500';
  return 'bg-red-500';
});
</script>

<template>
  <div class="border rounded-lg p-6 hover:shadow-lg transition-shadow">
    <!-- Header -->
    <div class="flex justify-between items-start mb-4">
      <div>
        <h3 class="text-xl font-semibold">{{ goal.name }}</h3>
        <span :class="statusColor" class="text-xs px-2 py-1 rounded-full mt-2 inline-block">
          {{ status }}
        </span>
      </div>
      <div class="flex gap-2">
        <button @click="emit('edit', goal)" class="text-blue-600 hover:text-blue-800">
          <IconEdit class="w-5 h-5" />
        </button>
        <button @click="emit('delete', goal.id)" class="text-red-600 hover:text-red-800">
          <IconTrash class="w-5 h-5" />
        </button>
      </div>
    </div>

    <!-- Progress Bar -->
    <div class="mb-4">
      <div class="flex justify-between text-sm text-gray-600 mb-1">
        <span>{{ formatCurrency(goal.currentAmount) }}</span>
        <span>{{ formatCurrency(goal.targetAmount) }}</span>
      </div>
      <div class="w-full bg-gray-200 rounded-full h-3">
        <div 
          :class="progressBarColor"
          class="h-3 rounded-full transition-all duration-300"
          :style="{ width: `${progress}%` }"
        />
      </div>
      <div class="text-center text-sm text-gray-600 mt-1">
        {{ progress.toFixed(1) }}% Complete
      </div>
    </div>

    <!-- Details -->
    <div class="space-y-2 text-sm">
      <div class="flex justify-between">
        <span class="text-gray-600">Category:</span>
        <span class="font-medium">{{ goal.category }}</span>
      </div>
      <div class="flex justify-between">
        <span class="text-gray-600">Deadline:</span>
        <span class="font-medium">{{ formatDate(goal.deadline) }}</span>
      </div>
      <div class="flex justify-between">
        <span class="text-gray-600">Days Remaining:</span>
        <span class="font-medium">{{ daysRemaining }}</span>
      </div>
      <div v-if="status !== 'completed'" class="flex justify-between border-t pt-2">
        <span class="text-gray-600">Required Monthly:</span>
        <span class="font-semibold text-blue-600">
          {{ formatCurrency(requiredMonthlySavings) }}
        </span>
      </div>
    </div>
  </div>
</template>
```

---

This example demonstrates the complete flow from requirements to implementation, following all governance principles. The key takeaways:

1. **Start with types** - Define data structure first
2. **Domain functions** - Pure business logic with 100% test coverage
3. **Service layer** - Database operations separate from business logic
4. **Store** - State management only, delegates to domain functions
5. **Components** - Presentational, uses domain functions for calculations
6. **Testing** - Comprehensive coverage at every layer

**Total Time**: ~7-10 hours for a complete feature with all tests and documentation.

---

**Last Updated**: 2025-10-20  
**Version**: 1.0