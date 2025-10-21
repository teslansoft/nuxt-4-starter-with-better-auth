/**
 * Investment Plan UI Helper Composable
 * Provides consistent UI styling helpers for investment plan components
 * Eliminates duplicate helper functions across plan-related components
 */

export const usePlanHelpers = () => {
  /**
   * Get badge variant for plan status
   * @param status - Plan status string ('active', 'planning', 'completed')
   * @returns Badge variant for UI component
   */
  const getStatusVariant = (status: string): string => {
    switch (status.toLowerCase()) {
      case 'active':
        return 'success';
      case 'planning':
        return 'info';
      case 'completed':
        return 'secondary';
      default:
        return 'secondary';
    }
  };

  /**
   * Get text color class based on coverage percentage
   * @param percent - Coverage percentage (0-100+)
   * @returns Tailwind CSS text color class
   */
  const getCoverageColor = (percent: number): string => {
    if (percent >= 100) return 'text-green-600';
    if (percent >= 50) return 'text-yellow-600';
    return 'text-red-600';
  };

  /**
   * Get progress bar gradient color based on coverage percentage
   * @param percent - Coverage percentage (0-100+)
   * @returns Tailwind CSS gradient background class
   */
  const getCoverageBarColor = (percent: number): string => {
    if (percent >= 100) return 'bg-gradient-to-r from-green-500 to-green-600';
    if (percent >= 50) return 'bg-gradient-to-r from-yellow-500 to-orange-500';
    return 'bg-gradient-to-r from-red-500 to-red-600';
  };

  /**
   * Get badge variant for contribution percentage
   * Used in Step3CoverageReview for displaying contribution levels
   * @param percent - Contribution percentage (0-100+)
   * @returns Badge variant for UI component
   */
  const getContributionVariant = (percent: number): string => {
    if (percent >= 50) return 'success';
    if (percent >= 25) return 'warning';
    return 'danger';
  };

  return {
    getStatusVariant,
    getCoverageColor,
    getCoverageBarColor,
    getContributionVariant,
  };
};
