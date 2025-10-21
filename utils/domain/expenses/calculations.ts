/**
 * Expense Domain - Calculation Functions
 * Pure functions for expense-related calculations and conversions
 */

/**
 * Time conversion constants
 * Used for converting between different expense frequencies
 */
export const TIME_CONSTANTS = {
  WEEKS_PER_MONTH: 4.33, // Average weeks in a month (52 weeks / 12 months)
  WEEKS_PER_YEAR: 52,
  MONTHS_PER_YEAR: 12,
  DAYS_PER_WEEK: 7,
  DAYS_PER_MONTH: 30.44, // Average days in a month (365.25 / 12)
  DAYS_PER_YEAR: 365.25, // Account for leap years
} as const;

/**
 * Expense frequency enum values
 */
export enum ExpenseFrequency {
  DAILY = 1,
  WEEKLY = 2,
  BIWEEKLY = 3,
  MONTHLY = 4,
  QUARTERLY = 5,
  ANNUALLY = 6,
}

/**
 * Convert an expense amount to monthly equivalent
 * @param amount - Expense amount
 * @param frequency - Expense frequency (1-6)
 * @returns Monthly equivalent amount
 * @example
 * ```ts
 * convertToMonthlyAmount(100, ExpenseFrequency.WEEKLY) // Returns 433
 * convertToMonthlyAmount(1200, ExpenseFrequency.ANNUALLY) // Returns 100
 * ```
 */
export function convertToMonthlyAmount(amount: number, frequency: number): number {
  if (amount <= 0) return 0;

  switch (frequency) {
    case ExpenseFrequency.DAILY:
      return amount * TIME_CONSTANTS.DAYS_PER_MONTH;
    case ExpenseFrequency.WEEKLY:
      return amount * TIME_CONSTANTS.WEEKS_PER_MONTH;
    case ExpenseFrequency.BIWEEKLY:
      return amount * (TIME_CONSTANTS.WEEKS_PER_MONTH / 2);
    case ExpenseFrequency.MONTHLY:
      return amount;
    case ExpenseFrequency.QUARTERLY:
      return amount / 3;
    case ExpenseFrequency.ANNUALLY:
      return amount / TIME_CONSTANTS.MONTHS_PER_YEAR;
    default:
      return amount; // Default to monthly if unknown frequency
  }
}

/**
 * Convert a monthly amount to the target frequency
 * @param monthlyAmount - Monthly expense amount
 * @param targetFrequency - Target frequency (1-6)
 * @returns Amount in target frequency
 * @example
 * ```ts
 * convertFromMonthlyAmount(100, ExpenseFrequency.ANNUALLY) // Returns 1200
 * convertFromMonthlyAmount(433, ExpenseFrequency.WEEKLY) // Returns ~100
 * ```
 */
export function convertFromMonthlyAmount(monthlyAmount: number, targetFrequency: number): number {
  if (monthlyAmount <= 0) return 0;

  switch (targetFrequency) {
    case ExpenseFrequency.DAILY:
      return monthlyAmount / TIME_CONSTANTS.DAYS_PER_MONTH;
    case ExpenseFrequency.WEEKLY:
      return monthlyAmount / TIME_CONSTANTS.WEEKS_PER_MONTH;
    case ExpenseFrequency.BIWEEKLY:
      return monthlyAmount / (TIME_CONSTANTS.WEEKS_PER_MONTH / 2);
    case ExpenseFrequency.MONTHLY:
      return monthlyAmount;
    case ExpenseFrequency.QUARTERLY:
      return monthlyAmount * 3;
    case ExpenseFrequency.ANNUALLY:
      return monthlyAmount * TIME_CONSTANTS.MONTHS_PER_YEAR;
    default:
      return monthlyAmount; // Default to monthly if unknown frequency
  }
}

/**
 * Calculate annual total from an expense
 * @param amount - Expense amount
 * @param frequency - Expense frequency (1-6)
 * @returns Annual total
 * @example
 * ```ts
 * calculateAnnualTotal(100, ExpenseFrequency.MONTHLY) // Returns 1200
 * calculateAnnualTotal(500, ExpenseFrequency.WEEKLY) // Returns 26000
 * ```
 */
export function calculateAnnualTotal(amount: number, frequency: number): number {
  const monthlyAmount = convertToMonthlyAmount(amount, frequency);
  return monthlyAmount * TIME_CONSTANTS.MONTHS_PER_YEAR;
}

