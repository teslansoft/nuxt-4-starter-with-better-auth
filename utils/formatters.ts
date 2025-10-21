/**
 * Common formatting utility functions to avoid code duplication
 */

/**
 * Format a number as currency (USD)
 */
export const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(amount);
};

/**
 * Format a date string or Date object
 */
export const formatDate = (
  date: string | Date | null | undefined,
  options: { dateOnly?: boolean } = {}
): string => {
  // Handle null, undefined, or empty values
  if (!date) {
    return 'N/A';
  }

  // Handle string dates
  let dateObj: Date;
  if (typeof date === 'string') {
    // Check if it's already a valid date string
    if (date.trim() === '') {
      return 'N/A';
    }
    dateObj = new Date(date);

    // Check if the date is valid
    if (isNaN(dateObj.getTime())) {
      return 'N/A';
    }
  } else {
    // It's already a Date object
    dateObj = date;

    // Check if the date is valid
    if (isNaN(dateObj.getTime())) {
      return 'N/A';
    }
  }

  if (options.dateOnly) {
    return new Intl.DateTimeFormat('en-US', {
      weekday: 'short',
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    }).format(dateObj);
  }

  return new Intl.DateTimeFormat('en-US', {
    weekday: 'short',
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  }).format(dateObj);
};

/**
 * Format a number as percentage
 */
export const formatPercentage = (value: number): string => {
  return `${(value * 100).toFixed(2)}%`;
};

/**
 * Format dividend frequency from number or string to readable text
 */
export const formatDividendFrequency = (
  frequency: string | number | null | undefined
): string => {
  if (!frequency) return 'N/A';

  const freq = frequency.toString().toLowerCase();
  switch (freq) {
    case '4':
    case 'quarterly':
      return 'Quarterly';
    case '12':
    case 'monthly':
      return 'Monthly';
    case '52':
    case 'weekly':
      return 'Weekly';
    case '2':
    case 'semi-annual':
      return 'Semi-Annual';
    case '1':
    case 'annual':
      return 'Annual';
    default:
      return frequency.toString();
  }
};

/**
 * Format coverage percentage with appropriate styling
 * @deprecated Use calculateCoveragePercentage from ~/utils/domain for calculation,
 * then formatPercentageValue for formatting
 * @param current - Current amount covered
 * @param target - Target amount
 * @returns Formatted percentage string
 */
export const formatCoveragePercent = (current: number, target: number): string => {
  if (target === 0) return '0.00%';
  const percent = (current / target) * 100;
  return `${percent.toFixed(2)}%`;
};

/**
 * Format a percentage value for display (pure formatting, no calculation)
 * @param percentage - Percentage value (0-100+)
 * @returns Formatted percentage string
 * @example
 * ```ts
 * formatPercentageValue(75.5) // Returns "75.50%"
 * formatPercentageValue(100) // Returns "100.00%"
 * ```
 */
export const formatPercentageValue = (percentage: number): string => {
  return `${percentage.toFixed(2)}%`;
};

/**
 * Format plan status for display
 */
export const formatPlanStatus = (status: string): string => {
  switch (status.toLowerCase()) {
    case 'planning':
      return 'Planning';
    case 'active':
      return 'Active';
    case 'completed':
      return 'Completed';
    default:
      return status;
  }
};



/**
 * Format large numbers with K, M, B suffixes
 */
export const formatLargeNumber = (num: number): string => {
  if (num >= 1000000000) {
    return (num / 1000000000).toFixed(1) + 'B';
  }
  if (num >= 1000000) {
    return (num / 1000000).toFixed(1) + 'M';
  }
  if (num >= 1000) {
    return (num / 1000).toFixed(1) + 'K';
  }
  return num.toString();
};

/**
 * Format expense frequency from number to readable text
 */
export const formatFrequency = (frequency: number | null | undefined): string => {
  if (!frequency) return 'N/A';

  switch (frequency) {
    case 1:
      return 'Daily';
    case 2:
      return 'Weekly';
    case 3:
      return 'Bi-weekly';
    case 4:
      return 'Monthly';
    case 5:
      return 'Quarterly';
    case 6:
      return 'Annually';
    default:
      return 'Unknown';
  }
};

/**
 * Format a date as relative time (e.g., "2 days ago", "in 3 hours")
 */
export const formatRelativeTime = (
  date: string | Date | null | undefined
): string => {
  if (!date) return 'N/A';

  const dateObj = typeof date === 'string' ? new Date(date) : date;
  if (isNaN(dateObj.getTime())) return 'N/A';

  const now = new Date();
  const diffInSeconds = Math.floor((now.getTime() - dateObj.getTime()) / 1000);

  // Future dates
  if (diffInSeconds < 0) {
    const absDiff = Math.abs(diffInSeconds);
    if (absDiff < 60) return 'in a few seconds';
    if (absDiff < 3600) return `in ${Math.floor(absDiff / 60)} minutes`;
    if (absDiff < 86400) return `in ${Math.floor(absDiff / 3600)} hours`;
    if (absDiff < 604800) return `in ${Math.floor(absDiff / 86400)} days`;
    return formatDate(dateObj, { dateOnly: true });
  }

  // Past dates
  if (diffInSeconds < 60) return 'just now';
  if (diffInSeconds < 3600) {
    const minutes = Math.floor(diffInSeconds / 60);
    return `${minutes} ${minutes === 1 ? 'minute' : 'minutes'} ago`;
  }
  if (diffInSeconds < 86400) {
    const hours = Math.floor(diffInSeconds / 3600);
    return `${hours} ${hours === 1 ? 'hour' : 'hours'} ago`;
  }
  if (diffInSeconds < 604800) {
    const days = Math.floor(diffInSeconds / 86400);
    return `${days} ${days === 1 ? 'day' : 'days'} ago`;
  }
  if (diffInSeconds < 2592000) {
    const weeks = Math.floor(diffInSeconds / 604800);
    return `${weeks} ${weeks === 1 ? 'week' : 'weeks'} ago`;
  }

  // For dates older than a month, show the formatted date
  return formatDate(dateObj, { dateOnly: true });
};
