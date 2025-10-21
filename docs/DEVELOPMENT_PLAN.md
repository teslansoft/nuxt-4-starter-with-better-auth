# Dividend Cover Flow - Full Feature Development Plan

## 📋 Refined Development Prompt

**Project: Dividend Cover Flow - Personal Investment Tracker**

Build a comprehensive mobile-first personal finance application that helps users track recurring expenses and plan dividend stock investments to cover those expenses. The application should calculate how much dividend income is needed to cover monthly/yearly expenses and track progress toward those goals.

**Core Requirements:**

1. **Mobile-First Design**: All pages must be fully responsive and optimized for mobile devices with easy navigation
2. **Database**: Configure Drizzle ORM with SQLite (development) and PostgreSQL (production ready)
3. **Validation**: Implement Zod schemas for all forms and API endpoints
4. **Documentation**: Update README.md after each major implementation milestone
5. **Component Architecture**: Build reusable, well-structured components
6. **State Management**: Use Pinia for global state management
7. **Authentication**: Better Auth with email/password and GitHub OAuth
8. **Stock Data**: Yahoo Finance API with centralized caching and hourly updates

**Key Features to Implement:**

- **Dashboard**: Overview of expenses, dividend income, coverage ratio, and portfolio performance
- **Expenses Management**: Create, edit, and categorize recurring expenses with frequency tracking
- **Investment Plans**: Link expenses to specific stocks and track dividend coverage progress
- **Stocks Portfolio**: Manage dividend-paying stocks with real-time data
- **Investment Accounts**: Track multiple investment accounts across institutions
- **Transactions**: Record stock purchases, sales, and dividend payments
- **Reports**: Generate insights on expense coverage and portfolio performance

---

## 🗺️ Full Feature Development Plan

### **Phase 0: Authentication & User Management** (Week 1)

#### 0.1 Better Auth Setup
```typescript
// Tasks:
- Install Better Auth and dependencies
- Configure Better Auth with Drizzle adapter
- Set up email/password authentication
- Set up GitHub OAuth provider
- Create auth configuration file
- Set up environment variables for OAuth

// Better Auth Features:
- Email/password authentication
- GitHub OAuth integration
- Session management
- Password reset functionality
- Email verification
- Protected routes middleware
```

#### 0.2 Authentication Components
- [ ] **LoginForm** - Email/password login with validation
- [ ] **SignUpForm** - User registration form
- [ ] **GitHubAuthButton** - OAuth login button
- [ ] **ForgotPasswordForm** - Password reset request
- [ ] **ResetPasswordForm** - New password form
- [ ] **EmailVerification** - Email verification flow
- [ ] **AuthLayout** - Layout for auth pages
- [ ] **ProtectedRoute** - Route guard component

#### 0.3 Authentication Pages
- [ ] `/login` - Login page
- [ ] `/signup` - Registration page
- [ ] `/forgot-password` - Password reset request
- [ ] `/reset-password` - Password reset form
- [ ] `/verify-email` - Email verification

#### 0.4 Auth API Endpoints
```typescript
// POST /api/auth/signup - Create new user
// POST /api/auth/login - Login user
// POST /api/auth/logout - Logout user
// GET /api/auth/session - Get current session
// POST /api/auth/forgot-password - Request password reset
// POST /api/auth/reset-password - Reset password
// POST /api/auth/verify-email - Verify email
// GET /api/auth/github - GitHub OAuth callback
```

#### 0.5 User Store (Pinia)
- [ ] User state management
- [ ] Session handling
- [ ] Auth status checks
- [ ] User profile data

#### 0.6 Auth Middleware
- [ ] Server-side session validation
- [ ] Protected route middleware
- [ ] Role-based access control (future)

#### 0.7 Update README.md
Document authentication setup and configuration

---

### **Phase 1: Project Setup & Infrastructure** (Week 2)

#### 1.1 Database Configuration
```typescript
// Tasks:
- Install Drizzle ORM and dependencies
- Configure database connections (SQLite for dev, PostgreSQL for prod)
- Set up migrations system
- Create database schema for all entities
- Set up database seed data for development

// Entities:
- users (managed by Better Auth)
- expenses
- stocks (central table - shared across all users)
- user_stock_holdings (user-specific stock holdings)
- investment_accounts
- investment_plans
- transactions
- dividend_payments
```



#### 1.2 Validation Layer
```typescript
// Tasks:
- Install Zod
- Create validation schemas for all entities
- Set up API error handling middleware
- Create reusable form validation composables
```

#### 1.3 Project Structure
```
personal-investment-tracker/
├── server/
│   ├── api/              # API endpoints
│   │   ├── auth/         # Better Auth endpoints
│   │   ├── stocks/       # Stock-related endpoints
│   │   ├── expenses/     # Expense endpoints
│   │   ├── plans/        # Investment plan endpoints
│   │   └── ...
│   ├── db/               # Database config & migrations
│   ├── schemas/          # Zod validation schemas
│   ├── services/         # Business logic services
│   │   ├── stock-service.ts      # Yahoo Finance integration
│   │   ├── dividend-calculator.ts
│   │   └── cache-manager.ts
│   ├── jobs/             # Background jobs
│   │   └── stock-updater.ts      # Hourly stock updates
│   └── utils/            # Server utilities
├── components/
│   ├── auth/             # Authentication components
│   ├── layout/           # Layout components
│   ├── ui/               # Reusable UI components
│   ├── dashboard/        # Dashboard-specific
│   ├── expenses/         # Expense components
│   ├── stocks/           # Stock components
│   └── shared/           # Shared components
├── composables/          # Vue composables
├── stores/               # Pinia stores
│   ├── auth.ts           # Auth store
│   ├── stocks.ts         # Stocks store
│   └── ...
├── pages/                # Page components
│   ├── auth/             # Auth pages
│   ├── dashboard.vue
│   ├── stocks.vue
│   └── ...
├── middleware/           # Route middleware
│   └── auth.ts           # Auth protection
├── types/                # TypeScript types
└── utils/                # Client utilities
```

