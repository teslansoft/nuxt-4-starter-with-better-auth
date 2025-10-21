import { describe, it, expect } from 'vitest';
import {
  TIME_CONSTANTS,
  ExpenseFrequency,
  convertToMonthlyAmount,
  convertFromMonthlyAmount,
  calculateAnnualTotal,
  convertBetweenFrequencies,
  calculateTotalMonthlyExpenses,
  getFrequencyLabel,
} from '~/utils/domain/expenses/calculations';

describe('Expense Domain - Calculations', () => {
  describe('TIME_CONSTANTS', () => {
    it('should have correct values', () => {
      expect(TIME_CONSTANTS.WEEKS_PER_MONTH).toBe(4.33);
      expect(TIME_CONSTANTS.WEEKS_PER_YEAR).toBe(52);
      expect(TIME_CONSTANTS.MONTHS_PER_YEAR).toBe(12);
      expect(TIME_CONSTANTS.DAYS_PER_WEEK).toBe(7);
      expect(TIME_CONSTANTS.DAYS_PER_MONTH).toBeCloseTo(30.44, 2);
      expect(TIME_CONSTANTS.DAYS_PER_YEAR).toBe(365.25);
    });
  });

  describe('convertToMonthlyAmount', () => {
    it('should convert daily expense to monthly', () => {
      const result = convertToMonthlyAmount(10, ExpenseFrequency.DAILY);
      expect(result).toBeCloseTo(304.4, 1);
    });

    it('should convert weekly expense to monthly', () => {
      const result = convertToMonthlyAmount(100, ExpenseFrequency.WEEKLY);
      expect(result).toBeCloseTo(433, 0);
    });

    it('should convert biweekly expense to monthly', () => {
      const result = convertToMonthlyAmount(500, ExpenseFrequency.BIWEEKLY);
      expect(result).toBeCloseTo(1082.5, 1);
    });

    it('should return monthly expense unchanged', () => {
      const result = convertToMonthlyAmount(1000, ExpenseFrequency.MONTHLY);
      expect(result).toBe(1000);
    });

    it('should convert quarterly expense to monthly', () => {
      const result = convertToMonthlyAmount(900, ExpenseFrequency.QUARTERLY);
      expect(result).toBe(300);
    });

    it('should convert annual expense to monthly', () => {
      const result = convertToMonthlyAmount(1200, ExpenseFrequency.ANNUALLY);
      expect(result).toBe(100);
    });

    it('should handle zero amount', () => {
      const result = convertToMonthlyAmount(0, ExpenseFrequency.WEEKLY);
      expect(result).toBe(0);
    });

    it('should handle negative amount', () => {
      const result = convertToMonthlyAmount(-100, ExpenseFrequency.WEEKLY);
      expect(result).toBe(0);
    });

    it('should handle unknown frequency as monthly', () => {
      const result = convertToMonthlyAmount(100, 99 as ExpenseFrequency);
      expect(result).toBe(100);
    });
  });

  describe('convertFromMonthlyAmount', () => {
    it('should convert monthly to daily', () => {
      const result = convertFromMonthlyAmount(304.4, ExpenseFrequency.DAILY);
      expect(result).toBeCloseTo(10, 1);
    });

    it('should convert monthly to weekly', () => {
      const result = convertFromMonthlyAmount(433, ExpenseFrequency.WEEKLY);
      expect(result).toBeCloseTo(100, 0);
    });

    it('should convert monthly to biweekly', () => {
      const result = convertFromMonthlyAmount(1082.5, ExpenseFrequency.BIWEEKLY);
      expect(result).toBeCloseTo(500, 0);
    });

    it('should return monthly unchanged', () => {
      const result = convertFromMonthlyAmount(1000, ExpenseFrequency.MONTHLY);
      expect(result).toBe(1000);
    });

    it('should convert monthly to quarterly', () => {
      const result = convertFromMonthlyAmount(300, ExpenseFrequency.QUARTERLY);
      expect(result).toBe(900);
    });

    it('should convert monthly to annually', () => {
      const result = convertFromMonthlyAmount(100, ExpenseFrequency.ANNUALLY);
      expect(result).toBe(1200);
    });

    it('should handle zero amount', () => {
      const result = convertFromMonthlyAmount(0, ExpenseFrequency.WEEKLY);
      expect(result).toBe(0);
    });

    it('should handle negative amount', () => {
      const result = convertFromMonthlyAmount(-100, ExpenseFrequency.WEEKLY);
      expect(result).toBe(0);
    });
  });

  describe('calculateAnnualTotal', () => {
    it('should calculate annual from daily expense', () => {
      const result = calculateAnnualTotal(10, ExpenseFrequency.DAILY);
      expect(result).toBeCloseTo(3652.8, 1);
    });

    it('should calculate annual from weekly expense', () => {
      const result = calculateAnnualTotal(100, ExpenseFrequency.WEEKLY);
      expect(result).toBeCloseTo(5196, 0);
    });

    it('should calculate annual from monthly expense', () => {
      const result = calculateAnnualTotal(1000, ExpenseFrequency.MONTHLY);
      expect(result).toBe(12000);
    });

    it('should calculate annual from quarterly expense', () => {
      const result = calculateAnnualTotal(900, ExpenseFrequency.QUARTERLY);
      expect(result).toBe(3600);
    });

    it('should calculate annual from annual expense', () => {
      const result = calculateAnnualTotal(12000, ExpenseFrequency.ANNUALLY);
      expect(result).toBe(12000);
    });

    it('should handle zero amount', () => {
      const result = calculateAnnualTotal(0, ExpenseFrequency.MONTHLY);
      expect(result).toBe(0);
    });
  });

  describe('convertBetweenFrequencies', () => {
    it('should convert weekly to monthly', () => {
      const result = convertBetweenFrequencies(
        100,
        ExpenseFrequency.WEEKLY,
        ExpenseFrequency.MONTHLY
      );
      expect(result).toBeCloseTo(433, 0);
    });

    it('should convert monthly to annually', () => {
      const result = convertBetweenFrequencies(
        1000,
        ExpenseFrequency.MONTHLY,
        ExpenseFrequency.ANNUALLY
      );
      expect(result).toBe(12000);
    });

    it('should convert daily to annually', () => {
      const result = convertBetweenFrequencies(
        10,
        ExpenseFrequency.DAILY,
        ExpenseFrequency.ANNUALLY
      );
      expect(result).toBeCloseTo(3652.8, 1);
    });

    it('should return same amount for same frequency', () => {
      const result = convertBetweenFrequencies(
        100,
        ExpenseFrequency.MONTHLY,
        ExpenseFrequency.MONTHLY
      );
      expect(result).toBe(100);
    });

    it('should handle zero amount', () => {
      const result = convertBetweenFrequencies(
        0,
        ExpenseFrequency.WEEKLY,
        ExpenseFrequency.MONTHLY
      );
      expect(result).toBe(0);
    });

    it('should handle round-trip conversion', () => {
      const original = 100;
      const toMonthly = convertBetweenFrequencies(
        original,
        ExpenseFrequency.WEEKLY,
        ExpenseFrequency.MONTHLY
      );
      const backToWeekly = convertBetweenFrequencies(
        toMonthly,
        ExpenseFrequency.MONTHLY,
        ExpenseFrequency.WEEKLY
      );
      expect(backToWeekly).toBeCloseTo(original, 0);
    });

    it('should convert between all frequency combinations', () => {
      const frequencies = [
        ExpenseFrequency.DAILY,
        ExpenseFrequency.WEEKLY,
        ExpenseFrequency.BIWEEKLY,
        ExpenseFrequency.MONTHLY,
        ExpenseFrequency.QUARTERLY,
        ExpenseFrequency.ANNUALLY,
      ];

      frequencies.forEach(from => {
        frequencies.forEach(to => {
          const result = convertBetweenFrequencies(100, from, to);
          expect(result).toBeGreaterThanOrEqual(0);
        });
      });
    });
  });

  describe('calculateTotalMonthlyExpenses', () => {
    it('should calculate total from multiple expenses', () => {
      const expenses = [
        { amount: 100, frequency: ExpenseFrequency.WEEKLY },      // ~433/mo
        { amount: 1200, frequency: ExpenseFrequency.ANNUALLY },   // 100/mo
        { amount: 500, frequency: ExpenseFrequency.MONTHLY },     // 500/mo
      ];
      const result = calculateTotalMonthlyExpenses(expenses);
      expect(result).toBeCloseTo(1033, 0);
    });

    it('should handle empty expense list', () => {
      const result = calculateTotalMonthlyExpenses([]);
      expect(result).toBe(0);
    });

    it('should handle single expense', () => {
      const expenses = [
        { amount: 1000, frequency: ExpenseFrequency.MONTHLY },
      ];
      const result = calculateTotalMonthlyExpenses(expenses);
      expect(result).toBe(1000);
    });

    it('should handle all same frequency', () => {
      const expenses = [
        { amount: 100, frequency: ExpenseFrequency.MONTHLY },
        { amount: 200, frequency: ExpenseFrequency.MONTHLY },
        { amount: 300, frequency: ExpenseFrequency.MONTHLY },
      ];
      const result = calculateTotalMonthlyExpenses(expenses);
      expect(result).toBe(600);
    });

    it('should handle realistic expense scenario', () => {
      const expenses = [
        { amount: 50, frequency: ExpenseFrequency.WEEKLY },       // Groceries: ~216.5/mo
        { amount: 1500, frequency: ExpenseFrequency.MONTHLY },    // Rent: 1500/mo
        { amount: 1200, frequency: ExpenseFrequency.ANNUALLY },   // Insurance: 100/mo
        { amount: 300, frequency: ExpenseFrequency.QUARTERLY },   // HOA fees: 100/mo
        { amount: 800, frequency: ExpenseFrequency.BIWEEKLY },    // Car payment: ~1732.5/mo
      ];
      const result = calculateTotalMonthlyExpenses(expenses);
      expect(result).toBeGreaterThan(0);
      expect(result).toBeCloseTo(3648.5, 1);
    });

    it('should ignore zero-amount expenses', () => {
      const expenses = [
        { amount: 0, frequency: ExpenseFrequency.MONTHLY },
        { amount: 100, frequency: ExpenseFrequency.MONTHLY },
      ];
      const result = calculateTotalMonthlyExpenses(expenses);
      expect(result).toBe(100);
    });
  });

  describe('getFrequencyLabel', () => {
    it('should return Daily label', () => {
      expect(getFrequencyLabel(ExpenseFrequency.DAILY)).toBe('Daily');
    });

    it('should return Weekly label', () => {
      expect(getFrequencyLabel(ExpenseFrequency.WEEKLY)).toBe('Weekly');
    });

    it('should return Bi-weekly label', () => {
      expect(getFrequencyLabel(ExpenseFrequency.BIWEEKLY)).toBe('Bi-weekly');
    });

    it('should return Monthly label', () => {
      expect(getFrequencyLabel(ExpenseFrequency.MONTHLY)).toBe('Monthly');
    });

    it('should return Quarterly label', () => {
      expect(getFrequencyLabel(ExpenseFrequency.QUARTERLY)).toBe('Quarterly');
    });

    it('should return Annually label', () => {
      expect(getFrequencyLabel(ExpenseFrequency.ANNUALLY)).toBe('Annually');
    });

    it('should return Unknown for invalid frequency', () => {
      expect(getFrequencyLabel(99 as ExpenseFrequency)).toBe('Unknown');
    });
  });

  describe('Edge Cases and Validations', () => {
    it('should handle very large amounts', () => {
      const result = convertToMonthlyAmount(1000000, ExpenseFrequency.ANNUALLY);
      expect(result).toBeCloseTo(83333.33, 2);
    });

    it('should handle very small amounts', () => {
      const result = convertToMonthlyAmount(0.01, ExpenseFrequency.DAILY);
      expect(result).toBeCloseTo(0.3044, 4);
    });

    it('should maintain precision in conversions', () => {
      const amount = 123.45;
      const monthly = convertToMonthlyAmount(amount, ExpenseFrequency.WEEKLY);
      const annual = calculateAnnualTotal(amount, ExpenseFrequency.WEEKLY);
      expect(annual).toBeCloseTo(monthly * 12, 2);
    });
  });
});
