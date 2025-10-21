import { createInsertSchema, createSelectSchema } from 'drizzle-zod';
import { z } from 'zod';
import { dbSchema } from '../db';

const {
  users,
  sessions,
  accounts,
  verifications,
  stocks,
  userStockHoldings,
  expenses,
  investmentAccounts,
  investmentPlans,
  planExpenses,
  planStocks,
  transactions,
  dividendPayments,
} = dbSchema;

// Auto-generated schemas from Drizzle tables
export const insertUserSchema = createInsertSchema(users);
export const selectUserSchema = createSelectSchema(users);

export const insertSessionSchema = createInsertSchema(sessions);
export const selectSessionSchema = createSelectSchema(sessions);

export const insertAccountSchema = createInsertSchema(accounts);
export const selectAccountSchema = createSelectSchema(accounts);

export const insertVerificationSchema = createInsertSchema(verifications);
export const selectVerificationSchema = createSelectSchema(verifications);

export const insertStockSchema = createInsertSchema(stocks);
export const selectStockSchema = createSelectSchema(stocks);

export const insertUserStockHoldingSchema = createInsertSchema(userStockHoldings);
export const selectUserStockHoldingSchema = createSelectSchema(userStockHoldings);

export const insertExpenseSchema = createInsertSchema(expenses);
export const selectExpenseSchema = createSelectSchema(expenses);

export const insertInvestmentAccountSchema = createInsertSchema(investmentAccounts);
export const selectInvestmentAccountSchema = createSelectSchema(investmentAccounts);

export const insertInvestmentPlanSchema = createInsertSchema(investmentPlans);
export const selectInvestmentPlanSchema = createSelectSchema(investmentPlans);

export const insertPlanExpenseSchema = createInsertSchema(planExpenses);
export const selectPlanExpenseSchema = createSelectSchema(planExpenses);

export const insertPlanStockSchema = createInsertSchema(planStocks);
export const selectPlanStockSchema = createSelectSchema(planStocks);

export const insertTransactionSchema = createInsertSchema(transactions);
export const selectTransactionSchema = createSelectSchema(transactions);

export const insertDividendPaymentSchema = createInsertSchema(dividendPayments);
export const selectDividendPaymentSchema = createSelectSchema(dividendPayments);

// All schemas are already exported above