---

#### 1.4 Yahoo Finance Stock Service Setup
```typescript
// Tasks:
- Create stock service module based on stockUpdater.ts
- Set up Yahoo Finance API integration
- Implement stock data fetching (price, dividends, metadata)
- Auto-detect dividend frequency from historical data
- Create stock cache update service (runs every 1 hour)
- Implement stock search by symbol
- Set up error handling and retry logic

// Stock Service Features:
- Fetch stock data from Yahoo Finance
- Parse dividend history and calculate yields
- Auto-detect dividend frequency (Weekly/Monthly/Quarterly/etc.)
- Calculate annualized dividends
- Cache stock data in central stocks table
- Update stale data (older than 1 hour)
- Handle multiple users accessing same stock (no duplication)
```

#### 1.5 Stock Service Background Job
- [ ] Create scheduled job to update stock data every hour
- [ ] Implement queue system for stock updates
- [ ] Add logging for stock update operations
- [ ] Handle API rate limiting
- [ ] Implement exponential backoff for failed requests

### **Phase 2: Core Components & Layout** (Week 3)

#### 2.1 Layout Components
- [ ] **AppHeader** - Top navigation with logo, search, notifications
- [ ] **SideNavigation** - Collapsible sidebar with navigation links
- [ ] **MobileNavigation** - Bottom tab bar for mobile
- [ ] **PageLayout** - Main layout wrapper with header/sidebar

#### 2.2 UI Components Library
- [ ] **Button** - Primary, secondary, outline variants
- [ ] **Card** - Container component with various styles
- [ ] **Modal** - Reusable modal/dialog component
- [ ] **Input** - Text input with validation display
- [ ] **Select** - Dropdown component
- [ ] **DatePicker** - Date selection component
- [ ] **Badge** - Status badges (Essential, Optional, Active, etc.)
- [ ] **StatCard** - Dashboard metric card component
- [ ] **Toast** - Notification system
- [ ] **Tabs** - Tab navigation component
- [ ] **ProgressBar** - Visual progress indicator

#### 2.3 Update README.md
Document project structure, setup instructions, and component library

---

### **Phase 3: Dashboard Page** (Week 4)

#### 3.1 Dashboard Components
- [ ] **DashboardMetrics** - Top metric cards (Monthly Expenses, Dividends, Coverage Ratio, etc.)
- [ ] **ExpenseBreakdown** - Pie chart showing expense categories
- [ ] **PortfolioPerformance** - Line chart for portfolio tracking
- [ ] **RecentExpenses** - List of recent expenses with categories
- [ ] **TopDividendStocks** - Display highest dividend-paying stocks
- [ ] **RecentTransactions** - Recent stock transactions
- [ ] **UpcomingDividends** - Calendar of upcoming dividend payments
- [ ] **PlanProgress** - Investment plan coverage progress

#### 3.2 Dashboard API Endpoints
```typescript
// GET /api/dashboard/metrics
// GET /api/dashboard/expense-breakdown
// GET /api/dashboard/portfolio-performance
// GET /api/dashboard/recent-expenses
// GET /api/dashboard/recent-transactions
```

#### 3.3 Update README.md
Document dashboard features and API endpoints

---

### **Phase 4: Expenses Management** (Week 5)

#### 4.1 Expenses Components
- [ ] **ExpensesList** - Table/grid of all expenses
- [ ] **ExpenseCard** - Individual expense display card
- [ ] **CreateExpenseModal** - Form to add new expense
- [ ] **EditExpenseModal** - Form to edit existing expense
- [ ] **ExpenseFilters** - Filter by category, frequency, status
- [ ] **ExpenseSearch** - Search functionality
- [ ] **CategoryBadge** - Visual category indicator
- [ ] **ExpenseSummary** - Total monthly/yearly calculations

#### 4.2 Expense Categories
```typescript
enum ExpenseCategory {
  UTILITIES = 'Utilities',
  TRANSPORTATION = 'Transportation',
  INSURANCE = 'Insurance',
  COMMUNICATION = 'Communication',
  ENTERTAINMENT = 'Entertainment',
  TECHNOLOGY = 'Technology',
  OTHER = 'Other'
}

enum ExpenseFrequency {
  MONTHLY = 'Monthly',
  QUARTERLY = 'Quarterly',
  YEARLY = 'Yearly',
  WEEKLY = 'Weekly'
}

enum ExpensePriority {
  ESSENTIAL = 'Essential',
  OPTIONAL = 'Optional'
}
```

