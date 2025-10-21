# Code Refactoring Plan

**Generated**: 2025-10-18
**Status**: Proposed
**Priority**: High

## Executive Summary

This document outlines comprehensive refactoring opportunities identified across the Personal Investment Tracker codebase. The analysis covers components, pages, stores, utilities, and composables, focusing on applying Nuxt 3 and TypeScript best practices, DRY principles, and improved code maintainability.

## Table of Contents

1. [Implementation Strategy](#implementation-strategy) ⭐ **START HERE**
2. [Component Import & Naming Strategy](#component-import--naming-strategy)
3. [Business Logic Architecture](#business-logic-architecture)
4. [Critical Issues](#critical-issues)
5. [Store Architecture](#store-architecture)
6. [Code Duplication](#code-duplication)
7. [Type Safety](#type-safety)
8. [Component Structure](#component-structure)
9. [Performance Optimizations](#performance-optimizations)
10. [Developer Experience](#developer-experience)
11. [Implementation Priority](#implementation-priority)

---

## Implementation Strategy

### Overview: Minimizing Breakage & Making Changes Manageable

Refactoring a live application requires a careful, incremental approach to avoid breaking existing functionality while introducing improvements. This section outlines the **phased migration strategy** that ensures safety, testability, and rollback capabilities.

### Core Principles

1. **Never Break Working Code** - All changes must be backward compatible during transition
2. **Test Everything** - Comprehensive testing before, during, and after each phase
3. **Incremental Changes** - Small, reviewable PRs (< 500 lines changed)
4. **Rollback Ready** - Every phase can be reverted independently
5. **Parallel Paths** - Old and new code coexist during migration

---

### Migration Approach: The Strangler Fig Pattern

We'll use the **Strangler Fig Pattern** - gradually replace old code with new code while keeping the application functional.

```
Current State → Transition State → Final State
     100% Old  →   50% Old/50% New  →   100% New
```

### Phase-by-Phase Safety Net

#### Phase 1: Foundation (Week 1) - Zero Breaking Changes
**Goal**: Add new infrastructure without modifying existing code.

**Steps**:
1. ✅ Create new utility modules (don't use them yet)
   ```typescript
   // Create utils/calculations/dividends.ts
   // Create utils/formatters.ts additions
   // Create composables/useApiError.ts
   // DON'T modify existing files yet
   ```

2. ✅ Write comprehensive tests for new utilities
   ```bash
   # Test coverage must be 100% for new code
   npm run test utils/calculations
   npm run test composables/useApiError
   ```

3. ✅ Add TypeScript types (non-breaking)
   ```typescript
   // Add to types/api.ts, types/expense.ts
   // These are additions, not modifications
   ```

4. ✅ Create logger utility (doesn't affect existing console.logs yet)
   ```typescript
   // utils/logger.ts
   export const logger = {
     debug: (...args: any[]) => {
       if (import.meta.dev) console.log(...args);
     }
   };
   ```

**Testing Checklist**:
- [ ] All existing functionality works unchanged
- [ ] New utilities have 100% test coverage
- [ ] No TypeScript errors introduced
- [ ] Build succeeds
- [ ] Dev server runs without errors

**Rollback**: Simply delete new files (no existing code touched)

---

#### Phase 2: Gradual Adoption (Week 2-3) - Controlled Migration

**Goal**: Migrate one feature area at a time, maintaining both old and new code paths.

**Migration Pattern for Each File**:

```typescript
// STEP 1: Add new import alongside old code
import { formatCurrency } from '~/utils/formatters'; // NEW
const formatCurrencyOld = (amount: number) => { /* OLD */ }; // KEEP

// STEP 2: Use feature flag or environment variable
const USE_NEW_FORMATTERS = true; // Toggle to test

// STEP 3: Conditional usage
const formatValue = USE_NEW_FORMATTERS
  ? formatCurrency(amount)
  : formatCurrencyOld(amount);

// STEP 4: After testing, remove old code
const formatValue = formatCurrency(amount); // FINAL
```

**Migration Order** (one at a time):
1. **Week 2, Day 1-2**: `components/StockCard.vue`
   - Add new formatter imports
   - Test thoroughly
   - Remove old formatters
   - Commit & deploy

2. **Week 2, Day 3-4**: `components/Stock/ListRowCard.vue`
   - Same process
   - Commit & deploy

3. **Week 2, Day 5**: `stores/stockChart.ts`
   - Replace console.log with logger
   - Convert to Composition API
   - Commit & deploy

4. **Week 3**: Continue with remaining stores and components

**Testing Checklist per File**:
- [ ] Unit tests pass
- [ ] Visual regression tests (screenshots)
- [ ] Manual smoke testing
- [ ] Performance metrics unchanged
- [ ] No console errors
- [ ] Works in dev and production builds

**Rollback**: Git revert specific commit (only one feature affected)

---

#### Phase 3: Architectural Changes (Week 4-5) - Parallel Components

**Goal**: Refactor large components without breaking existing pages.

**Strategy**: Create new components alongside old ones

```
components/
├── StockCard.vue          # OLD - keep working
├── StockCardNew.vue       # NEW - test in isolation
└── stocks/
    └── StockCard.vue      # FUTURE - final location
```

**Process**:
1. Create `StockCardNew.vue` with all improvements
2. Add to Storybook or isolated test page
3. Write comprehensive tests
4. Create feature flag in page:
   ```vue
   <component
     :is="useNewStockCard ? StockCardNew : StockCard"
     :stock="stock"
   />
   ```
5. Test with flag enabled
6. Switch default to new component
7. Monitor for issues
8. Remove old component after 1 week

**Large Page Refactoring** (stocks/index.vue):

```vue
<!-- Phase 3a: Extract without changing original -->
<template>
  <div>
    <!-- OPTION 1: Feature flag approach -->
    <StockPageHeader v-if="useRefactoredLayout" />
    <div v-else>
      <!-- OLD header code stays here -->
    </div>

    <!-- OPTION 2: Side-by-side testing -->
    <StockStatsCards v-if="showNewStatsCards" />
    <!-- OLD stats cards remain below -->
  </div>
</template>
```

**Testing Checklist**:
- [ ] Old components still work
- [ ] New components pass all tests
- [ ] Visual parity between old and new
- [ ] A/B testing with feature flags
- [ ] Performance benchmarks
- [ ] Accessibility testing

**Rollback**: Toggle feature flag off, or remove new components

---

#### Phase 4: Store Refactoring (Week 4-5) - Parallel Stores

**Goal**: Convert stores to Composition API without breaking existing code.

**Pattern**: Create new store, gradually migrate consumers

```typescript
// stores/accounts.ts - OLD (keep as-is initially)
export const useAccountsStore = defineStore('accounts', {
  // Options API - keep working
});

// stores/accountsNew.ts - NEW (test thoroughly)
export const useAccountsStoreNew = defineStore('accountsNew', () => {
  // Composition API - new implementation
});
```

**Migration Steps**:
1. Create `accountsNew.ts` with Composition API
2. Write comprehensive tests comparing old vs new store behavior
3. Migrate one page to use new store:
   ```typescript
   // In a single page for testing
   const accountsStore = useAccountsStoreNew(); // Test
   ```
4. Verify identical behavior
5. Gradually migrate all consumers
6. Rename `accountsNew.ts` to `accounts.ts`
7. Remove old store file

**Parallel Testing**:
```typescript
// composables/useAccountsComparison.ts (development only)
export const useAccountsComparison = () => {
  const oldStore = useAccountsStore();
  const newStore = useAccountsStoreNew();

  // Ensure both return identical data
  watch([oldStore.accounts, newStore.accounts], ([oldVal, newVal]) => {
    if (JSON.stringify(oldVal) !== JSON.stringify(newVal)) {
      logger.error('Store mismatch detected!', { oldVal, newVal });
    }
  });
};
```

**Testing Checklist**:
- [ ] State matches between old and new stores
- [ ] All actions behave identically
- [ ] Computed properties return same values
- [ ] API calls identical
- [ ] No performance regression
- [ ] All dependent components work

**Rollback**: Switch imports back to old store

---

### Testing Strategy: Multi-Layer Safety Net

#### 1. Unit Tests (Required for ALL new code)
```bash
# Before any commit
npm run test:unit

# Must achieve:
# - 100% coverage for new utilities
# - 90%+ coverage for refactored components
# - All existing tests still pass
```

#### 2. Integration Tests
```typescript
// tests/integration/stocks.test.ts
describe('Stock Management Integration', () => {
  it('should display stocks using new components', async () => {
    // Test full user flow with new code
  });

  it('should calculate dividends correctly with new utilities', () => {
    // Test calculations match old behavior
  });
});
```

#### 3. Visual Regression Testing
```bash
# Take screenshots before refactoring
npm run test:visual:baseline

# After each change, compare
npm run test:visual:compare

# Tools: Percy, Chromatic, or BackstopJS
```

#### 4. Manual Smoke Testing Checklist

**Before Every Deployment**:
- [ ] Login/Logout works
- [ ] Add stock modal opens and works
- [ ] Stock list displays correctly
- [ ] Filtering and sorting works
- [ ] View individual stock details
- [ ] Add/Edit/Delete expense
- [ ] Dashboard loads with correct data
- [ ] No console errors
- [ ] Mobile view works

#### 5. Performance Testing
```bash
# Before refactoring (establish baseline)
npm run lighthouse -- --output-path=./baseline

# After refactoring
npm run lighthouse -- --output-path=./refactored

# Compare metrics:
# - First Contentful Paint
# - Time to Interactive
# - Largest Contentful Paint
```

**Acceptance Criteria**:
- No metric should regress more than 5%
- Bundle size should not increase (ideally decrease)

---

### Continuous Integration Setup

#### Required CI Checks (must pass before merge)

```yaml
# .github/workflows/refactoring-safety.yml
name: Refactoring Safety Checks

on: [pull_request]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - name: Run unit tests
        run: npm run test:unit

      - name: Run integration tests
        run: npm run test:integration

      - name: Type check
        run: npm run type-check

      - name: Lint
        run: npm run lint

      - name: Build
        run: npm run build

      - name: Bundle size check
        run: npm run bundle-size:check

      - name: Visual regression
        run: npm run test:visual

  security:
    runs-on: ubuntu-latest
    steps:
      - name: Security audit
        run: npm audit --production
```

---

### Pull Request Strategy

#### Small, Focused PRs

**Bad PR**: "Refactor entire stocks feature" (2000+ lines changed)
**Good PRs**:
- PR #1: "Add dividend calculation utilities with tests" (100 lines)
- PR #2: "Create useApiError composable" (80 lines)
- PR #3: "Migrate StockCard to use new formatters" (150 lines)
- PR #4: "Convert accounts store to Composition API" (200 lines)

#### PR Template

```markdown
## Type of Change
- [ ] Foundation (new utilities, no changes to existing code)
- [ ] Migration (replacing old with new code)
- [ ] Cleanup (removing old code after migration)

## Changes Made
- List specific files changed
- Explain reasoning for each change

## Testing Performed
- [ ] Unit tests added/updated
- [ ] Integration tests pass
- [ ] Manual testing completed
- [ ] Visual regression check passed
- [ ] Performance metrics checked

## Rollback Plan
Describe how to revert these changes if issues arise.

## Related Issues
Closes #XXX

## Screenshots (if UI changes)
Before / After comparison
```

---

### Monitoring & Rollback Procedures

#### Post-Deployment Monitoring (First 24 Hours)

**What to Monitor**:
1. **Error Tracking** (Sentry, LogRocket, etc.)
   - Watch for new JavaScript errors
   - Check error rate vs. baseline

2. **Performance Metrics**
   - Page load times
   - API response times
   - Client-side rendering performance

3. **User Behavior**
   - Feature usage rates
   - User drop-off points
   - Completion rates for key flows

4. **Business Metrics**
   - Successful stock additions
   - Active users
   - Session duration

**Alert Thresholds**:
- Error rate increase > 10% → Investigate immediately
- Performance degradation > 15% → Consider rollback
- User complaints > 3 → Review changes

#### Rollback Procedures

**Level 1: Code Rollback (< 5 minutes)**
```bash
# If deployed via Git
git revert <commit-hash>
git push

# If using feature flags
# Disable flag in admin panel or environment variable
ENABLE_NEW_STOCK_CARD=false
```

**Level 2: Full Deployment Rollback (< 15 minutes)**
```bash
# Rollback to previous deployment
vercel rollback  # or your hosting platform command

# Or redeploy previous version
git checkout <previous-release-tag>
npm run deploy
```

**Level 3: Database Rollback (if needed)**
```bash
# Run down migration
npm run migration:down

# Restore from backup (last resort)
```

---

### Phase-by-Phase Checklist

#### Before Starting Any Phase
- [ ] Read and understand this entire strategy document
- [ ] Set up testing infrastructure
- [ ] Configure CI/CD pipelines
- [ ] Establish performance baselines
- [ ] Create feature flag system (if not exists)
- [ ] Set up monitoring/alerting

#### During Each Phase
- [ ] Create feature branch
- [ ] Implement changes incrementally
- [ ] Write tests for every change
- [ ] Run full test suite before committing
- [ ] Create small, focused PR
- [ ] Get code review
- [ ] Test in staging environment
- [ ] Deploy to production during low-traffic hours
- [ ] Monitor for 24 hours

#### After Each Phase
- [ ] Verify success metrics
- [ ] Document any issues encountered
- [ ] Clean up old code (if applicable)
- [ ] Update documentation
- [ ] Communicate changes to team
- [ ] Wait 2-3 days before next phase (stability period)

---

### Risk Mitigation Matrix

| Risk | Probability | Impact | Mitigation |
|------|------------|--------|------------|
| Breaking change in production | Medium | High | Parallel code paths, feature flags, comprehensive testing |
| Performance regression | Low | Medium | Performance benchmarks, bundle size monitoring |
| Data loss | Very Low | Critical | Never modify data layer in refactoring, backup before changes |
| User confusion with UI changes | Medium | Low | Gradual rollout, user communication, rollback ready |
| Developer productivity loss | Medium | Medium | Clear documentation, pair programming, code reviews |
| Incomplete migration | Medium | Medium | Track migration progress, set deadlines, regular check-ins |

---

### Communication Plan

#### Team Communication
**Weekly Sync**:
- Monday: Review last week's progress
- Wednesday: Mid-week check-in, blocker discussion
- Friday: Demo completed work, plan next week

**Slack/Teams Updates**:
- Daily updates in #refactoring channel
- Immediate alerts for production issues
- Celebrate milestones (Phase completions)

#### Stakeholder Updates
**Bi-weekly Reports**:
```
Refactoring Progress Report - Week X

Completed:
- ✅ Created calculation utilities (Phase 1)
- ✅ Migrated 5 components to new formatters (Phase 2)

In Progress:
- 🔄 Converting accounts store to Composition API (Phase 2)

Blocked:
- None

Metrics:
- Code coverage: 85% → 92% (+7%)
- Bundle size: 450KB → 430KB (-20KB)
- No production incidents
- Performance: Baseline maintained

Next Week Plan:
- Complete accounts store migration
- Begin large component refactoring
```

---

## Component Import & Naming Strategy

### The Problem

When organizing components into subdirectories, Nuxt's auto-import feature generates verbose component names based on the folder structure:

```
components/stocks/StockCard.vue → <StocksStockCard />
components/stocks/StockPageHeader.vue → <StocksStockPageHeader />
```

This creates several issues:
- Verbose component names in templates
- Inconsistent with component naming conventions
- Harder to refactor directory structures
- Auto-complete becomes cluttered

### Solution Options

We'll use a **hybrid approach** combining configuration and naming conventions:

#### Option 1: Nuxt Component Configuration (Recommended)

Configure Nuxt to use simpler component names while maintaining organized file structure.

```typescript
// nuxt.config.ts
export default defineNuxtConfig({
  components: [
    {
      path: '~/components/ui',
      // UI components keep their simple names
      // Button.vue → <Button />
      pathPrefix: false,
    },
    {
      path: '~/components/stocks',
      // Stocks components with optional prefix
      // StockCard.vue → <StockCard />
      pathPrefix: false,
    },
    {
      path: '~/components/expenses',
      pathPrefix: false,
    },
    {
      path: '~/components/accounts',
      pathPrefix: false,
    },
    {
      path: '~/components/layout',
      pathPrefix: false,
    },
    {
      path: '~/components',
      // Root level components
      pathPrefix: false,
    }
  ],
})
```

**Usage**: All components use their simple names:
```vue
<template>
  <div>
    <StockCard :stock="stock" />  <!-- Not StocksStockCard -->
    <Button @click="handleClick">Add</Button>  <!-- Not UiButton -->
  </div>
</template>
```

#### Option 2: Explicit Import Pattern (For Name Conflicts)

When two components share the same name, use explicit imports with custom names:

```vue
<script setup lang="ts">
// Explicit import with custom name
import StockCard from '~/components/stocks/StockCard.vue';
import ExpenseCard from '~/components/expenses/ExpenseCard.vue';

// Or use alias if conflict exists
import StockCard from '~/components/stocks/StockCard.vue';
import { default as StockCardLegacy } from '~/components/StockCard.vue';
</script>

<template>
  <StockCard :stock="stock" />
  <ExpenseCard :expense="expense" />
</template>
```

#### Option 3: Naming Convention to Avoid Conflicts

Prefix component names at the file level to make them unique:

```
components/
├── ui/
│   ├── UiButton.vue      → <UiButton />
│   ├── UiModal.vue       → <UiModal />
│   └── UiCard.vue        → <UiCard />
├── stocks/
│   ├── StockCard.vue     → <StockCard />
│   ├── StockHeader.vue   → <StockHeader />
│   └── StockFilters.vue  → <StockFilters />
└── expenses/
    ├── ExpenseCard.vue   → <ExpenseCard />
    └── ExpenseForm.vue   → <ExpenseForm />
```

**Naming Rules**:
- **UI components**: Prefix with `Ui` (UiButton, UiModal)
- **Domain components**: Prefix with domain name (Stock*, Expense*, Account*)
- **Layout components**: Prefix with `App` or `Layout` (AppHeader, AppSidebar)
- **Shared/Generic**: No prefix (only if truly unique)

---

### Recommended Approach for This Project

**Hybrid Strategy**:

1. **Configure pathPrefix: false** in `nuxt.config.ts` for all directories
2. **Use consistent naming conventions** to avoid conflicts
3. **Explicit imports** only when necessary

**Recommended Structure**:
```
components/
├── ui/                        # Generic UI components
│   ├── UiButton.vue          → <UiButton />
│   ├── UiModal.vue           → <UiModal />
│   ├── UiCard.vue            → <UiCard />
│   ├── UiInput.vue           → <UiInput />
│   ├── UiEmptyState.vue      → <UiEmptyState />
│   └── UiLoadingSpinner.vue  → <UiLoadingSpinner />
│
├── stocks/                    # Stock-specific components
│   ├── StockCard.vue         → <StockCard />
│   ├── StockListCard.vue     → <StockListCard />
│   ├── StockRowCard.vue      → <StockRowCard />
│   ├── StockHeader.vue       → <StockHeader />
│   ├── StockStatsCards.vue   → <StockStatsCards />
│   ├── StockFilters.vue      → <StockFilters />
│   ├── StockSearchBar.vue    → <StockSearchBar />
│   ├── StockChart.vue        → <StockChart />
│   └── StockAddModal.vue     → <StockAddModal />
│
├── expenses/                  # Expense-specific components
│   ├── ExpenseCard.vue       → <ExpenseCard />
│   ├── ExpenseRowCard.vue    → <ExpenseRowCard />
│   ├── ExpenseSummary.vue    → <ExpenseSummary />
│   ├── ExpenseFilters.vue    → <ExpenseFilters />
│   ├── ExpenseForm.vue       → <ExpenseForm />
│   ├── ExpenseCreateModal.vue → <ExpenseCreateModal />
│   └── ExpenseEditModal.vue  → <ExpenseEditModal />
│
├── accounts/                  # Account-specific components
│   ├── AccountCard.vue       → <AccountCard />
│   ├── AccountSummaryCard.vue → <AccountSummaryCard />
│   └── AccountCreateModal.vue → <AccountCreateModal />
│
└── layout/                    # Layout components
    ├── AppHeader.vue         → <AppHeader />
    ├── AppSidebar.vue        → <AppSidebar />
    └── AppMobileNav.vue      → <AppMobileNav />
```

### Migration Plan for Component Organization

```typescript
// STEP 1: Update nuxt.config.ts
export default defineNuxtConfig({
  components: [
    { path: '~/components/ui', pathPrefix: false },
    { path: '~/components/stocks', pathPrefix: false },
    { path: '~/components/expenses', pathPrefix: false },
    { path: '~/components/accounts', pathPrefix: false },
    { path: '~/components/layout', pathPrefix: false },
    { path: '~/components', pathPrefix: false },
  ],
});

// STEP 2: Rename files to follow convention (one at a time)
// From: components/StockRowCard.vue
// To:   components/stocks/StockRowCard.vue

// STEP 3: Update imports in consuming components (auto-handled by Nuxt)
// No changes needed in template if using auto-import

// STEP 4: For conflicting names, use explicit imports
```

### IDE Configuration for Better Auto-Complete

```json
// .vscode/settings.json
{
  "volar.completion.preferredTagNameCase": "pascal",
  "volar.completion.autoImportComponent": true,
  "volar.autoInsert.parentheses": true,
  "typescript.preferences.importModuleSpecifier": "relative",
  "editor.codeActionsOnSave": {
    "source.organizeImports": true
  }
}
```

---

## Business Logic Architecture

### The Problem: Where Should Calculation Logic Live?

Currently, business logic (calculations, transformations) is duplicated across:
- Components (inline computed properties)
- Stores (mixed with state management)
- Some utilities (formatters only)

**Key Question**: Should duplicate calculation logic move to:
1. Model-based organization (domain models/services)?
2. Store-based organization (within Pinia stores)?
3. Utility-based organization (pure functions)?

### Answer: Domain-Driven Utility Organization (Recommended)

**Business logic should NOT live in stores.** Stores are for state management, not business logic.

**Recommendation**: Create a **domain model layer** using pure TypeScript functions organized by business domain.

---

### Why Not in Stores?

**Problems with Store-Based Business Logic**:

❌ **Tight Coupling**: Logic becomes tied to store structure
```typescript
// BAD: Logic in store
export const useStocksStore = defineStore('stocks', () => {
  const calculateMonthlyDividend = (stock: Stock) => {
    // This is business logic, not state management!
    return (stock.shares * stock.currentPrice * stock.yield) / 12;
  };

  return { calculateMonthlyDividend };
});

// Now components are coupled to the store
const stocksStore = useStocksStore();
const dividend = stocksStore.calculateMonthlyDividend(stock);
```

❌ **Hard to Test**: Requires store initialization
```typescript
// Testing becomes complicated
import { setActivePinia, createPinia } from 'pinia';

describe('calculateMonthlyDividend', () => {
  beforeEach(() => {
    setActivePinia(createPinia());  // Extra setup!
  });

  it('should calculate dividend', () => {
    const store = useStocksStore();
    // Test logic...
  });
});
```

❌ **Not Reusable**: Can't use logic without store
```typescript
// Can't use in non-store contexts
// Can't use in server-side code
// Can't use in workers/utilities
```

❌ **Violates Single Responsibility**: Stores do too much
```typescript
// Store should manage state, not implement business rules
```

---

### Recommended Architecture: Domain Model Layer

Create a clear separation between:
- **State Management** (Stores)
- **Business Logic** (Domain Models/Services)
- **Presentation Logic** (Components)
- **Data Formatting** (Utilities)

```
┌─────────────────────────────────────────────┐
│            Components (Views)                │
│  - Presentation logic                        │
│  - User interactions                         │
│  - Render UI                                 │
└─────────────────┬───────────────────────────┘
                  │
      ┌───────────┴───────────┐
      │                       │
┌─────▼──────────┐    ┌──────▼──────────┐
│  Stores        │    │  Domain Models   │
│  (State)       │    │  (Logic)         │
│                │    │                  │
│  - State       │    │  - Calculations  │
│  - Getters     │    │  - Validations   │
│  - Actions     │◄───┤  - Transforms    │
│                │    │  - Rules         │
└────────────────┘    └─────────────────┘
```

---

### Implementation: Domain Model Structure

```
utils/
├── formatters.ts           # Data formatting (existing)
├── logger.ts               # Logging utility
├── constants.ts            # App-wide constants
│
├── domain/                 # ⭐ NEW: Domain logic layer
│   ├── index.ts           # Barrel export
│   │
│   ├── stocks/            # Stock domain
│   │   ├── index.ts
│   │   ├── calculations.ts     # Stock calculations
│   │   ├── validators.ts       # Stock validation rules
│   │   ├── transformers.ts     # Data transformations
│   │   └── types.ts            # Domain-specific types
│   │
│   ├── portfolio/         # Portfolio domain
│   │   ├── index.ts
│   │   ├── calculations.ts     # Portfolio math
│   │   ├── analytics.ts        # Portfolio analytics
│   │   └── types.ts
│   │
│   ├── expenses/          # Expense domain
│   │   ├── index.ts
│   │   ├── calculations.ts     # Expense calculations
│   │   ├── frequency.ts        # Frequency conversions
│   │   └── types.ts
│   │
│   └── accounts/          # Account domain
│       ├── index.ts
│       ├── calculations.ts     # Account calculations
│       ├── validators.ts       # Account rules
│       └── types.ts
```

---

### Example: Stock Domain Model

```typescript
// utils/domain/stocks/calculations.ts

/**
 * Pure functions for stock calculations
 * No state, no side effects, easily testable
 */

/**
 * Calculate annual dividend per share
 */
export function calculateAnnualDividendPerShare(
  currentPrice: number,
  dividendYield: number
): number {
  if (dividendYield <= 0) return 0;
  return (currentPrice * dividendYield) / 100;
}

/**
 * Calculate monthly dividend income from holdings
 */
export function calculateMonthlyDividend(
  shares: number,
  currentPrice: number,
  dividendYield: number
): number {
  if (shares <= 0 || dividendYield <= 0) return 0;

  const annualDividendPerShare = calculateAnnualDividendPerShare(
    currentPrice,
    dividendYield
  );

  return (shares * annualDividendPerShare) / 12;
}

/**
 * Calculate target monthly dividend for investment amount
 */
export function calculateTargetMonthlyDividend(
  investmentAmount: number,
  currentPrice: number,
  dividendYield: number
): number {
  if (investmentAmount <= 0 || currentPrice <= 0 || dividendYield <= 0) {
    return 0;
  }

  const estimatedShares = investmentAmount / currentPrice;
  return calculateMonthlyDividend(estimatedShares, currentPrice, dividendYield);
}

/**
 * Calculate estimated shares for investment amount
 */
export function calculateEstimatedShares(
  investmentAmount: number,
  currentPrice: number
): number {
  if (investmentAmount <= 0 || currentPrice <= 0) return 0;
  return investmentAmount / currentPrice;
}

// utils/domain/stocks/index.ts
export * from './calculations';
export * from './validators';
export * from './transformers';
```

```typescript
// utils/domain/portfolio/calculations.ts

/**
 * Portfolio-level calculations
 */

import type { StockWithHoldings } from '~/types/holding';

/**
 * Calculate total portfolio value
 */
export function calculatePortfolioValue(
  stocks: StockWithHoldings[]
): number {
  return stocks.reduce((total, stock) => {
    const shares = stock.userHoldings?.shares || 0;
    return total + (shares * stock.currentPrice);
  }, 0);
}

/**
 * Calculate gain/loss for a holding
 */
export function calculateGainLoss(
  shares: number,
  currentPrice: number,
  averageCost: number
): number {
  const currentValue = shares * currentPrice;
  const costBasis = shares * averageCost;
  return currentValue - costBasis;
}

/**
 * Calculate gain/loss percentage
 */
export function calculateGainLossPercentage(
  shares: number,
  currentPrice: number,
  averageCost: number
): number {
  if (averageCost <= 0) return 0;

  const gainLoss = calculateGainLoss(shares, currentPrice, averageCost);
  const costBasis = shares * averageCost;

  return (gainLoss / costBasis) * 100;
}

/**
 * Calculate portfolio average yield
 */
export function calculateAverageYield(
  stocks: StockWithHoldings[]
): number {
  if (stocks.length === 0) return 0;

  const totalYield = stocks.reduce((sum, stock) => {
    return sum + (stock.dividendYield || 0);
  }, 0);

  return totalYield / stocks.length;
}

/**
 * Calculate weighted average yield (by portfolio value)
 */
export function calculateWeightedAverageYield(
  stocks: StockWithHoldings[]
): number {
  const totalValue = calculatePortfolioValue(stocks);
  if (totalValue === 0) return 0;

  const weightedYield = stocks.reduce((sum, stock) => {
    const shares = stock.userHoldings?.shares || 0;
    const value = shares * stock.currentPrice;
    const weight = value / totalValue;
    return sum + ((stock.dividendYield || 0) * weight);
  }, 0);

  return weightedYield;
}
```

```typescript
// utils/domain/expenses/calculations.ts

import { ExpenseFrequency } from '~/types/expense';

// Named constants (no more magic numbers!)
export const TIME_CONSTANTS = {
  WEEKS_PER_MONTH: 4.33,
  MONTHS_PER_QUARTER: 3,
  MONTHS_PER_YEAR: 12,
  DAYS_PER_YEAR: 365,
} as const;

/**
 * Convert expense amount to monthly equivalent
 */
export function convertToMonthlyAmount(
  amount: number,
  frequency: ExpenseFrequency
): number {
  if (amount <= 0) return 0;

  switch (frequency) {
    case ExpenseFrequency.WEEKLY:
      return amount * TIME_CONSTANTS.WEEKS_PER_MONTH;

    case ExpenseFrequency.MONTHLY:
      return amount;

    case ExpenseFrequency.QUARTERLY:
      return amount / TIME_CONSTANTS.MONTHS_PER_QUARTER;

    case ExpenseFrequency.YEARLY:
      return amount / TIME_CONSTANTS.MONTHS_PER_YEAR;

    default:
      return amount;
  }
}

/**
 * Convert monthly amount to target frequency
 */
export function convertFromMonthlyAmount(
  monthlyAmount: number,
  targetFrequency: ExpenseFrequency
): number {
  if (monthlyAmount <= 0) return 0;

  switch (targetFrequency) {
    case ExpenseFrequency.WEEKLY:
      return monthlyAmount / TIME_CONSTANTS.WEEKS_PER_MONTH;

    case ExpenseFrequency.MONTHLY:
      return monthlyAmount;

    case ExpenseFrequency.QUARTERLY:
      return monthlyAmount * TIME_CONSTANTS.MONTHS_PER_QUARTER;

    case ExpenseFrequency.YEARLY:
      return monthlyAmount * TIME_CONSTANTS.MONTHS_PER_YEAR;

    default:
      return monthlyAmount;
  }
}

/**
 * Calculate annual expense total
 */
export function calculateAnnualTotal(
  amount: number,
  frequency: ExpenseFrequency
): number {
  const monthlyAmount = convertToMonthlyAmount(amount, frequency);
  return monthlyAmount * TIME_CONSTANTS.MONTHS_PER_YEAR;
}
```

---

### How Stores Use Domain Models

**Stores orchestrate, domain models calculate:**

```typescript
// stores/stocks.ts

import {
  calculateMonthlyDividend,
  calculateTargetMonthlyDividend,
  calculatePortfolioValue,
  calculateAverageYield,
} from '~/utils/domain';

export const useStocksStore = defineStore('stocks', () => {
  // ========================================
  // STATE (Store's responsibility)
  // ========================================
  const stocks = ref<StockWithHoldings[]>([]);
  const loading = ref(false);
  const error = ref<string | null>(null);

  // ========================================
  // COMPUTED (Uses domain models)
  // ========================================
  const totalPortfolioValue = computed(() => {
    // Delegate to domain model
    return calculatePortfolioValue(stocks.value);
  });

  const averageYield = computed(() => {
    // Delegate to domain model
    return calculateAverageYield(stocks.value);
  });

  const monthlyDividends = computed(() => {
    // Orchestrate domain logic
    return stocks.value.reduce((total, stock) => {
      const shares = stock.userHoldings?.shares || 0;
      const dividend = calculateMonthlyDividend(
        shares,
        stock.currentPrice,
        stock.dividendYield || 0
      );
      return total + dividend;
    }, 0);
  });

  // ========================================
  // ACTIONS (Store's responsibility)
  // ========================================
  const fetchStocks = async () => {
    loading.value = true;
    error.value = null;

    try {
      const response = await $fetch('/api/stocks');
      stocks.value = response.data.stocks || [];
    } catch (err: any) {
      handleApiError(err, error, 'Failed to fetch stocks');
    } finally {
      loading.value = false;
    }
  };

  return {
    // State
    stocks: readonly(stocks),
    loading: readonly(loading),
    error: readonly(error),

    // Computed
    totalPortfolioValue,
    averageYield,
    monthlyDividends,

    // Actions
    fetchStocks,
  };
});
```

---

### How Components Use Domain Models

**Components can use domain models directly (without going through store):**

```vue
<!-- components/stocks/StockCard.vue -->
<script setup lang="ts">
import { formatCurrency } from '~/utils/formatters';
import {
  calculateMonthlyDividend,
  calculateTargetMonthlyDividend,
  calculateGainLoss,
} from '~/utils/domain';

interface Props {
  stock: StockWithHoldings;
  investmentAmount: number;
}

const props = defineProps<Props>();

// Use domain models directly in component
const monthlyDividend = computed(() => {
  if (!props.stock.userHoldings) return 0;

  return calculateMonthlyDividend(
    props.stock.userHoldings.shares,
    props.stock.currentPrice,
    props.stock.dividendYield || 0
  );
});

const targetMonthlyDividend = computed(() => {
  return calculateTargetMonthlyDividend(
    props.investmentAmount,
    props.stock.currentPrice,
    props.stock.dividendYield || 0
  );
});

const gainLoss = computed(() => {
  if (!props.stock.userHoldings) return 0;

  return calculateGainLoss(
    props.stock.userHoldings.shares,
    props.stock.currentPrice,
    props.stock.userHoldings.averageCost
  );
});
</script>

<template>
  <div class="stock-card">
    <div class="monthly-dividend">
      {{ formatCurrency(monthlyDividend) }}
    </div>
    <div class="target-dividend">
      Target: {{ formatCurrency(targetMonthlyDividend) }}
    </div>
    <div class="gain-loss" :class="{ profit: gainLoss >= 0 }">
      {{ formatCurrency(gainLoss) }}
    </div>
  </div>
</template>
```

---

### Benefits of Domain Model Approach

✅ **Testability**: Pure functions, no dependencies
```typescript
// Easy to test!
import { calculateMonthlyDividend } from '~/utils/domain';

describe('calculateMonthlyDividend', () => {
  it('should calculate monthly dividend', () => {
    const result = calculateMonthlyDividend(100, 50, 4);
    expect(result).toBe(16.67);
  });

  it('should handle zero shares', () => {
    const result = calculateMonthlyDividend(0, 50, 4);
    expect(result).toBe(0);
  });

  it('should handle zero yield', () => {
    const result = calculateMonthlyDividend(100, 50, 0);
    expect(result).toBe(0);
  });
});
```

✅ **Reusability**: Use anywhere (components, stores, composables, server)
```typescript
// In component
import { calculateMonthlyDividend } from '~/utils/domain';

// In store
import { calculateMonthlyDividend } from '~/utils/domain';

// In composable
import { calculateMonthlyDividend } from '~/utils/domain';

// In API route (server-side)
import { calculateMonthlyDividend } from '~/utils/domain';
```

✅ **Maintainability**: Business logic in one place
```typescript
// Change calculation logic once, affects everywhere
// Easy to find and update rules
```

✅ **Type Safety**: Full TypeScript support
```typescript
export function calculateMonthlyDividend(
  shares: number,      // TypeScript ensures correct types
  currentPrice: number,
  dividendYield: number
): number {           // Return type enforced
  // ...
}
```

✅ **Documentation**: JSDoc for business rules
```typescript
/**
 * Calculate monthly dividend income from stock holdings
 *
 * Formula: (shares * currentPrice * dividendYield / 100) / 12
 *
 * @param shares - Number of shares owned
 * @param currentPrice - Current price per share in USD
 * @param dividendYield - Annual dividend yield as percentage (e.g., 4.5 for 4.5%)
 * @returns Monthly dividend income in USD
 *
 * @example
 * // 100 shares at $50 with 4% yield = $16.67/month
 * calculateMonthlyDividend(100, 50, 4)
 * // Returns: 16.67
 */
```

✅ **Performance**: No store overhead for simple calculations
```typescript
// Component directly calls pure function
// No reactive store state involved for simple math
// Faster than store-based calculations
```

---

### Migration Strategy for Business Logic

#### Phase 1: Create Domain Models (No Breaking Changes)

1. Create domain structure
2. Extract calculations to pure functions
3. Add comprehensive tests
4. Don't remove old code yet

```bash
# Step 1: Create structure
mkdir -p utils/domain/{stocks,portfolio,expenses,accounts}
touch utils/domain/index.ts

# Step 2: Extract calculations
# Create utils/domain/stocks/calculations.ts
# Copy logic from components/stores (don't delete yet)

# Step 3: Write tests
npm run test:unit utils/domain
```

#### Phase 2: Gradual Adoption

1. Update ONE component to use new domain models
2. Test thoroughly
3. Update next component
4. Eventually update stores

```typescript
// BEFORE (in component)
const monthlyDividend = computed(() => {
  if (!props.stock.userHoldings) return 0;
  const shares = props.stock.userHoldings.shares;
  const annualDividend = (props.stock.currentPrice * props.stock.dividendYield) / 100;
  return (shares * annualDividend) / 12;
});

// AFTER (using domain model)
import { calculateMonthlyDividend } from '~/utils/domain';

const monthlyDividend = computed(() => {
  if (!props.stock.userHoldings) return 0;
  return calculateMonthlyDividend(
    props.stock.userHoldings.shares,
    props.stock.currentPrice,
    props.stock.dividendYield || 0
  );
});
```

#### Phase 3: Remove Duplication

1. After all consumers updated
2. Remove old calculation code
3. Verify all tests pass

---

### Complete Domain Model Example

```typescript
// utils/domain/index.ts
// Barrel export for easy imports

// Stock domain
export * from './stocks/calculations';
export * from './stocks/validators';
export * from './stocks/transformers';

// Portfolio domain
export * from './portfolio/calculations';
export * from './portfolio/analytics';

// Expense domain
export * from './expenses/calculations';
export * from './expenses/frequency';

// Account domain
export * from './accounts/calculations';
export * from './accounts/validators';

// Usage in components:
// import { calculateMonthlyDividend, calculateGainLoss } from '~/utils/domain';
```

---

## Critical Issues

### 1. Production Console Logs

**Location**: `stores/stockChart.ts` (lines 40-68), `pages/dashboard.vue` (line 505)

**Issue**: Console.log statements present in production code for debugging.

**Impact**:
- Performance overhead
- Exposes internal logic
- Clutters browser console

**Solution**:
```typescript
// Create utils/logger.ts
export const logger = {
  debug: (...args: any[]) => {
    if (import.meta.dev) {
      console.log(...args);
    }
  },
  error: (...args: any[]) => {
    console.error(...args);
  },
  // ... other levels
};
```

**Priority**: 🔴 Critical

---

### 2. Inconsistent Store Patterns

**Locations**:
- `stores/stocks.ts` - Composition API
- `stores/accounts.ts` - Options API
- `stores/expenses.ts` - Composition API
- `stores/stockChart.ts` - Options API

**Issue**: Mixed API styles make codebase harder to understand and maintain.

**Impact**:
- Inconsistent patterns confuse developers
- Harder to establish best practices
- Code reviews become subjective

**Recommendation**: Standardize on **Composition API** for all stores (Nuxt 3 best practice).

**Example Migration** (`stores/accounts.ts`):
```typescript
// BEFORE (Options API)
export const useAccountsStore = defineStore('accounts', {
  state: (): AccountsState => ({
    accounts: [],
    // ...
  }),
  getters: {
    totalAccountsCount: (state): number => state.accounts.length,
  },
  actions: {
    async fetchAccounts() { /* ... */ }
  }
});

// AFTER (Composition API)
export const useAccountsStore = defineStore('accounts', () => {
  // State
  const accounts = ref<InvestmentAccount[]>([]);
  const loading = ref(false);

  // Getters (computed)
  const totalAccountsCount = computed(() => accounts.value.length);

  // Actions
  const fetchAccounts = async () => { /* ... */ };

  return {
    accounts: readonly(accounts),
    totalAccountsCount,
    fetchAccounts,
  };
});
```

**Priority**: 🟠 High

---

## Store Architecture

### 3. Centralized Error Handling

**Issue**: Repeated error handling logic across all stores.

**Current Pattern** (repeated in every action):
```typescript
try {
  const response = await $fetch('/api/...');
  // ...
} catch (err: any) {
  error.value = err.data?.message || 'Failed to...';
  console.error('Failed to...:', err);
  throw err;
}
```

**Solution**: Create reusable error handling composable.

```typescript
// composables/useApiError.ts
export const useApiError = () => {
  const formatError = (error: any, defaultMessage: string): string => {
    if (error.data?.error?.message) {
      return error.data.error.message;
    }
    if (error.data?.message) {
      return error.data.message;
    }
    if (error.message) {
      return error.message;
    }
    return defaultMessage;
  };

  const handleApiError = (
    error: any,
    errorRef: Ref<string | null>,
    defaultMessage: string
  ) => {
    errorRef.value = formatError(error, defaultMessage);
    logger.error(defaultMessage, error);
  };

  return {
    formatError,
    handleApiError,
  };
};
```

**Usage**:
```typescript
const { handleApiError } = useApiError();

try {
  const response = await $fetch('/api/stocks');
  stocks.value = response.data.stocks || [];
} catch (err: any) {
  handleApiError(err, error, 'Failed to fetch stocks');
  throw err;
}
```

**Priority**: 🟠 High

---

### 4. Loading State Management

**Issue**: Inconsistent loading state patterns.

**Solution**: Create a composable for consistent async operation handling.

```typescript
// composables/useAsyncOperation.ts
export const useAsyncOperation = () => {
  const loading = ref(false);
  const error = ref<string | null>(null);

  const execute = async <T>(
    operation: () => Promise<T>,
    errorMessage: string = 'Operation failed'
  ): Promise<T | null> => {
    loading.value = true;
    error.value = null;

    try {
      const result = await operation();
      return result;
    } catch (err: any) {
      error.value = formatError(err, errorMessage);
      throw err;
    } finally {
      loading.value = false;
    }
  };

  return {
    loading: readonly(loading),
    error: readonly(error),
    execute,
  };
};
```

**Priority**: 🟡 Medium

---

## Code Duplication

### 5. Duplicate Formatting Functions

**Locations**:
- `utils/formatters.ts` (centralized)
- `components/StockCard.vue` (lines 228-258)
- `components/Stock/ListRowCard.vue` (inline)
- `stores/stockChart.ts` (lines 24-29)

**Issue**: Same formatting logic duplicated across files.

**Current Duplication**:
```typescript
// In StockCard.vue
const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(amount);
};

// In ListRowCard.vue
// Same code repeated!

// In formatters.ts
export const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(amount);
};
```

**Solution**: Always import from `utils/formatters.ts` and extend if needed.

```typescript
// components/StockCard.vue
import { formatCurrency, formatDate, formatPercentage } from '~/utils/formatters';

// Use directly, no redefinition needed
```

**Additional Formatters Needed**:
```typescript
// utils/formatters.ts additions

/**
 * Format frequency code to readable text
 */
export const formatFrequency = (frequency: number | null | undefined): string => {
  if (!frequency) return 'N/A';
  const freqMap: Record<number, string> = {
    52: 'Weekly',
    12: 'Monthly',
    4: 'Quarterly',
    2: 'Semi-Annual',
    1: 'Annual',
  };
  return freqMap[frequency] || `${frequency}x/year`;
};

/**
 * Format relative time (e.g., "2d ago")
 */
export const formatRelativeTime = (dateString: string | Date): string => {
  const date = new Date(dateString);
  const now = new Date();
  const diff = now.getTime() - date.getTime();
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));

  if (days === 0) return 'Today';
  if (days === 1) return 'Yesterday';
  if (days < 7) return `${days}d ago`;
  if (days < 30) return `${Math.floor(days / 7)}w ago`;
  return date.toLocaleDateString();
};
```

**Priority**: 🟠 High

---

### 6. Duplicate Calculation Logic

**Issue**: Same business logic repeated across components and stores.

**Examples**:
1. **Monthly Dividend Calculation** (stocks store, StockCard.vue, ListRowCard.vue)
2. **Gain/Loss Calculation** (stocks store, components)
3. **Expense Frequency Conversion** (expenses store line 148 - magic number 4.33)

**Solution**: Create domain-specific utility modules.

```typescript
// utils/calculations/dividends.ts
export const calculateAnnualDividend = (
  currentPrice: number,
  dividendYield: number
): number => {
  return (currentPrice * dividendYield) / 100;
};

export const calculateMonthlyDividend = (
  shares: number,
  currentPrice: number,
  dividendYield: number
): number => {
  const annualDividend = calculateAnnualDividend(currentPrice, dividendYield);
  return (shares * annualDividend) / 12;
};

export const calculateTargetMonthlyDividend = (
  investmentAmount: number,
  currentPrice: number,
  dividendYield: number
): number => {
  if (investmentAmount <= 0 || !dividendYield) return 0;
  const estimatedShares = investmentAmount / currentPrice;
  const annualDividend = calculateAnnualDividend(currentPrice, dividendYield);
  return (estimatedShares * annualDividend) / 12;
};

// utils/calculations/portfolio.ts
export const calculateGainLoss = (
  shares: number,
  currentPrice: number,
  averageCost: number
): number => {
  const currentValue = shares * currentPrice;
  const costBasis = shares * averageCost;
  return currentValue - costBasis;
};

export const calculateTotalValue = (
  shares: number,
  currentPrice: number
): number => {
  return shares * currentPrice;
};

// utils/calculations/expenses.ts
const WEEKS_PER_MONTH = 4.33; // Document magic number as constant
const MONTHS_PER_QUARTER = 3;
const MONTHS_PER_YEAR = 12;

export const convertToMonthlyAmount = (
  amount: number,
  frequency: ExpenseFrequency
): number => {
  switch (frequency) {
    case ExpenseFrequency.WEEKLY:
      return amount * WEEKS_PER_MONTH;
    case ExpenseFrequency.QUARTERLY:
      return amount / MONTHS_PER_QUARTER;
    case ExpenseFrequency.YEARLY:
      return amount / MONTHS_PER_YEAR;
    case ExpenseFrequency.MONTHLY:
    default:
      return amount;
  }
};
```

**Priority**: 🟠 High

---

## Type Safety

### 7. Eliminate 'any' Types

**Locations**:
- `stores/stockChart.ts` (lines 6, 8)
- `stores/stocks.ts` (line 86)
- `stores/expenses.ts` (line 10: `summary: any`)
- Error handling: `catch (err: any)` everywhere

**Issue**: Loose typing defeats TypeScript's purpose.

**Solutions**:

```typescript
// types/api.ts - Create proper API response types
export interface ApiResponse<T> {
  success: boolean;
  data: T;
  error?: {
    code: string;
    message: string;
  };
}

export interface StockChartData {
  prices: PricePoint[];
  dividends: DividendPoint[];
  meta: ChartMeta;
}

export interface PricePoint {
  date: string;
  price: number;
  volume?: number;
}

export interface DividendPoint {
  date: string;
  amount: number;
}

export interface ChartMeta {
  currentPrice: number;
  previousClose: number;
  symbol: string;
}

// types/expense.ts - Add proper summary type
export interface ExpenseSummary {
  totalMonthly: number;
  totalYearly: number;
  byCategory: Record<ExpenseCategory, number>;
  byPriority: Record<ExpensePriority, number>;
  essentialVsOptional: {
    essential: number;
    optional: number;
  };
}

// composables/useApiError.ts - Typed error handling
export interface ApiError {
  statusCode?: number;
  data?: {
    error?: {
      code?: string;
      message?: string;
    };
    message?: string;
  };
  message?: string;
}

export const useApiError = () => {
  const formatError = (error: ApiError, defaultMessage: string): string => {
    // Type-safe error handling
    return error.data?.error?.message
      || error.data?.message
      || error.message
      || defaultMessage;
  };
  // ...
};
```

**Priority**: 🟠 High

---

### 8. Stricter Component Props

**Issue**: Components accepting loose or undefined props.

**Example Fix**:
```typescript
// BEFORE
interface Props {
  stock: any;
  investmentAmount?: number;
}

// AFTER
interface Props {
  stock: StockWithHoldings;
  investmentAmount: number;
}

const props = withDefaults(defineProps<Props>(), {
  investmentAmount: 0,
});
```

**Priority**: 🟡 Medium

---

## Component Structure

### 9. Break Down Large Page Components

**Issue**: Pages are too large and doing too much.

**Examples**:
- `pages/stocks/index.vue` - 416 lines
- `pages/dashboard.vue` - 516 lines (with hardcoded data)

**Solution**: Extract into smaller, focused components.

**Stock Index Page Refactoring**:
```
pages/stocks/index.vue (main page)
├── components/stocks/StockPageHeader.vue
├── components/stocks/StockStatsCards.vue
├── components/stocks/StockSearchBar.vue
├── components/stocks/StockFiltersPanel.vue
├── components/stocks/StockGridView.vue
└── components/stocks/StockListView.vue
```

**Benefits**:
- Better testability
- Improved reusability
- Easier to understand
- Better performance (granular updates)

**Priority**: 🟡 Medium

---

### 10. Separate Presentational from Container Components

**Pattern**:
- **Container components**: Handle data fetching, state management
- **Presentational components**: Pure UI, receive props, emit events

**Example**:
```vue
<!-- containers/StockListContainer.vue -->
<script setup lang="ts">
const stocksStore = useStocksStore();
const { filteredStocks, loading } = storeToRefs(stocksStore);

onMounted(() => {
  stocksStore.fetchStocks();
});
</script>

<template>
  <StockList
    :stocks="filteredStocks"
    :loading="loading"
    @refresh="stocksStore.refreshStock"
  />
</template>

<!-- components/StockList.vue -->
<script setup lang="ts">
interface Props {
  stocks: StockWithHoldings[];
  loading: boolean;
}

interface Emits {
  (e: 'refresh', symbol: string): void;
}

defineProps<Props>();
defineEmits<Emits>();
</script>

<template>
  <!-- Pure presentational logic -->
</template>
```

**Priority**: 🟡 Medium

---

### 11. Create Reusable UI Components

**Missing Components**:
1. **EmptyState.vue** - Used in multiple places
2. **LoadingSpinner.vue** - Repeated loading UI
3. **ErrorAlert.vue** - Consistent error display
4. **ConfirmDialog.vue** - Replace native `confirm()`
5. **DropdownMenu.vue** - Standardize action menus

**Example** - EmptyState Component:
```vue
<!-- components/ui/EmptyState.vue -->
<script setup lang="ts">
interface Props {
  icon?: string;
  title: string;
  description?: string;
  actionLabel?: string;
}

interface Emits {
  (e: 'action'): void;
}

defineProps<Props>();
const emit = defineEmits<Emits>();
</script>

<template>
  <div class="text-center py-12">
    <div class="h-24 w-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
      <component :is="icon || 'IconInbox'" class="h-12 w-12 text-gray-400" />
    </div>
    <h3 class="text-xl font-semibold text-gray-900 mb-2">{{ title }}</h3>
    <p v-if="description" class="text-gray-600 mb-6">{{ description }}</p>
    <button
      v-if="actionLabel"
      @click="emit('action')"
      class="btn btn-primary"
    >
      {{ actionLabel }}
    </button>
  </div>
</template>
```

**Usage**:
```vue
<EmptyState
  icon="IconTrendingUp"
  title="No stocks found"
  description="Start building your portfolio by adding your first stock."
  action-label="Add Your First Stock"
  @action="showAddStockModal = true"
/>
```

**Priority**: 🟡 Medium

---

## Performance Optimizations

### 12. Optimize Event Listeners

**Issue**: Event listeners added without proper cleanup.

**Examples**:
- `components/AddStockModal.vue` (line 153-164)
- `components/StockCard.vue` (line 281-286)
- `pages/dashboard.vue` (line 509-514)

**Current Pattern** (problematic):
```typescript
onMounted(() => {
  document.addEventListener('click', handleClick);
  // Missing cleanup!
});
```

**Fixed Pattern**:
```typescript
onMounted(() => {
  document.addEventListener('click', handleClick);

  onUnmounted(() => {
    document.removeEventListener('click', handleClick);
  });
});

// OR use onBeforeUnmount
onBeforeUnmount(() => {
  document.removeEventListener('click', handleClick);
});
```

**Better Solution - Use Composable**:
```typescript
// composables/useClickOutside.ts
export const useClickOutside = (
  elementRef: Ref<HTMLElement | null>,
  callback: () => void
) => {
  const handleClickOutside = (event: MouseEvent) => {
    if (elementRef.value && !elementRef.value.contains(event.target as Node)) {
      callback();
    }
  };

  onMounted(() => {
    document.addEventListener('click', handleClickOutside);
  });

  onBeforeUnmount(() => {
    document.removeEventListener('click', handleClickOutside);
  });
};

// Usage
const menuRef = ref<HTMLElement | null>(null);
useClickOutside(menuRef, () => {
  showActions.value = false;
});
```

**Priority**: 🔴 Critical

---

### 13. Memoize Expensive Computations

**Issue**: Complex calculations in computed properties without memoization.

**Example** - `stores/stocks.ts` filtering/sorting:
```typescript
// Current: Re-runs entire filter chain on any change
const filteredStocks = computed(() => {
  let filtered = stocks.value;

  // Multiple filter operations...
  // Complex sorting...

  return filtered;
});
```

**Solution**: Break into smaller computed properties:
```typescript
// Separate concerns
const searchFiltered = computed(() => {
  if (!searchQuery.value) return stocks.value;
  const query = searchQuery.value.toLowerCase();
  return stocks.value.filter(stock =>
    stock.symbol.toLowerCase().includes(query) ||
    stock.name.toLowerCase().includes(query)
  );
});

const priceFiltered = computed(() => {
  let filtered = searchFiltered.value;
  if (filters.value.priceMin !== null) {
    filtered = filtered.filter(s => s.currentPrice >= filters.value.priceMin!);
  }
  if (filters.value.priceMax !== null) {
    filtered = filtered.filter(s => s.currentPrice <= filters.value.priceMax!);
  }
  return filtered;
});

// Final computed only sorts
const filteredStocks = computed(() => {
  const filtered = [...allFiltersApplied.value];
  return sortStocks(filtered, sortBy.value, sortOrder.value);
});
```

**Priority**: 🟡 Medium

---

### 14. Lazy Load Heavy Components

**Candidates**:
- Chart components (if using chart library)
- Modal components (only load when opened)
- Large data tables

**Implementation**:
```typescript
// Lazy load modal
const AddStockModal = defineAsyncComponent(() =>
  import('~/components/AddStockModal.vue')
);

// With loading state
const AddStockModal = defineAsyncComponent({
  loader: () => import('~/components/AddStockModal.vue'),
  loadingComponent: LoadingSpinner,
  delay: 200,
});
```

**Priority**: 🟢 Low

---

## Developer Experience

### 15. Consistent Naming Conventions

**Current Issues**:
- Mix of `StockCard.vue` and `Stock/ListCard.vue`
- Inconsistent component file organization
- Some components in root, others in subdirectories

**Proposed Structure**:
```
components/
├── ui/                    # Generic UI components
│   ├── Button.vue
│   ├── Modal.vue
│   ├── Card.vue
│   └── ...
├── stocks/                # Stock-specific components
│   ├── StockCard.vue
│   ├── StockListCard.vue
│   ├── StockRowCard.vue
│   ├── AddStockModal.vue
│   └── StockChart.vue
├── expenses/              # Expense-specific components
│   ├── ExpenseCard.vue
│   ├── ExpenseRowCard.vue
│   ├── ExpenseSummary.vue
│   └── ...
├── accounts/              # Account-specific components
│   ├── AccountCard.vue
│   └── ...
└── layout/                # Layout components
    ├── AppHeader.vue
    ├── AppSidebar.vue
    └── ...
```

**Priority**: 🟡 Medium

---

### 16. Create Comprehensive Composables

**Missing Composables**:

1. **useModal** - Standardize modal state management
```typescript
// composables/useModal.ts
export const useModal = (initialState = false) => {
  const isOpen = ref(initialState);

  const open = () => {
    isOpen.value = true;
  };

  const close = () => {
    isOpen.value = false;
  };

  const toggle = () => {
    isOpen.value = !isOpen.value;
  };

  return {
    isOpen: readonly(isOpen),
    open,
    close,
    toggle,
  };
};
```

2. **useConfirm** - Replace native confirm dialogs
```typescript
// composables/useConfirm.ts
export const useConfirm = () => {
  const isOpen = ref(false);
  const options = ref<ConfirmOptions>({
    title: '',
    message: '',
    confirmText: 'Confirm',
    cancelText: 'Cancel',
  });
  const resolver = ref<((value: boolean) => void) | null>(null);

  const confirm = (opts: ConfirmOptions): Promise<boolean> => {
    options.value = { ...options.value, ...opts };
    isOpen.value = true;

    return new Promise((resolve) => {
      resolver.value = resolve;
    });
  };

  const handleConfirm = () => {
    isOpen.value = false;
    resolver.value?.(true);
  };

  const handleCancel = () => {
    isOpen.value = false;
    resolver.value?.(false);
  };

  return {
    isOpen: readonly(isOpen),
    options: readonly(options),
    confirm,
    handleConfirm,
    handleCancel,
  };
};
```

3. **useToast** - User notifications
4. **usePagination** - List pagination logic
5. **useDebounce** - Debounce search inputs

**Priority**: 🟡 Medium

---

### 17. Add JSDoc Comments

**Issue**: Many functions lack documentation.

**Example**:
```typescript
/**
 * Calculates the monthly dividend income for a stock holding
 *
 * @param shares - Number of shares owned
 * @param currentPrice - Current price per share
 * @param dividendYield - Annual dividend yield percentage (e.g., 3.5 for 3.5%)
 * @returns Monthly dividend income in dollars
 *
 * @example
 * ```typescript
 * const monthly = calculateMonthlyDividend(100, 50, 3.5);
 * // Returns: 14.58 (100 shares * $50 * 3.5% / 12 months)
 * ```
 */
export const calculateMonthlyDividend = (
  shares: number,
  currentPrice: number,
  dividendYield: number
): number => {
  const annualDividend = (currentPrice * dividendYield) / 100;
  return (shares * annualDividend) / 12;
};
```

**Priority**: 🟢 Low

---

### 18. Environment Configuration

**Issue**: No clear configuration management visible.

**Create Configuration Module**:
```typescript
// config/app.ts
export const appConfig = {
  name: 'InvestFlow',
  version: '1.0.0',
  api: {
    baseUrl: import.meta.env.VITE_API_BASE_URL || '',
    timeout: 30000,
  },
  features: {
    enableGithubAuth: true,
    enableCharts: true,
  },
  defaults: {
    currency: 'USD',
    locale: 'en-US',
    investmentAmount: 100,
  },
  pagination: {
    defaultPageSize: 20,
    maxPageSize: 100,
  },
} as const;

// Usage
import { appConfig } from '~/config/app';

const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat(appConfig.defaults.locale, {
    style: 'currency',
    currency: appConfig.defaults.currency,
  }).format(amount);
};
```

**Priority**: 🟡 Medium

---

## Implementation Priority

### Phase 1: Critical Fixes (Week 1)
- ✅ Remove production console.logs
- ✅ Fix event listener cleanup issues
- ✅ Create centralized error handling
- ✅ Add missing TypeScript types

### Phase 2: Code Quality (Week 2-3)
- ✅ Standardize store patterns (all Composition API)
- ✅ Eliminate code duplication (formatters, calculations)
- ✅ Extract reusable calculation utilities
- ✅ Create missing UI components (EmptyState, etc.)

### Phase 3: Architecture Improvements (Week 4-5)
- ✅ Refactor large page components
- ✅ Implement presentational/container pattern
- ✅ Create comprehensive composables
- ✅ Reorganize component structure

### Phase 4: Optimization & Polish (Week 6)
- ✅ Optimize computed properties
- ✅ Implement lazy loading
- ✅ Add JSDoc documentation
- ✅ Final testing and validation

---

## Investment Plan Features - Critical Duplication Issues

**ADDED**: 2025-10-20
**Priority**: 🔴 **CRITICAL - Extensive Duplication Found**

### Overview

Analysis of the newly added Investment Plan and Purchase Plan features revealed **extensive code duplication** across stores, components, server services, and utility files. These issues must be addressed in Phase 1 before the duplication spreads further.

### Critical Findings Summary

| Issue Category | Occurrences | Priority | Impact |
|---------------|-------------|----------|--------|
| Duplicate calculation logic | 15+ instances | 🔴 Critical | High |
| Missing domain functions | 8+ functions | 🔴 Critical | High |
| Console usage instead of logger | 34+ instances (all stores) | 🔴 Critical | Medium |
| `any` type in error handling | 34+ instances | 🔴 Critical | High |
| Inline calculations in components | 10+ components | 🟠 High | Medium |
| Missing TypeScript types | 6+ interfaces | 🟠 High | High |
| Calculation logic in formatters | 3 functions | 🟠 High | Medium |
| Duplicate UI helper functions | 5+ functions | 🟡 Medium | Low |

---

### 1. CRITICAL: Duplicate Calculation Logic

#### Issue: Stock Dividend Calculations Duplicated

**Found in 5+ locations:**

1. **Step2StockSelection.vue** (lines 448-462)
```typescript
const calculateShares = (stock: StockWithHoldings, investmentAmount: number) => {
  if (!investmentAmount || !stock.currentPrice) return 0;
  return investmentAmount / stock.currentPrice;
};

const calculateProjectedAnnualDividends = (stock: StockWithHoldings, investmentAmount: number) => {
  if (!investmentAmount || !stock.annualizedDividend || !stock.currentPrice) return 0;
  const shares = investmentAmount / stock.currentPrice;
  return shares * stock.annualizedDividend;
};

const calculateProjectedMonthlyDividends = (stock: StockWithHoldings, investmentAmount: number) => {
  const annualDividends = calculateProjectedAnnualDividends(stock, investmentAmount);
  return annualDividends / 12;
};
```

2. **Step3CoverageReview.vue** (lines 342-356) - **EXACT SAME CODE**

3. **investment-plan-service.ts** (lines 322-344)
```typescript
const currentPrice = parseFloat(stock.currentPrice?.toString() || '0');
const annualDividendPerShare = parseFloat(stock.annualizedDividend?.toString() || '0');
if (currentPrice === 0) return 0;
const shares = investmentAmount / currentPrice;
return shares * annualDividendPerShare;
```

4. **Multiple inline calculations** in PlanCard.vue, CreatePlanWizard.vue

**SHOULD USE** existing domain functions:
- `calculateEstimatedShares()` from `utils/domain/stocks/calculations.ts`
- `calculateMonthlyDividend()` from `utils/domain/stocks/calculations.ts`
- `calculateTargetMonthlyDividend()` from `utils/domain/stocks/calculations.ts`

**Impact**:
- Same calculation logic in 5+ files
- Inconsistent edge case handling
- Difficult to maintain/update calculation formulas
- No single source of truth

**Solution**:
```typescript
// ALL components and services should use:
import {
  calculateEstimatedShares,
  calculateMonthlyDividend,
  calculateTargetMonthlyDividend
} from '~/utils/domain';

// Instead of inline calculations
const shares = calculateEstimatedShares(investmentAmount, stock.currentPrice);
const monthly = calculateMonthlyDividend(shares, stock.currentPrice, stock.dividendYield);
```

---

#### Issue: Expense Frequency Conversion Duplicated

**Found in 4+ locations:**

1. **investment-plan-service.ts** (lines 66-86) - Inline switch statement
```typescript
linkedExpenses.forEach(expense => {
  const amount = parseFloat(expense.amount.toString());
  switch (expense.frequency) {
    case 'Weekly': targetAnnual += amount * 52; break;
    case 'Monthly': targetAnnual += amount * 12; break;
    case 'Quarterly': targetAnnual += amount * 4; break;
    case 'Yearly': targetAnnual += amount; break;
    default: targetAnnual += amount * 12;
  }
});
```

2. **utils/formatters.ts** (lines 135-149) - Function exists but not used!
```typescript
export const calculateAnnualFromFrequency = (amount: number, frequency: string): number => {
  switch (frequency.toLowerCase()) {
    case 'weekly': return amount * 52;
    case 'monthly': return amount * 12;
    case 'quarterly': return amount * 4;
    case 'yearly':
    case 'annual': return amount;
    default: return amount * 12;
  }
};
```

3. **Step1PlanInfo.vue** (lines 277-282) - Uses formatter correctly
```typescript
const getAnnualAmount = (expense: Expense) => {
  return calculateAnnualFromFrequency(expense.amount, expense.frequency);
};
```

4. **Step3CoverageReview.vue** (lines 374-376) - Uses formatter correctly

**Problems**:
- Server service has inline logic instead of using shared function
- Calculation logic is in `formatters.ts` (wrong layer!)
- Case sensitivity issues ('Weekly' vs 'weekly')
- Inconsistent handling across code

**Solution**:
```typescript
// 1. Move from formatters.ts to domain layer
// utils/domain/expenses/calculations.ts (ALREADY EXISTS!)
export function convertToAnnualAmount(amount: number, frequency: string): number {
  // Proper domain function
}

// 2. Update server service:
// server/services/investment-plan-service.ts
import { convertToAnnualAmount } from '~/utils/domain/expenses';

linkedExpenses.forEach(expense => {
  const amount = parseFloat(expense.amount.toString());
  targetAnnual += convertToAnnualAmount(amount, expense.frequency);
});

// 3. Update all components to use domain function
```

---

### 2. Calculation Logic in Wrong Layer

#### Issue: Business Logic in `utils/formatters.ts`

**Found**:
- `calculateAnnualFromFrequency()` (line 135) - Should be in `utils/domain/expenses/`
- `calculateMonthlyFromFrequency()` (line 154) - Should be in `utils/domain/expenses/`
- `formatCoveragePercent()` (line 110) - Mixed formatting + calculation

**Problem**:
- Formatters should only format data for display
- Calculation/conversion logic should be in domain layer
- Creates confusion about where logic belongs

**Solution**:
```typescript
// utils/formatters.ts - Keep ONLY formatting
export const formatFrequency = (frequency: string): string => {
  // Display formatting only
};

export const formatPercentage = (value: number): string => {
  return `${value.toFixed(2)}%`;
};

// utils/domain/expenses/calculations.ts - Move calculation logic here
export const convertToAnnualAmount = (amount: number, frequency: string): number => {
  // Business logic
};

export const convertToMonthlyAmount = (amount: number, frequency: string): number => {
  // Business logic
};

// utils/domain/plans/calculations.ts - NEW FILE NEEDED
export const calculateCoveragePercentage = (current: number, target: number): number => {
  if (target === 0) return 0;
  return (current / target) * 100;
};
```

---

### 3. CRITICAL: Error Handling Not Using Utilities

#### Issue: Manual Error Handling in All Stores

**Pattern found in 6 store files, 34+ occurrences:**

```typescript
// stores/investmentPlans.ts (lines 51-56, 78-93, etc.)
catch (err: any) {
  error.value = err.data?.error?.message || 'Failed to fetch investment plans';
  console.error('Failed to fetch investment plans:', err);
}

// stores/planTransactions.ts (lines 78-81)
catch (err: any) {
  const errorMsg = err?.data?.error?.message || err?.message || 'Failed to fetch transactions';
  error.value = errorMsg;
  console.error('Failed to fetch transactions:', err);
}
```

**Affected Files**:
- `stores/investmentPlans.ts` - 12 instances
- `stores/planTransactions.ts` - 4 instances
- `stores/stocks.ts` - 5 instances
- `stores/stockChart.ts` - 1 instance
- `stores/expenses.ts` - 5 instances
- `stores/accounts.ts` - 7 instances

**Problems**:
- Using `any` type for errors (defeats TypeScript)
- Using `console.error` instead of `logger.error`
- Duplicate error message extraction logic
- Inconsistent error handling patterns
- **useApiError composable exists but not used!**

**Solution**:
```typescript
// ALL stores should use existing composable:
import { useApiError } from '~/composables/useApiError';
import { logger } from '~/utils/logger';

const { handleApiError } = useApiError();

try {
  const response = await $fetch('/api/investment-plans');
  plans.value = response.data.plans;
} catch (err: any) { // TODO: Use ApiError type from composable
  handleApiError(err, error, 'Failed to fetch investment plans');
  throw err;
}
```

---

### 4. CRITICAL: Console Usage Instead of Logger

**Found in ALL store files:**
- `stores/investmentPlans.ts` - 4 `console.error`
- `stores/planTransactions.ts` - 4 `console.log`, 3 `console.error`, 1 `console.warn`
- Plus all other stores

**Also found in components:**
- `CreatePlanWizard.vue` - 3 `console.log`
- `Step1PlanInfo.vue` - 5 `console.log`
- `Step2StockSelection.vue` - Multiple `console.log`

**Problem**:
- Console logs in production
- No log level control
- Can't disable dev-only logs
- **Logger utility exists but not used!**

**Solution**:
```typescript
// Replace all console.log/error/warn with logger
import { logger } from '~/utils/logger';

// Instead of:
console.log('Step1 annualTotal calculated:', total);
console.error('Failed to fetch transactions:', err);

// Use:
logger.debug('Step1 annualTotal calculated:', total);
logger.error('Failed to fetch transactions:', err);
```

---

### 5. Duplicate UI Helper Functions

#### Issue: Same Color/Styling Logic in Multiple Components

**Found in:**

1. **PlanCard.vue** (lines 126-149)
```typescript
const getStatusVariant = (status: string) => {
  switch (status.toLowerCase()) {
    case 'active': return 'success';
    case 'planning': return 'info';
    case 'completed': return 'secondary';
    default: return 'secondary';
  }
};

const getCoverageColor = (percent: number) => {
  if (percent >= 100) return 'text-green-600';
  if (percent >= 50) return 'text-yellow-600';
  return 'text-red-600';
};

const getCoverageBarColor = (percent: number) => {
  if (percent >= 100) return 'bg-gradient-to-r from-green-500 to-green-600';
  if (percent >= 50) return 'bg-gradient-to-r from-yellow-500 to-orange-500';
  return 'bg-gradient-to-r from-red-500 to-red-600';
};
```

2. **Step2StockSelection.vue** (line 470) - `getCoverageBarColor` duplicated
3. **Step3CoverageReview.vue** (lines 330-340) - Both functions duplicated

**Solution**: Create plan-specific composable
```typescript
// composables/usePlanHelpers.ts
export const usePlanHelpers = () => {
  const getStatusVariant = (status: string) => {
    // ... (single implementation)
  };

  const getCoverageColor = (percent: number) => {
    // ... (single implementation)
  };

  const getCoverageBarColor = (percent: number) => {
    // ... (single implementation)
  };

  const getContributionVariant = (percent: number) => {
    // ... (from Step3)
  };

  return {
    getStatusVariant,
    getCoverageColor,
    getCoverageBarColor,
    getContributionVariant,
  };
};

// Usage in components:
const { getCoverageColor, getCoverageBarColor } = usePlanHelpers();
```

---

### 6. Missing TypeScript Types

#### Issue: Using `any[]` and `any` in Type Definitions

**types/plan.ts** (lines 82-83)
```typescript
export interface PlanWithDetails {
  plan: InvestmentPlan;
  expenses: any[];  // ❌ Should be Expense[]
  stocks: any[];    // ❌ Should be StockWithHoldings[]
  coverage: CoverageCalculation;
  recommendations: PlanRecommendation[];
}
```

**server/services/investment-plan-service.ts** (lines 33-39)
```typescript
export interface PlanWithDetails {
  plan: any;        // ❌ Should be InvestmentPlan
  expenses: any[];  // ❌ Should be Expense[]
  stocks: any[];    // ❌ Should be Stock[]
  coverage: CoverageCalculation;
  recommendations: PlanRecommendation[];
}
```

**types/transaction.ts** - Good types, but has calculated fields in interface
```typescript
export interface TransactionWithDetails extends Transaction {
  // ... basic fields ...
  // ❌ These should be calculated by domain functions, not in interface
  totalCost: number;
  currentValue: number;
  gainLoss: number;
  gainLossPercent: number;
  annualDividend: number;
}
```

**Solution**:
```typescript
// types/plan.ts
import type { Expense } from './expense';
import type { StockWithHoldings } from './holding';

export interface PlanWithDetails {
  plan: InvestmentPlan;
  expenses: Expense[];             // ✅ Properly typed
  stocks: StockWithHoldings[];     // ✅ Properly typed
  coverage: CoverageCalculation;
  recommendations: PlanRecommendation[];
}

// types/transaction.ts - Remove calculated fields
export interface TransactionWithDetails extends Transaction {
  accountName: string;
  accountType: string;
  stockSymbol: string;
  stockName: string;
  currentPrice: number;
  annualizedDividend: number;
  // Calculated fields should be computed via domain functions
}

// Create domain functions instead:
// utils/domain/transactions/calculations.ts
export function calculateTransactionCost(transaction: Transaction): number {
  return (transaction.shares * transaction.pricePerShare) + transaction.fees;
}

export function calculateTransactionCurrentValue(
  transaction: Transaction,
  currentPrice: number
): number {
  return transaction.shares * currentPrice;
}
```

---

### 7. Missing Domain Functions for Investment Plans

The following domain functions are NEEDED but don't exist:

```typescript
// utils/domain/plans/calculations.ts - NEW FILE NEEDED

/**
 * Calculate coverage percentage for a plan
 */
export function calculateCoveragePercentage(
  current: number,
  target: number
): number {
  if (target === 0) return 0;
  return (current / target) * 100;
}

/**
 * Calculate coverage gap
 */
export function calculateCoverageGap(
  current: number,
  target: number
): number {
  return target - current;
}

/**
 * Calculate total annual expenses from expense list
 */
export function calculateTotalAnnualExpenses(
  expenses: Array<{ amount: number; frequency: string }>
): number {
  return expenses.reduce((total, expense) => {
    return total + convertToAnnualAmount(expense.amount, expense.frequency);
  }, 0);
}

/**
 * Calculate total projected dividends from stock selections
 */
export function calculateTotalProjectedDividends(
  selections: Array<{
    stock: StockWithHoldings;
    investmentAmount: number;
  }>
): number {
  return selections.reduce((total, selection) => {
    const shares = calculateEstimatedShares(
      selection.investmentAmount,
      selection.stock.currentPrice
    );
    return total + calculateMonthlyDividend(
      shares,
      selection.stock.currentPrice,
      selection.stock.dividendYield || 0
    );
  }, 0) * 12; // Convert to annual
}
```

```typescript
// utils/domain/transactions/calculations.ts - NEW FILE NEEDED

export function calculateTransactionTotalCost(
  shares: number,
  pricePerShare: number,
  fees: number
): number {
  return (shares * pricePerShare) + fees;
}

export function calculateTransactionGainLoss(
  shares: number,
  currentPrice: number,
  averageCost: number,
  fees: number
): number {
  const currentValue = shares * currentPrice;
  const costBasis = (shares * averageCost) + fees;
  return currentValue - costBasis;
}

export function calculateTransactionGainLossPercent(
  shares: number,
  currentPrice: number,
  averageCost: number,
  fees: number
): number {
  const gainLoss = calculateTransactionGainLoss(shares, currentPrice, averageCost, fees);
  const costBasis = (shares * averageCost) + fees;
  if (costBasis === 0) return 0;
  return (gainLoss / costBasis) * 100;
}
```

---

### 8. Store Pattern Issues

**stores/investmentPlans.ts** (lines 338-359)
```typescript
const totalCoverage = computed(() => {
  return plans.value.reduce((total, plan) => {
    return total + (plan.coveragePercent || 0);
  }, 0);
});

const averageCoverage = computed(() => {
  if (plans.value.length === 0) return 0;
  return totalCoverage.value / plans.value.length;
});

const totalTargetAmount = computed(() => {
  return plans.value.reduce((total, plan) => {
    return total + (plan.targetAnnualAmount || 0);
  }, 0);
});
```

**Problem**: Calculation logic in store computed properties should use domain functions

**Solution**:
```typescript
// Create domain function:
// utils/domain/plans/calculations.ts
export function calculateAverageCoverage(
  plans: Array<{ coveragePercent: number }>
): number {
  if (plans.length === 0) return 0;
  const total = plans.reduce((sum, plan) => sum + (plan.coveragePercent || 0), 0);
  return total / plans.length;
}

export function calculateTotalTargetAmount(
  plans: Array<{ targetAnnualAmount?: number }>
): number {
  return plans.reduce((total, plan) => total + (plan.targetAnnualAmount || 0), 0);
}

// Use in store:
const averageCoverage = computed(() =>
  calculateAverageCoverage(plans.value)
);

const totalTargetAmount = computed(() =>
  calculateTotalTargetAmount(plans.value)
);
```

---

### Investment Plan Refactoring Priority

#### Phase 1 Tasks (Add to existing Phase 1):

1. **Create missing domain functions** (NEW):
   - `utils/domain/plans/calculations.ts`
   - `utils/domain/transactions/calculations.ts`
   - Move calculation logic from `formatters.ts` to domain layer

2. **Write comprehensive tests**:
   - Test all new plan calculation functions
   - Test transaction calculation functions
   - Test edge cases for coverage calculations

3. **Replace console.* with logger**:
   - Update all 6 stores
   - Update all plan wizard components
   - Update server service files

4. **Use existing error handling composable**:
   - Replace all manual error handling in stores
   - Use `useApiError` consistently

5. **Fix TypeScript types**:
   - Update `types/plan.ts` to remove `any[]`
   - Update `types/transaction.ts` to remove calculated fields
   - Update server service interfaces

#### Phase 2 Tasks (Gradual migration):

6. **Update server service to use domain functions**:
   - `server/services/investment-plan-service.ts`
   - Replace inline calculations with domain functions

7. **Update wizard components**:
   - `Step1PlanInfo.vue` - Use domain functions
   - `Step2StockSelection.vue` - Use domain functions
   - `Step3CoverageReview.vue` - Use domain functions

8. **Create usePlanHelpers composable**:
   - Extract duplicate UI helper functions
   - Update all components to use composable

9. **Update PlanCard component**:
   - Use domain functions
   - Use composable for UI helpers

---

### Investment Plan Files Affected

**Stores (2 files)**:
- `stores/investmentPlans.ts` - 413 lines
- `stores/planTransactions.ts` - 190 lines

**Components (10+ files)**:
- `components/plans/CreatePlanWizard.vue`
- `components/plans/PlanCard.vue`
- `components/plans/wizard/Step1PlanInfo.vue`
- `components/plans/wizard/Step2StockSelection.vue`
- `components/plans/wizard/Step3CoverageReview.vue`
- And 5+ more plan-related components

**Server Files (2+ files)**:
- `server/services/investment-plan-service.ts` - 357 lines
- `server/api/investment-plans/*.ts` - Multiple API routes

**Type Files (2 files)**:
- `types/plan.ts` - 102 lines
- `types/transaction.ts` - 109 lines

**Utils (1 file - needs update)**:
- `utils/formatters.ts` - Contains logic that should be in domain layer

---

### Success Metrics for Investment Plan Refactoring

- [ ] Zero duplicate calculation functions
- [ ] All console.* replaced with logger
- [ ] All `any` types replaced with proper types
- [ ] All stores using `useApiError` composable
- [ ] All calculation logic using domain functions
- [ ] 100% test coverage for new domain functions
- [ ] Server service using domain functions
- [ ] All components using composables for UI helpers

---

## Detailed File-by-File Recommendations

### `stores/stocks.ts`
- ✅ Already uses Composition API (good!)
- ❌ Line 86: Replace `any` with proper sort value type
- ❌ Extract filtering logic into separate composable
- ❌ Move calculation logic to utility functions
- ❌ Lines 391-396: Remove formatters from store (use direct imports)

### `stores/accounts.ts`
- ❌ Convert from Options API to Composition API
- ✅ Good type definitions
- ❌ Repeated error handling pattern - use composable

### `stores/expenses.ts`
- ✅ Uses Composition API
- ❌ Line 10: `summary: ref<any>` should be `ref<ExpenseSummary | null>`
- ❌ Lines 146-160 and 179-192: Duplicate logic - extract to utility
- ❌ Magic number 4.33 should be named constant

### `stores/stockChart.ts`
- ❌ Convert to Composition API
- ❌ Lines 6, 8: Replace `any[]` with proper types
- ❌ Lines 40-68: Remove all console.log statements
- ❌ Lines 24-29: Inline formatCurrency should use utility

### `utils/formatters.ts`
- ✅ Good foundation
- ❌ Add `formatFrequency()` function
- ❌ Add `formatRelativeTime()` function
- ❌ Add `formatNumber()` for non-currency numbers
- ❌ Add configurable locale support

### `composables/useAuth.ts`
- ✅ Good structure
- ❌ Add better error types
- ❌ Add token refresh handling
- ❌ Add session timeout handling

### `composables/useValidation.ts`
- ✅ Excellent implementation
- ✅ Good TypeScript usage
- ✅ Comprehensive validation features

### `components/Stock/ListRowCard.vue`
- ❌ 351 lines - too large, split into smaller components
- ❌ Duplicate formatting functions (use imports)
- ❌ Duplicate calculation logic (use utilities)
- ❌ Complex positioning logic could be extracted

### `components/StockCard.vue`
- ❌ 289 lines - consider splitting
- ❌ Lines 228-258: Remove duplicate formatters
- ❌ Move business logic to composable

### `components/AddStockModal.vue`
- ✅ Good size and structure
- ❌ Lines 153-164: Fix event listener cleanup
- ❌ Use `useModal` composable when created

### `pages/stocks/index.vue`
- ❌ 416 lines - break into multiple components
- ❌ Extract stats cards component
- ❌ Extract search/filter bar component
- ❌ Line 387: Use custom confirm dialog instead of native

### `pages/dashboard.vue`
- ❌ 516 lines with hardcoded mock data
- ❌ Replace all hardcoded data with API calls
- ❌ Extract chart components
- ❌ Extract activity feed component
- ❌ Line 509-514: Fix event listener cleanup

### `pages/login.vue`
- ✅ Good structure and size
- ✅ Proper form handling
- ❌ Could use `useFormValidation` composable

---

## Testing Recommendations

### Unit Tests Needed
1. **Utility Functions** - All formatters and calculations
2. **Composables** - useAuth, useValidation
3. **Store Actions** - All async operations
4. **Component Logic** - Computed properties, methods

### Integration Tests Needed
1. **User Flows** - Login, add stock, view portfolio
2. **API Integration** - All store actions
3. **Form Submissions** - All CRUD operations

### E2E Tests Needed
1. **Critical Paths** - User registration → Add first stock → View dashboard
2. **Error Scenarios** - Network failures, validation errors

---

## Success Metrics

### Code Quality
- ❌ Zero `any` types in production code
- ❌ Zero console.logs in production
- ❌ 100% TypeScript strict mode compliance
- ❌ < 300 lines per component
- ❌ < 80% code duplication reduction

### Performance
- ❌ < 2s initial page load
- ❌ < 100ms component render time
- ❌ Lighthouse score > 90

### Maintainability
- ❌ Consistent coding patterns across codebase
- ❌ Clear separation of concerns
- ❌ Comprehensive documentation
- ❌ Easy onboarding for new developers

---

## Additional Resources

### Recommended Reading
- [Nuxt 3 Best Practices](https://nuxt.com/docs/guide/going-further/best-practices)
- [Vue 3 Composition API Guide](https://vuejs.org/guide/extras/composition-api-faq.html)
- [TypeScript Best Practices](https://www.typescriptlang.org/docs/handbook/declaration-files/do-s-and-don-ts.html)
- [Pinia Store Pattern Guide](https://pinia.vuejs.org/core-concepts/)

### Tools
- ESLint with TypeScript rules
- Prettier for consistent formatting
- Vite for build optimization
- Vitest for unit testing

---

## Conclusion

This refactoring plan addresses critical issues while improving code maintainability, type safety, and developer experience. Implementation should be incremental, starting with critical fixes and gradually moving to architectural improvements.

**Estimated Total Effort**: 4-6 weeks (1 developer)
**Recommended Approach**: Implement by priority phases, with regular code reviews and testing at each phase.

---

**Document Version**: 1.0
**Last Updated**: 2025-10-18
**Next Review**: After Phase 1 completion
