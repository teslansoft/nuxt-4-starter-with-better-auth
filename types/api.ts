// API Response types
export interface ApiResponse<T = any> {
  statusCode: number;
  data?: T;
  error?: {
    code: string;
    message: string;
    details?: Record<string, string[]>;
  };
}

export interface PaginatedResponse<T> {
  items: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
}

// Stock API types
export interface StockPreview {
  symbol: string;
  name: string;
  currentPrice: number;
  currency: string;
  dividendYield?: number;
  dividendFrequency?: number;
  exchange: string;
}

export interface StockSearchRequest {
  symbol: string;
}

export interface AddStockRequest {
  symbol: string;
}

export interface UpdateStockCacheRequest {
  symbol?: string;
  force?: boolean;
}

// Pagination types
export interface PaginationParams {
  page: number;
  limit: number;
  sortBy?: string;
  sortOrder: 'asc' | 'desc';
}

export interface SearchParams extends PaginationParams {
  q?: string;
  category?: string;
  status?: string;
}

// Cache update response
export interface CacheUpdateResponse {
  message: string;
  updated: number;
  failed: number;
  total: number;
  duration: number;
  cacheStats: {
    totalStocks: number;
    staleStocks: number;
    stalePriceHistory: number;
    activeHoldings: number;
  };
  results: Array<{
    symbol: string;
    success: boolean;
    price?: number;
    error?: string;
  }>;
}

// API Error type
export interface ApiError {
  statusCode: number;
  data?: {
    error?: {
      code: string;
      message: string;
      details?: Record<string, string[]>;
    };
    message?: string;
  };
  message?: string;
}

// Stock Chart types
export interface PricePoint {
  date: string;
  price: number;
}

export interface DividendPoint {
  date: string;
  amount: number;
}

export interface ChartMeta {
  symbol: string;
  period: string;
  currency: string;
  currentPrice: number;
  changePercent: number;
}

export interface StockChartData {
  priceHistory: PricePoint[];
  dividendHistory: DividendPoint[];
  meta: ChartMeta;
}