#### 4.3 Expenses API Endpoints
```typescript
// GET /api/expenses - List all expenses
// POST /api/expenses - Create expense
// GET /api/expenses/:id - Get single expense
// PUT /api/expenses/:id - Update expense
// DELETE /api/expenses/:id - Delete expense
// GET /api/expenses/summary - Get expense summaries
```

#### 4.4 Update README.md
Document expense management features

---

### **Phase 5: Investment Plans** (Week 6)

#### 5.1 Investment Plan Components
- [ ] **InvestmentPlansList** - List of all plans
- [ ] **PlanCard** - Individual plan display with progress
- [ ] **CreatePlanWizard** - Multi-step plan creation:
  - Step 1: Plan & Expenses
  - Step 2: Select Stocks
  - Step 3: Coverage Review
  - Step 4: Confirm
- [ ] **PlanDetails** - Detailed plan view
- [ ] **CoverageSummary** - Visual coverage progress
- [ ] **LinkedExpenses** - Expenses linked to plan
- [ ] **AssignedStocks** - Stocks assigned to plan
- [ ] **PlanRecommendations** - Suggestions for improvement

#### 5.2 Investment Plans API Endpoints
```typescript
// GET /api/investment-plans - List all plans
// POST /api/investment-plans - Create plan
// GET /api/investment-plans/:id - Get plan details
// PUT /api/investment-plans/:id - Update plan
// DELETE /api/investment-plans/:id - Delete plan
// GET /api/investment-plans/:id/coverage - Get coverage calculation
// POST /api/investment-plans/:id/link-expense - Link expense to plan
// POST /api/investment-plans/:id/assign-stock - Assign stock to plan
```

#### 5.3 Update README.md
Document investment plan features and coverage calculations

---

### **Phase 6: Stocks Management** (Week 7)

#### 6.1 Stocks Components
- [ ] **StocksList** - Table/grid of user's stock holdings
- [ ] **StockCard** - Individual stock display with user holdings
- [ ] **StockDetails** - Detailed stock information page with tabs:
  - Overview (from cached central table)
  - Price Chart
  - Your Holdings (user-specific)
  - Purchase History (user-specific)
  - Dividend History (from Yahoo Finance)
- [ ] **AddStockBySymbolModal** - Add stock by entering symbol:
  - Input field for stock symbol (e.g., AAPL, TSLA)
  - Search button to fetch from Yahoo Finance
  - Display stock preview (name, price, dividend info)
  - Add to user's holdings
- [ ] **StockFilters** - Filter by sector, status, dividend yield
- [ ] **StockSearch** - Search user's holdings
- [ ] **DividendInformation** - Dividend yield, frequency, payment dates
- [ ] **HoldingsSummary** - User's shares, avg cost, total value, dividend income

#### 6.2 Stock Service Workflow
```typescript
// When user adds a stock by symbol:
1. User enters stock symbol (e.g., "AAPL")
2. System checks if stock exists in central stocks table
3. If not found or data is stale (>1 hour):
   - Fetch latest data from Yahoo Finance
   - Parse dividend history and auto-detect frequency
   - Cache data in central stocks table
4. Create user_stock_holdings record linking user to stock
5. Display stock data from cache

// Background process (every 1 hour):
- Get list of unique stock symbols from user_stock_holdings
- Update stale stock data (last_updated > 1 hour ago)
- Fetch latest data from Yahoo Finance
- Update central stocks table
```

#### 6.3 Stocks API Endpoints
```typescript
// User Holdings Endpoints:
// GET /api/stocks - List user's stock holdings (joined with central stocks table)
// POST /api/stocks/add - Add stock by symbol (fetches from Yahoo, creates holding)
// DELETE /api/stocks/holdings/:id - Remove from user's holdings
// GET /api/stocks/:symbol - Get stock details (from cache + user holdings)

// Stock Data Endpoints:
// GET /api/stocks/search/:symbol - Search/validate stock symbol via Yahoo
// POST /api/stocks/refresh/:symbol - Force refresh stock data from Yahoo
// GET /api/stocks/:symbol/dividends - Get dividend history

// Admin/System Endpoints:
// POST /api/stocks/update-cache - Trigger stock cache update (background job)
```

#### 6.4 Stock Service Implementation
- [ ] Create `stock-service.ts` based on `stockUpdater.ts`
- [ ] Implement Yahoo Finance API integration
- [ ] Add stock symbol validation
- [ ] Implement cache checking (avoid duplicates, check staleness)
- [ ] Auto-detect dividend frequency from historical data
- [ ] Calculate dividend yields and annualized amounts
- [ ] Handle API errors and retry logic

#### 6.5 Database Separation Logic
```typescript
// Central Stocks Table (stocks):
// - Shared across all users
// - Updated every 1 hour by background job
// - Contains: symbol, name, price, dividend data, metadata
// - Indexed by symbol for fast lookups

// User Holdings Table (user_stock_holdings):
// - User-specific ownership data
// - Links user_id to stock_id
// - Contains: shares, average_cost, purchase_date
// - No duplicate stock data
```

#### 6.6 Update README.md
Document stock management, Yahoo Finance integration, and caching strategy

---

### **Phase 7: Investment Accounts** (Week 8)

#### 7.1 Accounts Components
- [ ] **AccountsList** - List of all investment accounts
- [ ] **AccountCard** - Individual account display
- [ ] **AccountDetails** - Detailed account view with tabs:
  - Holdings
  - Purchase History
  - Dividends
  - Contributions & Withdrawals