/**
 * Convert between any two frequencies
 * @param amount - Amount in source frequency
 * @param sourceFrequency - Source frequency (1-6)
 * @param targetFrequency - Target frequency (1-6)
 * @returns Amount in target frequency
 * @example
 * ```ts
 * convertBetweenFrequencies(100, ExpenseFrequency.WEEKLY, ExpenseFrequency.ANNUALLY)
 * // Returns 5200
 * ```
 */
export function convertBetweenFrequencies(
  amount: number,
  sourceFrequency: number,
  targetFrequency: number
): number {
  if (amount <= 0) return 0;
  if (sourceFrequency === targetFrequency) return amount;

  const monthlyAmount = convertToMonthlyAmount(amount, sourceFrequency);
  return convertFromMonthlyAmount(monthlyAmount, targetFrequency);
}

/**
 * Calculate total expenses from multiple expense items
 * @param expenses - Array of expenses with amount and frequency
 * @returns Total monthly expenses
 * @example
 * ```ts
 * calculateTotalMonthlyExpenses([
 *   { amount: 100, frequency: ExpenseFrequency.WEEKLY },
 *   { amount: 1200, frequency: ExpenseFrequency.ANNUALLY }
 * ]) // Returns 533
 * ```
 */
export function calculateTotalMonthlyExpenses(
  expenses: Array<{ amount: number; frequency: number }>
): number {
  return expenses.reduce((total, expense) => {
    return total + convertToMonthlyAmount(expense.amount, expense.frequency);
  }, 0);
}

/**
 * Get frequency label for display
 * @param frequency - Frequency number (1-6)
 * @returns Human-readable frequency label
 * @example
 * ```ts
 * getFrequencyLabel(ExpenseFrequency.WEEKLY) // Returns "Weekly"
 * ```
 */
export function getFrequencyLabel(frequency: number): string {
  switch (frequency) {
    case ExpenseFrequency.DAILY:
      return 'Daily';
    case ExpenseFrequency.WEEKLY:
      return 'Weekly';
    case ExpenseFrequency.BIWEEKLY:
      return 'Bi-weekly';
    case ExpenseFrequency.MONTHLY:
      return 'Monthly';
    case ExpenseFrequency.QUARTERLY:
      return 'Quarterly';
    case ExpenseFrequency.ANNUALLY:
      return 'Annually';
    default:
      return 'Unknown';
  }
}

/**
 * Convert expense amount to annual amount based on string frequency
 * Used for investment plan calculations that use string-based frequencies
 * @param amount - Expense amount
 * @param frequency - Frequency as string ('Weekly', 'Monthly', 'Quarterly', 'Yearly')
 * @returns Annual amount
 * @example
 * ```ts
 * convertToAnnualAmount(1000, 'Monthly') // Returns 12000
 * convertToAnnualAmount(500, 'Weekly') // Returns 26000
 * ```
 */
export function convertToAnnualAmount(amount: number, frequency: string): number {
  if (amount <= 0) return 0;

  switch (frequency.toLowerCase()) {
    case 'weekly':
      return amount * TIME_CONSTANTS.WEEKS_PER_YEAR;
    case 'monthly':
      return amount * TIME_CONSTANTS.MONTHS_PER_YEAR;
    case 'quarterly':
      return amount * 4;
    case 'yearly':
    case 'annual':
    case 'annually':
      return amount;
    default:
      // Default to monthly if unknown
      return amount * TIME_CONSTANTS.MONTHS_PER_YEAR;
  }
}

/**
 * Convert expense amount to monthly amount based on string frequency
 * Used for investment plan calculations that use string-based frequencies
 * @param amount - Expense amount
 * @param frequency - Frequency as string ('Weekly', 'Monthly', 'Quarterly', 'Yearly')
 * @returns Monthly amount
 * @example
 * ```ts
 * convertToMonthlyAmountFromString(1200, 'Yearly') // Returns 100
 * convertToMonthlyAmountFromString(100, 'Weekly') // Returns 433
 * ```
 */
export function convertToMonthlyAmountFromString(amount: number, frequency: string): number {
  if (amount <= 0) return 0;

  switch (frequency.toLowerCase()) {
    case 'weekly':
      return amount * TIME_CONSTANTS.WEEKS_PER_MONTH;
    case 'monthly':
      return amount;
    case 'quarterly':
      return amount / 3;
    case 'yearly':
    case 'annual':
    case 'annually':
      return amount / TIME_CONSTANTS.MONTHS_PER_YEAR;
    default:
      // Default to monthly if unknown
      return amount;
  }
}
