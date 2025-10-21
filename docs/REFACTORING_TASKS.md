# Refactoring Implementation Tasks

**Reference Document**: [REFACTORING_PLAN.md](./REFACTORING_PLAN.md)
**Status**: Not Started
**Started**: TBD
**Target Completion**: TBD

---

## Quick Links

- [Implementation Strategy](./REFACTORING_PLAN.md#implementation-strategy)
- [Component Import Strategy](./REFACTORING_PLAN.md#component-import--naming-strategy)
- [Business Logic Architecture](./REFACTORING_PLAN.md#business-logic-architecture)

---

## Phase 1: Foundation (Week 1) - Zero Breaking Changes
**Goal**: Add new infrastructure without modifying existing code
**Plan Reference**: [Phase 1 Details](./REFACTORING_PLAN.md#phase-1-foundation-week-1---zero-breaking-changes)

### 1.1 Setup & Configuration
- [ ] **T1.1.1** - Configure `nuxt.config.ts` with component paths (pathPrefix: false)
  - *Plan Section*: Component Import & Naming Strategy
  - *Files*: `nuxt.config.ts`
  - *Estimated Time*: 15 min

- [ ] **T1.1.2** - Create `.vscode/settings.json` for IDE auto-complete
  - *Plan Section*: Component Import & Naming Strategy
  - *Files*: `.vscode/settings.json`
  - *Estimated Time*: 10 min

### 1.2 Domain Model Structure
- [ ] **T1.2.1** - Create domain directory structure
  - *Plan Section*: Business Logic Architecture
  - *Commands*: `mkdir -p utils/domain/{stocks,portfolio,expenses,accounts}`
  - *Estimated Time*: 5 min

- [ ] **T1.2.2** - Create `utils/domain/index.ts` barrel export
  - *Plan Section*: Business Logic Architecture
  - *Files*: `utils/domain/index.ts`
  - *Estimated Time*: 10 min

### 1.3 Utility Functions - Stocks Domain
- [ ] **T1.3.1** - Create `utils/domain/stocks/calculations.ts`
  - *Plan Section*: Business Logic Architecture → Stock Domain Model
  - *Functions*: calculateAnnualDividendPerShare, calculateMonthlyDividend, calculateTargetMonthlyDividend, calculateEstimatedShares
  - *Estimated Time*: 45 min

- [ ] **T1.3.2** - Create `utils/domain/stocks/index.ts`
  - *Plan Section*: Business Logic Architecture
  - *Files*: `utils/domain/stocks/index.ts`
  - *Estimated Time*: 5 min

### 1.4 Utility Functions - Portfolio Domain
- [ ] **T1.4.1** - Create `utils/domain/portfolio/calculations.ts`
  - *Plan Section*: Business Logic Architecture → Portfolio Domain
  - *Functions*: calculatePortfolioValue, calculateGainLoss, calculateGainLossPercentage, calculateAverageYield, calculateWeightedAverageYield
  - *Estimated Time*: 45 min

- [ ] **T1.4.2** - Create `utils/domain/portfolio/index.ts`
  - *Plan Section*: Business Logic Architecture
  - *Files*: `utils/domain/portfolio/index.ts`
  - *Estimated Time*: 5 min

### 1.5 Utility Functions - Expenses Domain
- [ ] **T1.5.1** - Create `utils/domain/expenses/calculations.ts`
  - *Plan Section*: Business Logic Architecture → Expense Domain
  - *Functions*: convertToMonthlyAmount, convertFromMonthlyAmount, calculateAnnualTotal
  - *Constants*: TIME_CONSTANTS (WEEKS_PER_MONTH: 4.33, etc.)
  - *Estimated Time*: 30 min

- [ ] **T1.5.2** - Create `utils/domain/expenses/index.ts`
  - *Plan Section*: Business Logic Architecture
  - *Files*: `utils/domain/expenses/index.ts`
  - *Estimated Time*: 5 min

### 1.6 Shared Utilities
- [ ] **T1.6.1** - Create `utils/logger.ts`
  - *Plan Section*: Critical Issues → Production Console Logs
  - *Functions*: debug, info, warn, error (with import.meta.dev check)
  - *Estimated Time*: 20 min

- [ ] **T1.6.2** - Enhance `utils/formatters.ts` with missing functions
  - *Plan Section*: Code Duplication → Duplicate Formatting Functions
  - *Functions*: formatFrequency, formatRelativeTime
  - *Estimated Time*: 30 min

### 1.7 TypeScript Types
- [ ] **T1.7.1** - Add `ApiResponse<T>`, `ApiError` types to `types/api.ts`
  - *Plan Section*: Type Safety → Eliminate 'any' Types
  - *Files*: `types/api.ts`
  - *Estimated Time*: 20 min

- [ ] **T1.7.2** - Add `StockChartData`, `PricePoint`, `DividendPoint`, `ChartMeta` types
  - *Plan Section*: Type Safety → Eliminate 'any' Types
  - *Files*: `types/api.ts`
  - *Estimated Time*: 15 min

- [ ] **T1.7.3** - Add `ExpenseSummary` type to `types/expense.ts`
  - *Plan Section*: Type Safety → Eliminate 'any' Types
  - *Files*: `types/expense.ts`
  - *Estimated Time*: 15 min

### 1.8 Composables
- [ ] **T1.8.1** - Create `composables/useApiError.ts`
  - *Plan Section*: Store Architecture → Centralized Error Handling
  - *Functions*: formatError, handleApiError
  - *Estimated Time*: 30 min

- [ ] **T1.8.2** - Create `composables/useClickOutside.ts`
  - *Plan Section*: Performance Optimizations → Optimize Event Listeners
  - *Functions*: useClickOutside hook
  - *Estimated Time*: 25 min

- [ ] **T1.8.3** - Create `composables/useModal.ts`
  - *Plan Section*: Developer Experience → Create Comprehensive Composables
  - *Functions*: open, close, toggle
  - *Estimated Time*: 20 min

### 1.9 Testing Phase 1
- [ ] **T1.9.1** - Write unit tests for `utils/domain/stocks/calculations.ts`
  - *Tests*: All calculation functions with edge cases
  - *Coverage Target*: 100%
  - *Estimated Time*: 1 hour

- [ ] **T1.9.2** - Write unit tests for `utils/domain/portfolio/calculations.ts`
  - *Tests*: All calculation functions with edge cases
  - *Coverage Target*: 100%
  - *Estimated Time*: 1 hour

- [ ] **T1.9.3** - Write unit tests for `utils/domain/expenses/calculations.ts`
  - *Tests*: All conversion functions with different frequencies
  - *Coverage Target*: 100%
  - *Estimated Time*: 45 min

- [ ] **T1.9.4** - Write unit tests for `composables/useApiError.ts`
  - *Tests*: Error formatting with different error structures
  - *Coverage Target*: 100%
  - *Estimated Time*: 30 min

### 1.10 Phase 1 Verification
- [ ] **T1.10.1** - Run full test suite (`npm run test`)
  - *Expected*: All tests pass, no new failures
  - *Estimated Time*: 5 min

- [ ] **T1.10.2** - TypeScript type check (`npm run type-check` or `npx tsc --noEmit`)
  - *Expected*: No new TypeScript errors
  - *Estimated Time*: 5 min

- [ ] **T1.10.3** - Build application (`npm run build`)
  - *Expected*: Build succeeds
  - *Estimated Time*: 2 min

- [ ] **T1.10.4** - Start dev server and verify app works unchanged
  - *Expected*: App runs exactly as before
  - *Estimated Time*: 10 min

**Phase 1 Checkpoint**: All new utilities exist, tested, but NOT used in existing code yet.

---

## Phase 1B: Investment Plan Foundation (Added 2025-10-20)
**Goal**: Create domain functions and fix critical issues in investment plan code
**Plan Reference**: [Investment Plan Issues](./REFACTORING_PLAN.md#investment-plan-features---critical-duplication-issues)
**Priority**: 🔴 **CRITICAL - Must complete before Phase 2**

### 1B.1 Investment Plan Domain Models
- [ ] **T1B.1.1** - Create `utils/domain/plans/calculations.ts`
  - *Plan Section*: Investment Plan Features → Missing Domain Functions
  - *Functions*: calculateCoveragePercentage, calculateCoverageGap, calculateTotalAnnualExpenses, calculateTotalProjectedDividends, calculateAverageCoverage, calculateTotalTargetAmount
  - *Estimated Time*: 1 hour

- [ ] **T1B.1.2** - Create `utils/domain/plans/index.ts`
  - *Content*: Barrel export for plan calculations
  - *Estimated Time*: 5 min

- [ ] **T1B.1.3** - Create `utils/domain/transactions/calculations.ts`
  - *Plan Section*: Investment Plan Features → Missing Domain Functions
  - *Functions*: calculateTransactionTotalCost, calculateTransactionGainLoss, calculateTransactionGainLossPercent
  - *Estimated Time*: 45 min

- [ ] **T1B.1.4** - Create `utils/domain/transactions/index.ts`
  - *Content*: Barrel export for transaction calculations
  - *Estimated Time*: 5 min

- [ ] **T1B.1.5** - Update `utils/domain/index.ts` to include plans and transactions
  - *Add*: export * from './plans', export * from './transactions'
  - *Estimated Time*: 5 min

### 1B.2 Move Calculation Logic from Formatters
- [ ] **T1B.2.1** - Move `calculateAnnualFromFrequency` from formatters to domain
  - *Plan Section*: Investment Plan Features → Calculation Logic in Wrong Layer
  - *From*: `utils/formatters.ts` line 135
  - *To*: `utils/domain/expenses/calculations.ts` (already has convertToAnnualAmount - verify compatibility)
  - *Action*: Deprecate in formatters.ts, add comment to use domain function
  - *Estimated Time*: 20 min

- [ ] **T1B.2.2** - Move `calculateMonthlyFromFrequency` from formatters to domain
  - *From*: `utils/formatters.ts` line 154
  - *To*: `utils/domain/expenses/calculations.ts` (already has convertToMonthlyAmount - verify compatibility)
  - *Action*: Deprecate in formatters.ts, add comment to use domain function
  - *Estimated Time*: 20 min

- [ ] **T1B.2.3** - Remove `formatCoveragePercent` from formatters
  - *Plan Section*: Investment Plan Features → Calculation Logic in Wrong Layer
  - *From*: `utils/formatters.ts` line 110
  - *Replace with*: Pure formatting function (no calculation logic)
  - *Note*: Coverage percentage calculation should use calculateCoveragePercentage from domain
  - *Estimated Time*: 15 min

### 1B.3 Fix TypeScript Types for Investment Plans
- [ ] **T1B.3.1** - Fix `any[]` types in `types/plan.ts`
  - *Plan Section*: Investment Plan Features → Missing TypeScript Types
  - *Changes*: Lines 82-83, replace `any[]` with proper types (Expense[], StockWithHoldings[])
  - *Add imports*: import Expense, StockWithHoldings
  - *Estimated Time*: 15 min

- [ ] **T1B.3.2** - Fix `any` types in `server/services/investment-plan-service.ts`
  - *Changes*: Lines 33-39, replace `any` with proper types
  - *Remove duplicate interface*: Use types from `types/plan.ts`
  - *Estimated Time*: 20 min

- [ ] **T1B.3.3** - Review and fix `types/transaction.ts`
  - *Plan Section*: Investment Plan Features → Missing TypeScript Types
  - *Note*: TransactionWithDetails has calculated fields (totalCost, currentValue, gainLoss, etc.)
  - *Decision*: Keep interface as-is for now (API response type), document that values should be calculated
  - *Estimated Time*: 10 min

### 1B.4 Testing for Investment Plan Domain Functions
- [ ] **T1B.4.1** - Write unit tests for `utils/domain/plans/calculations.ts`
  - *Tests*: All plan calculation functions
  - *Coverage Target*: 100%
  - *Edge Cases*: Zero target, negative values, empty arrays
  - *Estimated Time*: 1 hour

- [ ] **T1B.4.2** - Write unit tests for `utils/domain/transactions/calculations.ts`
  - *Tests*: All transaction calculation functions
  - *Coverage Target*: 100%
  - *Edge Cases*: Zero shares, zero fees, negative prices
  - *Estimated Time*: 45 min

### 1B.5 Create Investment Plan Composable
- [ ] **T1B.5.1** - Create `composables/usePlanHelpers.ts`
  - *Plan Section*: Investment Plan Features → Duplicate UI Helper Functions
  - *Functions*: getStatusVariant, getCoverageColor, getCoverageBarColor, getContributionVariant
  - *Purpose*: Eliminate duplicate UI helper logic across PlanCard.vue, Step2, Step3
  - *Estimated Time*: 30 min

- [ ] **T1B.5.2** - Write tests for `composables/usePlanHelpers.ts`
  - *Tests*: All helper functions return correct values
  - *Coverage Target*: 100%
  - *Estimated Time*: 20 min

### 1B.6 Replace Console Usage in Investment Plan Files
- [ ] **T1B.6.1** - Replace console.* in `stores/investmentPlans.ts`
  - *Plan Section*: Investment Plan Features → Console Usage Instead of Logger
  - *Changes*: Import logger, replace 4 console.error with logger.error
  - *Lines*: 53, 68, 91, 122, 147, 168, 184, 207, 223, 243, 252
  - *Estimated Time*: 20 min

- [ ] **T1B.6.2** - Replace console.* in `stores/planTransactions.ts`
  - *Changes*: Import logger
  - *Replace*: 4 console.log → logger.debug, 3 console.error → logger.error, 1 console.warn → logger.warn
  - *Lines*: 59, 69, 76, 81, 107, 137, 158
  - *Estimated Time*: 15 min

- [ ] **T1B.6.3** - Replace console.* in plan wizard components
  - *Files*: CreatePlanWizard.vue, Step1PlanInfo.vue, Step2StockSelection.vue
  - *Changes*: Replace all console.log with logger.debug
  - *Estimated Time*: 30 min

### 1B.7 Replace Error Handling in Investment Plan Stores
- [ ] **T1B.7.1** - Update error handling in `stores/investmentPlans.ts`
  - *Plan Section*: Investment Plan Features → Error Handling Not Using Utilities
  - *Changes*: Import useApiError, replace manual error handling in all 12 catch blocks
  - *Pattern*: Replace `err.data?.error?.message || 'Default'` with `handleApiError(err, error, 'Default')`
  - *Estimated Time*: 45 min

- [ ] **T1B.7.2** - Update error handling in `stores/planTransactions.ts`
  - *Changes*: Import useApiError, replace manual error handling in 4 catch blocks
  - *Estimated Time*: 20 min

### 1B.8 Phase 1B Verification
- [ ] **T1B.8.1** - Run full test suite for investment plan functions
  - *Expected*: All new tests pass, 100% coverage for domain functions
  - *Estimated Time*: 5 min

- [ ] **T1B.8.2** - TypeScript type check
  - *Expected*: No errors from type fixes in types/plan.ts and types/transaction.ts
  - *Estimated Time*: 5 min

- [ ] **T1B.8.3** - Build application
  - *Expected*: Build succeeds with no errors
  - *Estimated Time*: 2 min

- [ ] **T1B.8.4** - Verify investment plan features still work
  - *Test*: Open investment plans page, create plan wizard, view existing plans
  - *Expected*: All features work unchanged
  - *Estimated Time*: 15 min

**Phase 1B Checkpoint**: All investment plan domain functions exist and tested, console/error handling fixed, zero breaking changes.

**IMPORTANT**: Phase 1B MUST be completed before starting Phase 2. The investment plan code uses duplicate calculation logic that needs to be centralized first.

---

## Phase 2: Gradual Adoption (Week 2-3) - Controlled Migration
**Goal**: Migrate one component/store at a time
**Plan Reference**: [Phase 2 Details](./REFACTORING_PLAN.md#phase-2-gradual-adoption-week-2-3---controlled-migration)

### 2.1 Component Migration - StockCard.vue
- [ ] **T2.1.1** - Migrate `components/StockCard.vue` to use domain models
  - *Plan Section*: Phase 2 → Migration Pattern
  - *Changes*: Replace inline calculations with imports from `~/utils/domain`
  - *Functions*: calculateMonthlyDividend, calculateGainLoss
  - *Test*: Visual regression, unit tests
  - *Estimated Time*: 1 hour

- [ ] **T2.1.2** - Remove duplicate formatters from `components/StockCard.vue`
  - *Changes*: Import formatCurrency, formatDate from `~/utils/formatters`
  - *Remove*: Lines 228-258 (duplicate functions)
  - *Test*: Visual regression
  - *Estimated Time*: 30 min

- [ ] **T2.1.3** - Deploy and monitor StockCard changes
  - *Actions*: Commit, deploy, monitor for 24 hours
  - *Estimated Time*: 15 min

### 2.2 Component Migration - ListRowCard.vue
- [ ] **T2.2.1** - Migrate `components/Stock/ListRowCard.vue` to use domain models
  - *Plan Section*: Detailed Recommendations → ListRowCard
  - *Changes*: Replace all inline calculations (lines 257-295)
  - *Test*: Visual regression, interactions (menu positioning)
  - *Estimated Time*: 1.5 hours

- [ ] **T2.2.2** - Remove duplicate formatters from ListRowCard
  - *Changes*: Import from `~/utils/formatters`
  - *Test*: Visual parity
  - *Estimated Time*: 20 min

- [ ] **T2.2.3** - Deploy and monitor ListRowCard changes
  - *Estimated Time*: 15 min

### 2.3 Store Migration - stockChart.ts
- [ ] **T2.3.1** - Replace console.logs with logger in `stores/stockChart.ts`
  - *Plan Section*: Critical Issues → Production Console Logs
  - *Changes*: Import logger, replace all console.log with logger.debug
  - *Remove*: Lines 40-68 console.logs
  - *Estimated Time*: 20 min

- [ ] **T2.3.2** - Convert `stores/stockChart.ts` to Composition API
  - *Plan Section*: Store Architecture → Inconsistent Store Patterns
  - *Changes*: Convert Options API → Composition API
  - *Test*: Store state/actions behavior unchanged
  - *Estimated Time*: 1 hour

- [ ] **T2.3.3** - Add proper types to `stores/stockChart.ts`
  - *Changes*: Replace `any[]` with PricePoint[], DividendPoint[], ChartMeta
  - *Estimated Time*: 30 min

- [ ] **T2.3.4** - Replace inline formatCurrency with import
  - *Changes*: Import from `~/utils/formatters`
  - *Remove*: Lines 24-29
  - *Estimated Time*: 10 min

- [ ] **T2.3.5** - Test and deploy stockChart store
  - *Test*: Chart displays correctly, state updates work
  - *Estimated Time*: 30 min

### 2.4 Store Migration - accounts.ts
- [ ] **T2.4.1** - Create `stores/accountsNew.ts` with Composition API
  - *Plan Section*: Phase 4 → Parallel Stores Pattern
  - *Changes*: Copy accounts.ts, convert to Composition API
  - *Estimated Time*: 1.5 hours

- [ ] **T2.4.2** - Add centralized error handling to accountsNew
  - *Changes*: Use useApiError() in all actions
  - *Estimated Time*: 30 min

- [ ] **T2.4.3** - Write comparison tests (old vs new store)
  - *Test*: State, getters, actions return identical results
  - *Estimated Time*: 1 hour

- [ ] **T2.4.4** - Migrate one page to use accountsNew (test in production)
  - *Page*: `pages/accounts/index.vue`
  - *Estimated Time*: 20 min

- [ ] **T2.4.5** - Migrate remaining pages to accountsNew
  - *Pages*: `pages/accounts/[id].vue`
  - *Estimated Time*: 15 min

- [ ] **T2.4.6** - Rename accountsNew → accounts, delete old
  - *Estimated Time*: 10 min

### 2.5 Store Migration - stocks.ts (Cleanup Only)
- [ ] **T2.5.1** - Remove formatters from `stores/stocks.ts` (lines 391-396)
  - *Plan Section*: Detailed Recommendations → stores/stocks.ts
  - *Changes*: Components import formatters directly
  - *Estimated Time*: 15 min

- [ ] **T2.5.2** - Replace `any` type on line 86 with proper sort type
  - *Changes*: Create SortValue type (string | number)
  - *Estimated Time*: 20 min

- [ ] **T2.5.3** - Refactor computed properties to use domain models
  - *Changes*: Import calculatePortfolioValue, calculateAverageYield
  - *Estimated Time*: 30 min

### 2.6 Store Migration - expenses.ts
- [ ] **T2.6.1** - Fix `summary` type in `stores/expenses.ts`
  - *Plan Section*: Detailed Recommendations → stores/expenses.ts
  - *Changes*: Line 10: `ref<any>` → `ref<ExpenseSummary | null>`
  - *Estimated Time*: 10 min

- [ ] **T2.6.2** - Extract duplicate frequency conversion logic
  - *Changes*: Import convertToMonthlyAmount from domain
  - *Remove*: Lines 146-160, 179-192 (use getMonthlyAmount wrapper)
  - *Estimated Time*: 30 min

- [ ] **T2.6.3** - Replace magic number 4.33 with TIME_CONSTANTS
  - *Changes*: Import TIME_CONSTANTS from domain
  - *Estimated Time*: 10 min

### 2.7 Investment Plan Components Migration
- [ ] **T2.7.1** - Migrate `server/services/investment-plan-service.ts` to use domain functions
  - *Plan Section*: Investment Plan Features → Expense Frequency Conversion
  - *Changes*: Lines 66-86, replace inline switch with convertToAnnualAmount from domain
  - *Changes*: Lines 322-344, use calculateEstimatedShares, calculateMonthlyDividend from domain
  - *Test*: API endpoints return identical data
  - *Estimated Time*: 1 hour

- [ ] **T2.7.2** - Migrate `components/plans/wizard/Step1PlanInfo.vue` to use domain functions
  - *Plan Section*: Investment Plan Features → Duplicate Calculations
  - *Changes*: Lines 277-282, use domain functions (already using calculateAnnualFromFrequency, verify)
  - *Test*: Wizard step 1 works, target calculation correct
  - *Estimated Time*: 30 min

- [ ] **T2.7.3** - Migrate `components/plans/wizard/Step2StockSelection.vue` to use domain functions
  - *Changes*: Lines 448-462, replace inline calculations with domain functions
  - *Remove*: calculateShares, calculateProjectedAnnualDividends, calculateProjectedMonthlyDividends
  - *Import*: calculateEstimatedShares, calculateMonthlyDividend from domain
  - *Use*: usePlanHelpers for getCoverageBarColor
  - *Test*: Stock selection works, dividend projections correct
  - *Estimated Time*: 45 min

- [ ] **T2.7.4** - Migrate `components/plans/wizard/Step3CoverageReview.vue` to use domain functions
  - *Changes*: Lines 342-380, replace all inline calculations
  - *Remove*: calculateShares, calculateProjectedAnnualDividends, calculateProjectedMonthlyDividends, getExpenseAnnualAmount, getExpenseMonthlyAmount
  - *Import*: Domain functions and usePlanHelpers
  - *Test*: Coverage review displays correctly, recommendations work
  - *Estimated Time*: 1 hour

- [ ] **T2.7.5** - Migrate `components/plans/PlanCard.vue` to use composables
  - *Changes*: Lines 126-149, replace inline functions with usePlanHelpers
  - *Remove*: getStatusVariant, getCoverageColor, getCoverageBarColor
  - *Test*: Plan cards display correctly with proper styling
  - *Estimated Time*: 30 min

- [ ] **T2.7.6** - Update `stores/investmentPlans.ts` to use domain functions
  - *Changes*: Lines 338-359, replace inline calculations with domain functions
  - *Use*: calculateAverageCoverage, calculateTotalTargetAmount from domain
  - *Test*: Store computed properties return same values
  - *Estimated Time*: 30 min

- [ ] **T2.7.7** - Test all investment plan features end-to-end
  - *Test*: Create new plan through wizard
  - *Test*: View plan details
  - *Test*: Edit plan (add/remove stocks, expenses)
  - *Test*: Delete plan
  - *Test*: Coverage calculations are accurate
  - *Estimated Time*: 30 min

### 2.8 Event Listener Cleanup - Critical Fixes
- [ ] **T2.8.1** - Fix event listeners in `components/AddStockModal.vue`
  - *Plan Section*: Performance Optimizations → Event Listeners
  - *Changes*: Lines 153-164, add onBeforeUnmount cleanup
  - *Estimated Time*: 15 min

- [ ] **T2.8.2** - Fix event listeners in `components/StockCard.vue`
  - *Changes*: Lines 281-286, add cleanup
  - *Estimated Time*: 10 min

- [ ] **T2.8.3** - Fix event listeners in `pages/dashboard.vue`
  - *Changes*: Lines 509-514, add cleanup
  - *Estimated Time*: 10 min

### 2.9 Phase 2 Testing & Verification
- [ ] **T2.9.1** - Run full test suite
  - *Expected*: All tests pass
  - *Estimated Time*: 5 min

- [ ] **T2.9.2** - Visual regression testing
  - *Tools*: Manual screenshots or automated (Percy/Chromatic)
  - *Estimated Time*: 30 min

- [ ] **T2.9.3** - Manual smoke testing checklist
  - *Plan Reference*: Testing Strategy → Manual Smoke Testing
  - *Tests*: Login, add stock, filters, sorting, view details, add expense, create investment plan
  - *Estimated Time*: 30 min

- [ ] **T2.9.4** - Performance benchmarking
  - *Test*: Lighthouse scores (should not regress > 5%)
  - *Estimated Time*: 15 min

**Phase 2 Checkpoint**: All stores use Composition API, domain models adopted, investment plan features migrated, no duplicated code.

---

## Phase 3: Architecture Improvements (Week 4-5)
**Goal**: Refactor large components, reorganize structure
**Plan Reference**: [Phase 3 Details](./REFACTORING_PLAN.md#phase-3-architectural-changes-week-4-5---parallel-components)

### 3.1 Component Organization - Move Files
- [ ] **T3.1.1** - Create new component directories
  - *Commands*: `mkdir -p components/{stocks,expenses,accounts,ui}`
  - *Estimated Time*: 5 min

- [ ] **T3.1.2** - Move stock components to `components/stocks/`
  - *Files*: StockCard.vue, AddStockModal.vue, StockChart.vue
  - *Note*: Git mv to preserve history
  - *Estimated Time*: 15 min

- [ ] **T3.1.3** - Move expense components to `components/expenses/`
  - *Files*: ExpenseCard.vue, ExpenseRowCard.vue, ExpenseSummary.vue, ExpenseFilters.vue, CreateExpenseModal.vue, EditExpenseModal.vue
  - *Estimated Time*: 15 min

- [ ] **T3.1.4** - Move account components to `components/accounts/`
  - *Files*: AccountCard.vue, AccountSummaryCard.vue, CreateAccountModal.vue
  - *Estimated Time*: 10 min

- [ ] **T3.1.5** - Move UI components to `components/ui/`
  - *Files*: Button.vue, Modal.vue, Card.vue, Input.vue, Badge.vue, RadioGroup.vue, StatCard.vue, Toggle.vue, ButtonGroup.vue
  - *Rename*: Add "Ui" prefix (Button.vue → UiButton.vue, etc.)
  - *Estimated Time*: 20 min

- [ ] **T3.1.6** - Move layout components to `components/layout/`
  - *Files*: AppHeader.vue, AppSidebar.vue, MobileNavigation.vue
  - *Rename*: Add "App" prefix if not present
  - *Estimated Time*: 10 min

- [ ] **T3.1.7** - Verify all imports work after reorganization
  - *Test*: App loads, no import errors
  - *Estimated Time*: 15 min

### 3.2 Create Missing UI Components
- [ ] **T3.2.1** - Create `components/ui/UiEmptyState.vue`
  - *Plan Section*: Component Structure → Reusable UI Components
  - *Props*: icon, title, description, actionLabel
  - *Estimated Time*: 30 min

- [ ] **T3.2.2** - Create `components/ui/UiLoadingSpinner.vue`
  - *Props*: size, color
  - *Estimated Time*: 20 min

- [ ] **T3.2.3** - Create `components/ui/UiErrorAlert.vue`
  - *Props*: error, dismissible
  - *Estimated Time*: 25 min

### 3.3 Break Down Large Pages - stocks/index.vue
- [ ] **T3.3.1** - Extract `components/stocks/StockPageHeader.vue`
  - *Plan Section*: Component Structure → Break Down Large Pages
  - *Content*: Lines 4-33 from stocks/index.vue
  - *Estimated Time*: 30 min

- [ ] **T3.3.2** - Extract `components/stocks/StockStatsCards.vue`
  - *Content*: Lines 44-93 (4 stat cards)
  - *Estimated Time*: 30 min

- [ ] **T3.3.3** - Extract `components/stocks/StockSearchBar.vue`
  - *Content*: Lines 96-194 (search, filters, sort, view toggle)
  - *Estimated Time*: 45 min

- [ ] **T3.3.4** - Extract `components/stocks/StockFiltersPanel.vue`
  - *Content*: Lines 197-282 (filters panel)
  - *Estimated Time*: 30 min

- [ ] **T3.3.5** - Update `pages/stocks/index.vue` to use new components
  - *Result*: Should be < 150 lines
  - *Test*: All functionality works
  - *Estimated Time*: 30 min

### 3.4 Break Down Large Pages - dashboard.vue
- [ ] **T3.4.1** - Extract `components/dashboard/DashboardStatsCards.vue`
  - *Content*: Lines 167-223 (4 metric cards)
  - *Estimated Time*: 30 min

- [ ] **T3.4.2** - Extract `components/dashboard/DashboardProgressCard.vue`
  - *Content*: Lines 226-248 (progress to FI card)
  - *Estimated Time*: 30 min

- [ ] **T3.4.3** - Extract `components/dashboard/DashboardDividendChart.vue`
  - *Content*: Lines 253-288 (dividend chart)
  - *Estimated Time*: 45 min

- [ ] **T3.4.4** - Extract `components/dashboard/DashboardTopHoldings.vue`
  - *Content*: Lines 291-347 (top holdings list)
  - *Estimated Time*: 30 min

- [ ] **T3.4.5** - Extract `components/dashboard/DashboardRecentActivity.vue`
  - *Content*: Lines 353-388 (recent activity)
  - *Estimated Time*: 30 min

- [ ] **T3.4.6** - Extract `components/dashboard/DashboardQuickActions.vue`
  - *Content*: Lines 391-427 (quick actions)
  - *Estimated Time*: 30 min

- [ ] **T3.4.7** - Update `pages/dashboard.vue` to use new components
  - *Result*: Should be < 200 lines
  - *Note*: Replace hardcoded data with API calls in future PR
  - *Estimated Time*: 30 min

### 3.5 Create Additional Composables
- [ ] **T3.5.1** - Create `composables/useConfirm.ts`
  - *Plan Section*: Developer Experience → Composables
  - *Functions*: confirm, handleConfirm, handleCancel
  - *Estimated Time*: 45 min

- [ ] **T3.5.2** - Create `composables/useToast.ts`
  - *Functions*: show, success, error, info, warning
  - *Estimated Time*: 1 hour

- [ ] **T3.5.3** - Create `composables/useDebounce.ts`
  - *Functions*: debounce hook for search inputs
  - *Estimated Time*: 30 min

### 3.6 Replace Native Confirm Dialogs
- [ ] **T3.6.1** - Replace `confirm()` in `pages/stocks/index.vue` (line 387)
  - *Plan Section*: Detailed Recommendations
  - *Use*: useConfirm composable
  - *Estimated Time*: 20 min

- [ ] **T3.6.2** - Find and replace other native confirm() calls
  - *Search*: Grep for `confirm(`
  - *Estimated Time*: 30 min

### 3.7 Phase 3 Testing & Verification
- [ ] **T3.7.1** - Run full test suite
  - *Estimated Time*: 5 min

- [ ] **T3.7.2** - Visual regression testing
  - *Test*: All pages look identical to before
  - *Estimated Time*: 30 min

- [ ] **T3.7.3** - Component interaction testing
  - *Test*: Modals, dropdowns, filters, sorting all work
  - *Estimated Time*: 20 min

- [ ] **T3.7.4** - Mobile responsive testing
  - *Test*: All layouts work on mobile
  - *Estimated Time*: 15 min

**Phase 3 Checkpoint**: Clean component structure, all pages < 300 lines, reusable UI components.

---

## Phase 4: Optimization & Polish (Week 6)
**Goal**: Performance optimization, documentation, final testing
**Plan Reference**: [Phase 4 Details](./REFACTORING_PLAN.md#phase-4-optimization--polish-week-6)

### 4.1 Computed Property Optimization
- [ ] **T4.1.1** - Break down `filteredStocks` computed in `stores/stocks.ts`
  - *Plan Section*: Performance Optimizations → Memoize Expensive Computations
  - *Changes*: Create searchFiltered, priceFiltered, yieldFiltered intermediates
  - *Estimated Time*: 45 min

- [ ] **T4.1.2** - Test performance improvement
  - *Test*: Measure filter/sort performance before/after
  - *Estimated Time*: 20 min

### 4.2 Lazy Loading
- [ ] **T4.2.1** - Lazy load `AddStockModal.vue`
  - *Plan Section*: Performance Optimizations → Lazy Load
  - *Change*: Use defineAsyncComponent
  - *Estimated Time*: 15 min

- [ ] **T4.2.2** - Lazy load other modals
  - *Files*: CreateExpenseModal, EditExpenseModal, CreateAccountModal
  - *Estimated Time*: 20 min

- [ ] **T4.2.3** - Lazy load `StockChart.vue` (if heavy)
  - *Estimated Time*: 10 min

### 4.3 Documentation - JSDoc Comments
- [ ] **T4.3.1** - Add JSDoc to all domain model functions
  - *Plan Section*: Developer Experience → JSDoc Comments
  - *Files*: All files in `utils/domain/`
  - *Include*: @param, @returns, @example for each function
  - *Estimated Time*: 2 hours

- [ ] **T4.3.2** - Add JSDoc to composables
  - *Files*: All files in `composables/`
  - *Estimated Time*: 1 hour

- [ ] **T4.3.3** - Add JSDoc to utility functions
  - *Files*: `utils/formatters.ts`, `utils/logger.ts`
  - *Estimated Time*: 30 min

### 4.4 Code Quality Final Pass
- [ ] **T4.4.1** - Search and fix remaining `any` types
  - *Command*: Grep for `: any` across codebase
  - *Target*: Zero `any` types in production code
  - *Estimated Time*: 1 hour

- [ ] **T4.4.2** - Search and fix remaining console.logs
  - *Command*: Grep for `console.log`
  - *Target*: Zero console.logs in production
  - *Estimated Time*: 30 min

- [ ] **T4.4.3** - Verify all formatters are centralized
  - *Check*: No inline formatter functions in components
  - *Estimated Time*: 30 min

### 4.5 Bundle Size Optimization
- [ ] **T4.5.1** - Analyze bundle size
  - *Command*: `npm run build` → check .nuxt/dist/
  - *Baseline*: Record current size
  - *Estimated Time*: 10 min

- [ ] **T4.5.2** - Review and optimize imports
  - *Check*: Use tree-shakeable imports
  - *Estimated Time*: 30 min

### 4.6 Final Testing Suite
- [ ] **T4.6.1** - Run full unit test suite
  - *Expected*: All tests pass, 90%+ coverage
  - *Estimated Time*: 5 min

- [ ] **T4.6.2** - Run TypeScript strict mode check
  - *Expected*: Zero errors
  - *Estimated Time*: 5 min

- [ ] **T4.6.3** - Run linter
  - *Command*: `npm run lint`
  - *Expected*: Zero errors
  - *Estimated Time*: 5 min

- [ ] **T4.6.4** - Run production build
  - *Command*: `npm run build`
  - *Expected*: Successful build
  - *Estimated Time*: 2 min

- [ ] **T4.6.5** - Lighthouse performance audit
  - *Target*: Score > 90
  - *Compare*: No regression > 5% from baseline
  - *Estimated Time*: 15 min

- [ ] **T4.6.6** - Full manual regression testing
  - *Checklist*: All features work (login, stocks, expenses, accounts, dashboard)
  - *Estimated Time*: 30 min

### 4.7 Documentation Updates
- [ ] **T4.7.1** - Update main README.md with new architecture
  - *Content*: Reference REFACTORING_PLAN.md, explain domain models
  - *Estimated Time*: 30 min

- [ ] **T4.7.2** - Create CONTRIBUTING.md guide
  - *Content*: Coding standards, where to put new code, testing requirements
  - *Estimated Time*: 45 min

- [ ] **T4.7.3** - Update this task list with final status
  - *Mark*: All tasks complete
  - *Estimated Time*: 10 min

**Phase 4 Checkpoint**: Production-ready, optimized, fully documented codebase.

---

## Success Metrics Verification

### Code Quality Metrics
- [ ] **M1** - Zero `any` types in production code ✓/✗
- [ ] **M2** - Zero console.logs in production ✓/✗
- [ ] **M3** - 100% TypeScript strict mode compliance ✓/✗
- [ ] **M4** - All components < 300 lines ✓/✗
- [ ] **M5** - 80%+ reduction in code duplication ✓/✗

### Performance Metrics
- [ ] **M6** - Initial page load < 2s ✓/✗
- [ ] **M7** - Component render time < 100ms ✓/✗
- [ ] **M8** - Lighthouse score > 90 ✓/✗
- [ ] **M9** - Bundle size not increased (or decreased) ✓/✗

### Maintainability Metrics
- [ ] **M10** - Consistent coding patterns (all stores Composition API) ✓/✗
- [ ] **M11** - Clear separation of concerns (domain models, stores, components) ✓/✗
- [ ] **M12** - Comprehensive JSDoc documentation ✓/✗
- [ ] **M13** - All business logic extracted to utils/domain ✓/✗

---

## Quick Reference: File Locations

### New Files Created (Phase 1)
```
utils/domain/
├── index.ts
├── stocks/
│   ├── index.ts
│   └── calculations.ts
├── portfolio/
│   ├── index.ts
│   └── calculations.ts
└── expenses/
    ├── index.ts
    └── calculations.ts

utils/
├── logger.ts
└── formatters.ts (enhanced)

composables/
├── useApiError.ts
├── useClickOutside.ts
├── useModal.ts
├── useConfirm.ts (Phase 3)
├── useToast.ts (Phase 3)
└── useDebounce.ts (Phase 3)

types/
└── api.ts (enhanced)

components/ui/
├── UiEmptyState.vue (Phase 3)
├── UiLoadingSpinner.vue (Phase 3)
└── UiErrorAlert.vue (Phase 3)
```

### Reorganized Structure (Phase 3)
```
components/
├── ui/          # All UI*.vue components
├── stocks/      # All stock components
├── expenses/    # All expense components
├── accounts/    # All account components
└── layout/      # All App*.vue components
```

---

## Notes & Lessons Learned

### Implementation Notes
- **Note 1**: [Add notes as you discover patterns or gotchas]
- **Note 2**: [Document any deviations from plan]
- **Note 3**: [Record performance improvements observed]

### Blockers Encountered
- **Blocker 1**: [Document any blockers and resolutions]
- **Blocker 2**: [Include workarounds used]

### Time Estimates vs Actuals
- **Phase 1 Estimated**: ~12 hours
- **Phase 1 Actual**: TBD
- **Phase 2 Estimated**: ~16 hours
- **Phase 2 Actual**: TBD
- **Phase 3 Estimated**: ~14 hours
- **Phase 3 Actual**: TBD
- **Phase 4 Estimated**: ~10 hours
- **Phase 4 Actual**: TBD

**Total Estimated**: ~52 hours (6.5 days)
**Total Actual**: TBD

---

**Last Updated**: 2025-10-18
**Updated By**: Initial creation
**Next Review**: After Phase 1 completion