- [ ] **CreateAccountModal** - Form to add new account
- [ ] **EditAccountModal** - Form to edit account
- [ ] **AccountSummary** - Contribution room, used room, available room

#### 7.2 Account Types
```typescript
enum AccountType {
  TFSA = 'TFSA',
  RRSP = 'RRSP',
  CASH = 'Cash Account',
  MARGIN = 'Margin Account',
  OTHER = 'Other'
}
```

#### 7.3 Accounts API Endpoints
```typescript
// GET /api/accounts - List all accounts
// POST /api/accounts - Create account
// GET /api/accounts/:id - Get account details
// PUT /api/accounts/:id - Update account
// DELETE /api/accounts/:id - Delete account
// GET /api/accounts/:id/holdings - Get holdings
// POST /api/accounts/:id/transactions - Add transaction
```

#### 7.4 Update README.md
Document account management features

---

### **Phase 8: Transactions & Purchase Recording** (Week 9)

#### 8.1 Transaction Components
- [ ] **TransactionsList** - List of all transactions
- [ ] **TransactionCard** - Individual transaction display
- [ ] **RecordPurchaseModal** - Form to record stock purchase:
  - Select Account
  - Select Investment Plan
  - Select Stock
  - Enter Shares, Price, Fees
  - Select Date
  - Add Notes
- [ ] **RecordSaleModal** - Form to record stock sale
- [ ] **RecordDividendModal** - Form to record dividend payment
- [ ] **TransactionFilters** - Filter by type, account, stock, date
- [ ] **TransactionSearch** - Search functionality

#### 8.2 Transaction Types
```typescript
enum TransactionType {
  BUY = 'Buy',
  SELL = 'Sell',
  DIVIDEND = 'Dividend',
  TRANSFER = 'Transfer',
  CONTRIBUTION = 'Contribution',
  WITHDRAWAL = 'Withdrawal'
}
```

#### 8.3 Transactions API Endpoints
```typescript
// GET /api/transactions - List all transactions
// POST /api/transactions - Create transaction
// GET /api/transactions/:id - Get transaction details
// PUT /api/transactions/:id - Update transaction
// DELETE /api/transactions/:id - Delete transaction
// GET /api/transactions/stats - Get transaction statistics
```

#### 8.4 Update README.md
Document transaction management features

---

### **Phase 9: Reports & Analytics** (Week 10)

#### 9.1 Reports Components
- [ ] **ReportsOverview** - Summary of available reports
- [ ] **CoverageReport** - Expense coverage by plan
- [ ] **IncomeReport** - Dividend income analysis
- [ ] **PortfolioReport** - Portfolio performance and allocation
- [ ] **ExpenseReport** - Expense trends and analysis
- [ ] **TaxReport** - Tax-related information
- [ ] **ReportFilters** - Date range, account, category filters
- [ ] **ExportReports** - Export to PDF/CSV

#### 9.2 Charts & Visualizations
- [ ] Implement Chart.js or similar library
- [ ] Pie charts for expense breakdown
- [ ] Line charts for portfolio performance
- [ ] Bar charts for dividend income trends
- [ ] Progress bars for coverage tracking

#### 9.3 Reports API Endpoints
```typescript
// GET /api/reports/coverage - Coverage analysis
// GET /api/reports/income - Income report
// GET /api/reports/portfolio - Portfolio report
// GET /api/reports/expenses - Expense trends
// GET /api/reports/tax - Tax information
```

#### 9.4 Update README.md
Document reports and analytics features

---

### **Phase 10: Advanced Features & Polish** (Week 11)

#### 10.1 Advanced Features
- [ ] **Notifications System** - Alert for upcoming dividends, coverage milestones
- [ ] **Goals System** - Set and track financial goals
- [ ] **Budget Tracking** - Monthly budget vs actual
- [ ] **Recurring Transactions** - Auto-record recurring dividends
- [ ] **Multi-Currency Support** - USD, CAD, etc.
- [ ] **Dark Mode** - Theme switcher
- [ ] **Data Export/Import** - Backup and restore data

#### 10.2 User Experience Improvements
- [ ] Loading states for all components
- [ ] Error boundaries and error handling
- [ ] Empty states with helpful messages
- [ ] Onboarding flow for new users
- [ ] Keyboard shortcuts
- [ ] Accessibility improvements (ARIA labels, keyboard navigation)

#### 10.3 Performance Optimization
- [ ] Implement lazy loading for routes
- [ ] Optimize images
- [ ] Code splitting
- [ ] Caching strategy
- [ ] Database query optimization

#### 10.4 Testing
- [ ] Unit tests for utilities and composables
- [ ] Component tests with Vitest
- [ ] E2E tests with Playwright
- [ ] API endpoint tests

#### 10.5 Documentation & Deployment
- [ ] Complete API documentation
- [ ] User guide
- [ ] Deployment instructions
- [ ] Environment configuration guide
- [ ] Final README.md update

---

## 📊 Database Schema

Here's the complete database schema to implement with Drizzle:

