/**
 * Application Configuration
 * Centralized configuration for the entire application
 */

export const APP_CONFIG = {
  // Server Configuration
  server: {
    port: 3006,
    host: '0.0.0.0',
    baseURL: process.env.AUTH_URL || `http://localhost:3006`,
  },

  // Authentication Configuration
  auth: {
    secret: process.env.AUTH_SECRET || 'default-secret-change-in-production',
    trustedOrigins: [
      'http://localhost:3006',
      'http://192.168.1.165:3006'
    ] as string[],
  },

  // Application Metadata
  app: {
    name: 'NuxtAuth Starter',
    description: 'A modern starter template with authentication',
    version: '1.0.0',
  },

  // Navigation Configuration
  navigation: {
    main: [
      {
        id: 'dashboard',
        label: 'Dashboard',
        path: '/dashboard',
        icon: 'IconHome',
        description: 'Overview and analytics',
        requiredAuth: true,
      },
      {
        id: 'expenses',
        label: 'Expenses',
        path: '/expenses',
        icon: 'IconDollarSign',
        description: 'Manage your expenses',
        requiredAuth: true,
      },
      {
        id: 'profile',
        label: 'Profile',
        path: '/profile',
        icon: 'IconUser',
        description: 'User settings and preferences',
        requiredAuth: true,
      },
    ],
    quickActions: [
      {
        id: 'add-expense',
        label: 'Add Expense',
        icon: 'IconPlus',
        action: 'modal:expense-create',
        description: 'Create a new expense',
      },
    ],
  },

  // Feature Flags
  features: {
    expenseManagement: true,
    userProfiles: true,
    passwordChange: true,
    imageUpload: true,
    emailVerification: false,
    socialLogin: false,
  },

  // UI Configuration
  ui: {
    theme: 'light',
    primaryColor: 'blue',
    borderRadius: 'xl',
    animations: true,
  },
} as const;

// Helper functions
export const getAppConfig = () => APP_CONFIG;

export const getNavigationItems = () => APP_CONFIG.navigation.main;

export const getQuickActions = () => APP_CONFIG.navigation.quickActions;

export const getServerConfig = () => APP_CONFIG.server;

export const getAuthConfig = () => APP_CONFIG.auth;

export const isFeatureEnabled = (feature: keyof typeof APP_CONFIG.features) =>
  APP_CONFIG.features[feature];

export type NavigationItem = typeof APP_CONFIG.navigation.main[0];
export type QuickAction = typeof APP_CONFIG.navigation.quickActions[0];
