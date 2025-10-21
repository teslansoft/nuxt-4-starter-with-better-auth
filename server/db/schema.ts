import { pgTable, uuid, text, timestamp, boolean, decimal, integer, jsonb, varchar, index, uniqueIndex } from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';

// Better Auth Tables
export const users = pgTable('users', {
  id: uuid('id').primaryKey(),
  name: text('name').notNull(),
  email: text('email').notNull().unique(),
  emailVerified: boolean('email_verified').default(false).notNull(),
  image: text('image'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const sessions = pgTable('sessions', {
  id: uuid('id').primaryKey(),
  expiresAt: timestamp('expires_at').notNull(),
  token: text('token').notNull().unique(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
  ipAddress: text('ip_address'),
  userAgent: text('user_agent'),
  userId: uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
});

export const accounts = pgTable('accounts', {
  id: uuid('id').primaryKey(),
  accountId: text('account_id').notNull(),
  providerId: text('provider_id').notNull(),
  userId: uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  accessToken: text('access_token'),
  refreshToken: text('refresh_token'),
  idToken: text('id_token'),
  accessTokenExpiresAt: timestamp('access_token_expires_at'),
  refreshTokenExpiresAt: timestamp('refresh_token_expires_at'),
  scope: text('scope'),
  password: text('password'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const verifications = pgTable('verifications', {
  id: uuid('id').primaryKey(),
  identifier: text('identifier').notNull(),
  value: text('value').notNull(),
  expiresAt: timestamp('expires_at').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// Central Stocks Cache Table
export const stocks = pgTable('stocks', {
  id: uuid('id').defaultRandom().primaryKey(),
  symbol: varchar('symbol', { length: 10 }).notNull().unique(),
  name: text('name').notNull(),
  shortName: text('short_name'),
  exchange: varchar('exchange', { length: 50 }),
  currency: varchar('currency', { length: 3 }),
  instrumentType: varchar('instrument_type', { length: 20 }),
  sector: varchar('sector', { length: 100 }),
  
  currentPrice: decimal('current_price', { precision: 12, scale: 4 }),
  previousClose: decimal('previous_close', { precision: 12, scale: 4 }),
  
  dividendPerShare: decimal('dividend_per_share', { precision: 10, scale: 4 }),
  dividendYield: decimal('dividend_yield', { precision: 6, scale: 4 }),
  dividendFrequency: integer('dividend_frequency'),
  annualizedDividend: decimal('annualized_dividend', { precision: 10, scale: 4 }),
  averageDividend: decimal('average_dividend', { precision: 10, scale: 4 }),
  
  lastDividendDate: timestamp('last_dividend_date'),
  dividendDay: varchar('dividend_day', { length: 20 }),
  
  currentYearTotalPayments: integer('current_year_total_payments').default(0),
  currentYearTotalDividends: decimal('current_year_total_dividends', { precision: 10, scale: 2 }),
  thisYearDividends: jsonb('this_year_dividends'),
  
  // Historical data storage
  priceHistory: jsonb('price_history'), // [{date, open, high, low, close}]
  dividendHistory: jsonb('dividend_history'), // [{date, amount}]
  
  lastUpdated: timestamp('last_updated').defaultNow(),
  lastPriceUpdate: timestamp('last_price_update').defaultNow(), // For daily price history updates
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
}, (table) => ({
  symbolIdx: uniqueIndex('symbol_idx').on(table.symbol),
}));

// User Stock Holdings (Links users to stocks)
export const userStockHoldings = pgTable('user_stock_holdings', {
  id: uuid('id').defaultRandom().primaryKey(),
  userId: uuid('user_id').references(() => users.id, { onDelete: 'cascade' }),
  stockId: uuid('stock_id').references(() => stocks.id, { onDelete: 'cascade' }),
  shares: decimal('shares', { precision: 12, scale: 4 }).default('0'),
  averageCost: decimal('average_cost', { precision: 12, scale: 4 }).default('0'),
  status: varchar('status', { length: 20 }).default('active'), // active, watchlist, sold
  notes: text('notes'),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
}, (table) => ({
  userStockIdx: uniqueIndex('user_stock_idx').on(table.userId, table.stockId),
}));

// Expenses
export const expenses = pgTable('expenses', {
  id: uuid('id').defaultRandom().primaryKey(),
  userId: uuid('user_id').references(() => users.id, { onDelete: 'cascade' }),
  name: text('name').notNull(),
  amount: decimal('amount', { precision: 10, scale: 2 }).notNull(),
  category: varchar('category', { length: 50 }).notNull(),
  frequency: varchar('frequency', { length: 20 }).notNull(),
  priority: varchar('priority', { length: 20 }).notNull(),
  provider: text('provider'),
  nextDueDate: timestamp('next_due_date'),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

// Investment Accounts
export const investmentAccounts = pgTable('investment_accounts', {
  id: uuid('id').defaultRandom().primaryKey(),
  userId: uuid('user_id').references(() => users.id, { onDelete: 'cascade' }),
  name: text('name').notNull(),
  accountType: varchar('account_type', { length: 50 }).notNull(),
  institution: text('institution').notNull(),
  accountNumber: text('account_number'),
  contributionRoom: decimal('contribution_room', { precision: 12, scale: 2 }),
  usedRoom: decimal('used_room', { precision: 12, scale: 2 }).default('0'),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

// Investment Plans
export const investmentPlans = pgTable('investment_plans', {
  id: uuid('id').defaultRandom().primaryKey(),
  userId: uuid('user_id').references(() => users.id, { onDelete: 'cascade' }),
  name: text('name').notNull(),
  description: text('description'),
  targetAnnualAmount: decimal('target_annual_amount', { precision: 12, scale: 2 }),
  currentAnnualDividends: decimal('current_annual_dividends', { precision: 12, scale: 2 }).default('0'),
  status: varchar('status', { length: 20 }).default('planning'), // active, planning, completed
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

// Plan Expenses (junction table)
export const planExpenses = pgTable('plan_expenses', {
  id: uuid('id').defaultRandom().primaryKey(),
  planId: uuid('plan_id').references(() => investmentPlans.id, { onDelete: 'cascade' }),
  expenseId: uuid('expense_id').references(() => expenses.id, { onDelete: 'cascade' }),
  createdAt: timestamp('created_at').defaultNow(),
});

// Plan Stocks (junction table)
export const planStocks = pgTable('plan_stocks', {
  id: uuid('id').defaultRandom().primaryKey(),
  planId: uuid('plan_id').references(() => investmentPlans.id, { onDelete: 'cascade' }),
  stockId: uuid('stock_id').references(() => stocks.id, { onDelete: 'cascade' }),
  userHoldingId: uuid('user_holding_id').references(() => userStockHoldings.id, { onDelete: 'cascade' }),
  targetInvestmentAmount: decimal('target_investment_amount', { precision: 12, scale: 2 }).default('0'),
  targetShares: decimal('target_shares', { precision: 12, scale: 4 }).default('0'),
  createdAt: timestamp('created_at').defaultNow(),
});

// Transactions
export const transactions = pgTable('transactions', {
  id: uuid('id').defaultRandom().primaryKey(),
  userId: uuid('user_id').references(() => users.id, { onDelete: 'cascade' }),
  accountId: uuid('account_id').references(() => investmentAccounts.id, { onDelete: 'cascade' }),
  stockId: uuid('stock_id').references(() => stocks.id, { onDelete: 'cascade' }),
  userHoldingId: uuid('user_holding_id').references(() => userStockHoldings.id, { onDelete: 'cascade' }),
  planId: uuid('plan_id').references(() => investmentPlans.id, { onDelete: 'cascade' }),
  transactionType: varchar('transaction_type', { length: 20 }).notNull(),
  shares: decimal('shares', { precision: 12, scale: 4 }),
  pricePerShare: decimal('price_per_share', { precision: 12, scale: 4 }),
  fees: decimal('fees', { precision: 10, scale: 2 }).default('0'),
  totalAmount: decimal('total_amount', { precision: 12, scale: 2 }).notNull(),
  transactionDate: timestamp('transaction_date').notNull(),
  notes: text('notes'),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

// Dividend Payments
export const dividendPayments = pgTable('dividend_payments', {
  id: uuid('id').defaultRandom().primaryKey(),
  userId: uuid('user_id').references(() => users.id, { onDelete: 'cascade' }),
  stockId: uuid('stock_id').references(() => stocks.id, { onDelete: 'cascade' }),
  accountId: uuid('account_id').references(() => investmentAccounts.id, { onDelete: 'cascade' }),
  paymentDate: timestamp('payment_date').notNull(),
  amount: decimal('amount', { precision: 12, scale: 2 }).notNull(),
  shares: decimal('shares', { precision: 12, scale: 4 }).notNull(),
  paymentPerShare: decimal('payment_per_share', { precision: 10, scale: 4 }).notNull(),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  sessions: many(sessions),
  accounts: many(accounts),
  stockHoldings: many(userStockHoldings),
  expenses: many(expenses),
  investmentAccounts: many(investmentAccounts),
  investmentPlans: many(investmentPlans),
  transactions: many(transactions),
  dividendPayments: many(dividendPayments),
}));

export const sessionsRelations = relations(sessions, ({ one }) => ({
  user: one(users, {
    fields: [sessions.userId],
    references: [users.id],
  }),
}));

export const accountsRelations = relations(accounts, ({ one }) => ({
  user: one(users, {
    fields: [accounts.userId],
    references: [users.id],
  }),
}));

export const verificationsRelations = relations(verifications, ({ one }) => ({}));

export const stocksRelations = relations(stocks, ({ many }) => ({
  userHoldings: many(userStockHoldings),
  planStocks: many(planStocks),
  transactions: many(transactions),
  dividendPayments: many(dividendPayments),
}));

export const userStockHoldingsRelations = relations(userStockHoldings, ({ one, many }) => ({
  user: one(users, {
    fields: [userStockHoldings.userId],
    references: [users.id],
  }),
  stock: one(stocks, {
    fields: [userStockHoldings.stockId],
    references: [stocks.id],
  }),
  planStocks: many(planStocks),
  transactions: many(transactions),
}));