```typescript
// Schema Overview:

// ============================================
// AUTHENTICATION (Better Auth)
// ============================================
users
├── id (UUID, PK)
├── email (string, unique)
├── name (string, optional)
├── email_verified (boolean)
├── image (string, optional)
├── created_at (timestamp)
└── updated_at (timestamp)

sessions
├── id (UUID, PK)
├── user_id (UUID, FK -> users)
├── expires_at (timestamp)
├── session_token (string, unique)
└── created_at (timestamp)

accounts (OAuth providers)
├── id (UUID, PK)
├── user_id (UUID, FK -> users)
├── provider (string) // "github", "google", etc.
├── provider_account_id (string)
├── access_token (text, optional)
├── refresh_token (text, optional)
├── expires_at (timestamp, optional)
└── created_at (timestamp)

// ============================================
// STOCK DATA (Central Cache - Shared)
// ============================================
stocks
├── id (UUID, PK)
├── symbol (string, unique, indexed) // e.g., "AAPL", "TSLA"
├── name (string)
├── short_name (string)
├── exchange (string) // e.g., "NMS", "TSX"
├── currency (string) // e.g., "USD", "CAD"
├── instrument_type (string) // e.g., "EQUITY", "ETF"
├── sector (string, optional)
│
├── current_price (decimal)
├── previous_close (decimal)
│
├── dividend_per_share (decimal)
├── dividend_yield (decimal)
├── dividend_frequency (integer) // periods per year (1,2,4,12,52)
├── annualized_dividend (decimal)
├── average_dividend (decimal)
│
├── last_dividend_date (date, optional)
├── dividend_day (string, optional) // e.g., "Monday", "Friday"
│
├── current_year_total_payments (integer)
├── current_year_total_dividends (decimal)
├── this_year_dividends (jsonb) // [{date: "2025-01-15", amount: 0.25}, ...]
│
├── last_updated (timestamp) // For cache staleness check
├── created_at (timestamp)
└── updated_at (timestamp)

// ============================================
// USER DATA
// ============================================
user_stock_holdings (Links users to stocks)
├── id (UUID, PK)
├── user_id (UUID, FK -> users)
├── stock_id (UUID, FK -> stocks)
├── shares (decimal, default 0) // Number of shares owned
├── average_cost (decimal, default 0) // Average purchase price
├── status (enum: active, watchlist, sold)
├── notes (text, optional)
├── created_at (timestamp)
└── updated_at (timestamp)
└── UNIQUE(user_id, stock_id) // Prevent duplicate holdings

expenses
├── id (UUID, PK)
├── user_id (UUID, FK -> users)
├── name (string)
├── amount (decimal)
├── category (enum)
├── frequency (enum)
├── priority (enum)
├── provider (string, optional)
├── next_due_date (date, optional)
├── created_at (timestamp)
└── updated_at (timestamp)

investment_accounts
├── id (UUID, PK)
├── user_id (UUID, FK -> users)
├── name (string)
├── account_type (enum)
├── institution (string)
├── account_number (string, optional)
├── contribution_room (decimal)
├── used_room (decimal)
├── created_at (timestamp)
└── updated_at (timestamp)

investment_plans
├── id (UUID, PK)
├── user_id (UUID, FK -> users)
├── name (string)
├── description (text, optional)
├── target_annual_amount (decimal)
├── current_annual_dividends (decimal)
├── status (enum: active, planning, completed)
├── created_at (timestamp)
└── updated_at (timestamp)

plan_expenses (junction table)
├── id (UUID, PK)
├── plan_id (UUID, FK -> investment_plans)
├── expense_id (UUID, FK -> expenses)
└── created_at (timestamp)

plan_stocks (junction table)
├── id (UUID, PK)
├── plan_id (UUID, FK -> investment_plans)
├── stock_id (UUID, FK -> stocks) // References central stocks table
├── user_holding_id (UUID, FK -> user_stock_holdings)
└── created_at (timestamp)

transactions
├── id (UUID, PK)
├── user_id (UUID, FK -> users)
├── account_id (UUID, FK -> investment_accounts)
├── stock_id (UUID, FK -> stocks) // References central stocks table
├── user_holding_id (UUID, FK -> user_stock_holdings, optional)
├── plan_id (UUID, FK -> investment_plans, optional)
├── transaction_type (enum)
├── shares (decimal, optional)
├── price_per_share (decimal, optional)
├── fees (decimal)
├── total_amount (decimal)
├── transaction_date (date)
├── notes (text, optional)
├── created_at (timestamp)
└── updated_at (timestamp)

dividend_payments
├── id (UUID, PK)
├── user_id (UUID, FK -> users)
├── stock_id (UUID, FK -> stocks) // References central stocks table
├── account_id (UUID, FK -> investment_accounts)
├── payment_date (date)
├── amount (decimal)
├── shares (decimal)
├── payment_per_share (decimal)
├── created_at (timestamp)
└── updated_at (timestamp)
```

### Key Architecture Decisions:

1. **Central Stocks Table**: 
   - Single source of truth for stock data
   - Shared across all users (no duplication)
   - Updated via background job every 1 hour
   - Indexed by symbol for fast lookups

2. **User Stock Holdings**:
   - Separate table linking users to stocks
   - Contains user-specific data (shares, cost basis)
   - Lightweight and user-specific

3. **Yahoo Finance Integration**:
   - Fetches stock data from Yahoo Finance API
   - Auto-detects dividend frequency from historical data
   - Caches data to minimize API calls
   - Updates only stale data (>1 hour old)

4. **Better Auth Tables**:
   - Managed by Better Auth library
   - Supports multiple OAuth providers
   - Session-based authentication

---

## 🔧 Technical Implementation Details

### Better Auth Setup
```bash
npm install better-auth
npm install @better-auth/drizzle-adapter
```

### Drizzle ORM Setup
```bash
npm install drizzle-orm drizzle-kit better-sqlite3
npm install -D @types/better-sqlite3
# For production (PostgreSQL):
npm install pg
npm install -D @types/pg
```

### Zod Validation Setup
```bash
npm install zod
```

### Stock Service Dependencies
```bash
# Already using Yahoo Finance (no additional package needed - uses fetch API)
npm install date-fns  # For date manipulation
```

### Additional Dependencies
```bash
npm install @headlessui/vue @heroicons/vue
npm install chart.js vue-chartjs
npm install @vueuse/core
npm install ofetch  # Enhanced fetch for API calls
```

### Environment Variables
```env
# Database
DATABASE_URL=postgresql://user:password@localhost:5432/dbname
# or for SQLite development
DATABASE_URL=file:./dev.db

# Better Auth
AUTH_SECRET=your-secret-key-min-32-chars
AUTH_URL=http://localhost:3000

# GitHub OAuth
GITHUB_CLIENT_ID=your-github-client-id
GITHUB_CLIENT_SECRET=your-github-client-secret

# Yahoo Finance (no API key needed)
# Yahoo Finance API is free and doesn't require authentication
```

---

## 📱 Mobile-First Design Principles

1. **Responsive Breakpoints**:
   - Mobile: < 640px
   - Tablet: 640px - 1024px
   - Desktop: > 1024px

2. **Navigation**:
   - Mobile: Bottom tab bar + hamburger menu
   - Desktop: Side navigation panel

3. **Touch Targets**: Minimum 44x44px for all interactive elements

4. **Forms**: Stack vertically on mobile, horizontal on desktop

5. **Tables**: Convert to cards on mobile

6. **Modals**: Full-screen on mobile, centered on desktop

---

## 📈 Progress Tracking

### Phase 0: Authentication (Week 1)
- [ ] Better Auth installed and configured
- [ ] Email/password authentication working
- [ ] GitHub OAuth integrated
- [ ] Auth components created
- [ ] Protected routes implemented
- [ ] Auth middleware configured

### Phase 1: Setup & Infrastructure (Week 2)
- [ ] Database configuration complete
- [ ] Validation layer implemented
- [ ] Project structure created
- [ ] Stock service implemented
- [ ] Yahoo Finance integration working
- [ ] Background stock updater running

### Phase 2: Core Components (Week 3)
- [ ] Layout components built
- [ ] UI library components created
- [ ] Mobile navigation implemented
- [ ] Responsive design working

### Phase 3: Dashboard (Week 4)
- [ ] Dashboard components created
- [ ] API endpoints implemented
- [ ] Charts and visualizations added
- [ ] Real-time data display working

### Phase 4: Expenses (Week 5)
- [ ] Expense management UI complete
- [ ] CRUD operations working
- [ ] Filtering and search implemented
- [ ] Category management working

### Phase 5: Investment Plans (Week 6)
- [ ] Plan creation wizard complete
- [ ] Coverage calculations working
- [ ] Plan management UI finished
- [ ] Expense linking implemented

### Phase 6: Stocks (Week 7)
- [ ] Add stock by symbol working
- [ ] Central stock cache implemented
- [ ] User holdings management complete
- [ ] Yahoo Finance integration tested
- [ ] Stock details page finished
- [ ] Dividend data displaying correctly

### Phase 7: Accounts (Week 8)
- [ ] Account management complete
- [ ] Account types configured
- [ ] Holdings tracking working
- [ ] Multi-account support tested

### Phase 8: Transactions (Week 9)
- [ ] Transaction recording complete
- [ ] Purchase/sale forms working
- [ ] Transaction history implemented
- [ ] Account balance calculations correct

### Phase 9: Reports (Week 10)
- [ ] All reports implemented
- [ ] Charts and visualizations complete
- [ ] Export functionality working
- [ ] Analytics accurate

### Phase 10: Polish (Week 11)
- [ ] All advanced features added
- [ ] Testing complete
- [ ] Documentation finished
- [ ] Ready for deployment

---

## 🎯 Success Criteria

### Authentication & Security
- ✅ Better Auth fully integrated with email/password
- ✅ GitHub OAuth working
- ✅ Protected routes for authenticated users
- ✅ Session management working correctly
- ✅ Secure password handling

### Stock Data & Integration
- ✅ Yahoo Finance API integration working
- ✅ Central stock cache implemented (no duplication)
- ✅ Hourly background updates running
- ✅ Add stock by symbol functionality
- ✅ Auto-detection of dividend frequency
- ✅ Accurate dividend calculations and projections

### Core Features
- ✅ Mobile-first design with seamless responsive experience
- ✅ All CRUD operations working for expenses, stocks, accounts, plans
- ✅ Accurate dividend coverage calculations
- ✅ User-specific stock holdings management
- ✅ Comprehensive reports and analytics

### Technical Excellence
- ✅ Full Drizzle ORM integration with migrations
- ✅ Zod validation on all forms and API endpoints
- ✅ Separate central stocks table from user holdings
- ✅ Efficient caching strategy (1-hour staleness)
- ✅ Error handling and retry logic for API calls

### Documentation & Deployment
- ✅ Complete documentation in README.md
- ✅ API documentation
- ✅ Database schema documentation
- ✅ Production-ready deployment configuration
- ✅ Environment variable configuration guide

---

## 🔄 Recent Updates to Development Plan

### Phase 6 & 7 Completed (October 16, 2025):

#### ✅ **Phase 6: User Profile System - COMPLETED**
**Implementation Summary:**
- **Profile Page**: Created comprehensive `/pages/profile.vue` with tabbed interface
- **Profile Components**:
  - `ProfileImageUpload.vue` - Avatar upload with drag-and-drop support
  - `PasswordChangeForm.vue` - Secure password management with strength indicator
- **API Endpoints**:
  - `GET /api/profile` - Fetch user profile data
  - `PUT /api/profile` - Update profile information
  - `PUT /api/profile/password` - Change password with validation
  - `POST /api/profile/avatar` - Upload profile picture
- **Features Implemented**:
  - Tabbed profile interface (Profile, Account, Security, Preferences)
  - Profile image upload with validation and preview
  - Password strength indicator and requirements checking
  - Email notification preferences
  - Two-factor authentication setup (UI ready)
  - Session management interface
  - Account deletion (danger zone)
  - Display preferences (currency, language)
  - Dashboard preferences (compact mode, auto-refresh)

#### ✅ **Phase 7: Testing & Documentation - COMPLETED**
**Implementation Summary:**
- **UI Design System Documentation**: Created comprehensive `docs/UI_DESIGN_SYSTEM.md`
- **Component Library**: Documented all 16 reusable components
- **Design Tokens**: Color palette, spacing scale, typography system
- **Usage Guidelines**: Implementation patterns and best practices
- **Responsive Design**: Mobile-first approach documentation
- **Form Control Strategy**: When to use ButtonGroup vs RadioGroup vs Toggle
- **Success Criteria**: All original requirements met and documented

### Changes Made (October 16, 2025):

#### 1. **Added Phase 0: Authentication & User Management**
- Integrated Better Auth with email/password authentication
- Added GitHub OAuth support
- Created authentication components and pages
- Implemented protected routes and middleware

#### 2. **Revised Stock Data Architecture**
- **Central Stocks Table**: Single shared table for all stock data (no duplication)
- **User Stock Holdings**: Separate table linking users to their stocks
- **Benefits**: 
  - Eliminates data duplication
  - Efficient caching strategy
  - Single source of truth for stock prices and dividends

#### 3. **Yahoo Finance Integration**
- Based on existing `stockUpdater.ts` implementation
- Fetches real-time stock data and dividend information
- Auto-detects dividend frequency from historical data
- Hourly background updates for cached data
- No API key required (Yahoo Finance is free)

#### 4. **Add Stock by Symbol Feature**
- Users can add stocks by entering symbol (e.g., "AAPL")
- System checks cache first, fetches from Yahoo if needed/stale
- Creates user holding record linked to central stock data
- Displays stock preview before adding

#### 5. **Updated Database Schema**
- Added Better Auth tables (users, sessions, accounts)
- Split stocks table into:
  - `stocks` - Central cache for all stock data
  - `user_stock_holdings` - User-specific ownership data
- Added `last_updated` timestamp for cache staleness checks
- Added unique constraint on user_stock_holdings to prevent duplicates

#### 6. **Enhanced Technical Stack**
- Better Auth for authentication
- Yahoo Finance API (free, no key needed)
- Hourly background job for stock updates
- Drizzle ORM with Better Auth adapter
- Enhanced project structure with services layer

#### 7. **Updated Timeline**
- Shifted all phases by 1 week to accommodate Phase 0
- Total timeline: 11 weeks (was 10 weeks)
- Phase 0-1: Foundation (Auth + Infrastructure)
- Phases 2-10: Feature development

---

### **Phase 4: Expenses Management** (Week 5)

#### 4.1 Database Schema & Types
```typescript
// Tasks:
- Create expenses table with proper relationships
- Define expense enums (Category, Frequency, Priority)
- Set up validation schemas
- Create TypeScript interfaces

// Database Schema:
expenses {
  id: uuid (primary key)
  userId: uuid (foreign key to users)
  name: text (not null)
  amount: decimal(10,2) (not null)
  category: varchar(50) (not null) - enum
  frequency: varchar(20) (not null) - enum
  priority: varchar(20) (not null) - enum
  provider: text (optional)
  nextDueDate: timestamp (optional)
  createdAt: timestamp (auto)
  updatedAt: timestamp (auto)
}

// Enums:
ExpenseCategory: UTILITIES, TRANSPORTATION, INSURANCE, 
                COMMUNICATION, ENTERTAINMENT, TECHNOLOGY, OTHER
ExpenseFrequency: MONTHLY, QUARTERLY, YEARLY, WEEKLY
ExpensePriority: ESSENTIAL, OPTIONAL
```

#### 4.2 API Endpoints
```typescript
// GET /api/expenses - Get all user expenses
// POST /api/expenses - Create new expense
// GET /api/expenses/[id] - Get specific expense
// PUT /api/expenses/[id] - Update expense
// DELETE /api/expenses/[id] - Delete expense
// GET /api/expenses/summary - Get expense summary statistics

// Features:
- Full CRUD operations with proper validation
- User-scoped data access (security)
- Comprehensive error handling
- Zod schema validation
- Proper HTTP status codes
```

#### 4.3 Pinia Store (Expenses)
```typescript
// State Management:
- expenses: Expense[] (reactive array)
- loading: boolean (loading states)
- error: string | null (error handling)
- summary: ExpenseSummary (computed statistics)

// Actions:
- fetchExpenses() - Load all user expenses
- createExpense(data) - Add new expense
- updateExpense(id, data) - Modify existing expense
- deleteExpense(id) - Remove expense
- getExpenseSummary() - Calculate statistics

// Getters:
- monthlyTotal - Sum of all monthly amounts
- yearlyTotal - Monthly total × 12
- essentialExpenses - Filter by priority
- expensesByCategory - Group by category
- expensesByFrequency - Group by frequency
```

#### 4.4 UI Components
```typescript
// Core Components:
- ExpenseCard - Individual expense display (optimized)
- ExpenseRowCard - List view variant
- CreateExpenseModal - Add new expense form
- EditExpenseModal - Modify expense form
- ExpenseFilters - Search and filter controls
- ExpenseSummary - Statistics dashboard

// Features:
- Mobile-first responsive design
- Real-time form validation
- Optimized data display (no redundancy)
- Intuitive user interactions
- Consistent design system
```

#### 4.5 Main Expenses Page
```typescript
// Features:
- Grid and list view modes
- Advanced filtering (category, priority, frequency, amount range)
- Search functionality
- Sort options (name, amount, category, date)
- Statistics cards (total, monthly, yearly, essential)
- Empty state handling
- Loading states
- Error handling

// Layout:
- Sticky navigation header
- Statistics summary cards
- Search and filter controls
- Responsive expense grid/list
- Action buttons (add, edit, delete)
```

#### 4.6 Form Validation & UX
```typescript
// Validation Rules:
- Name: required, 1-100 characters
- Amount: required, positive number, max $1M
- Category: required, valid enum value
- Frequency: required, valid enum value
- Priority: required, valid enum value
- Provider: optional, max 100 characters
- Next Due Date: optional, valid date

// UX Features:
- Real-time validation feedback
- Clear error messages
- Form state management
- Auto-save capabilities
- Keyboard navigation
- Accessibility compliance
```

#### 4.7 Data Calculations
```typescript
// Monthly Amount Calculation:
- Weekly: amount × 4.33
- Monthly: amount (as-is)
- Quarterly: amount ÷ 3
- Yearly: amount ÷ 12

// Summary Statistics:
- Total expenses count
- Monthly total (all expenses converted to monthly)
- Yearly total (monthly × 12)
- Essential expenses total
- Category breakdown
- Priority breakdown
- Frequency breakdown
```

#### 4.8 Error Handling & Edge Cases
```typescript
// Server-Side:
- Authentication validation
- Input sanitization
- Database constraint handling
- Proper error responses
- Logging and monitoring

// Client-Side:
- Network error handling
- Form validation errors
- Loading state management
- Empty state displays
- Optimistic updates
- Error recovery mechanisms
```

#### 4.9 Performance Optimizations
```typescript
// Implemented:
- Efficient database queries
- Proper indexing
- Minimal API calls
- Optimized component rendering
- Lazy loading for large lists
- Debounced search
- Cached calculations

// Results:
- Fast page load times
- Smooth user interactions
- Minimal server load
- Responsive UI updates
```

#### 4.10 Testing & Quality Assurance
```typescript
// Test Coverage:
- API endpoint testing
- Form validation testing
- Component unit tests
- Integration tests
- Error scenario testing
- Performance testing

// Quality Checks:
- TypeScript strict mode
- ESLint configuration
- Prettier formatting
- Accessibility testing
- Cross-browser compatibility
- Mobile responsiveness
```

#### 4.11 Implementation Status
```typescript
// ✅ Completed:
- Database schema and migrations
- API endpoints (full CRUD)
- Pinia store with all actions/getters
- All UI components
- Main expenses page
- Form validation
- Data calculations
- Error handling
- Performance optimizations
- UI optimization (redundancy removal)

// 🎯 Key Achievements:
- Fully functional expense management
- Optimized UI with no redundant data
- Comprehensive error handling
- Mobile-first responsive design
- Real-time calculations
- Secure user-scoped data access
```

#### 4.12 Technical Challenges Resolved
```typescript
// Issues Fixed:
1. Database decimal handling (string to number conversion)
2. Store computed property access patterns
3. API validation error handling
4. UI redundancy and space optimization
5. Form state management
6. Real-time calculation updates
7. Mobile responsiveness
8. Error boundary implementation

// Solutions Implemented:
- Proper data type handling in calculations
- Correct store access patterns
- Robust validation error handling
- Streamlined UI design
- Optimistic updates
- Reactive computed properties
- Responsive design patterns
- Comprehensive error states
```

#### 4.13 Future Enhancements
```typescript
// Planned Features:
- Expense templates for quick creation
- Bulk import/export functionality
- Advanced reporting and analytics
- Expense trends and forecasting
- Integration with bank accounts
- Receipt photo attachments
- Expense sharing between users
- Automated expense categorization
- Budget tracking and alerts
- Expense goal setting
```

---

**Last Updated**: October 16, 2025
