/**
 * Severity Color System for PDF Accessibility Checker
 * Provides consistent color coding across all components
 */

export type SeverityLevel = 'critical' | 'warning' | 'success' | 'info';
export type ScoreLevel = 'excellent' | 'good' | 'fair' | 'poor';

/**
 * Severity color classes for different UI elements
 */
export const severityColors = {
  critical: {
    icon: 'text-red-600 dark:text-red-400',
    bg: 'bg-red-100 dark:bg-red-900/20',
    border: 'border-red-200 dark:border-red-800',
    badge: 'bg-red-600',
    badgeText: 'text-white',
    text: 'text-red-700 dark:text-red-300',
    hover: 'hover:bg-red-50 dark:hover:bg-red-900/10',
  },
  warning: {
    icon: 'text-yellow-600 dark:text-yellow-400',
    bg: 'bg-yellow-100 dark:bg-yellow-900/20',
    border: 'border-yellow-200 dark:border-yellow-800',
    badge: 'bg-yellow-600',
    badgeText: 'text-white',
    text: 'text-yellow-700 dark:text-yellow-300',
    hover: 'hover:bg-yellow-50 dark:hover:bg-yellow-900/10',
  },
  success: {
    icon: 'text-green-600 dark:text-green-400',
    bg: 'bg-green-100 dark:bg-green-900/20',
    border: 'border-green-200 dark:border-green-800',
    badge: 'bg-green-600',
    badgeText: 'text-white',
    text: 'text-green-700 dark:text-green-300',
    hover: 'hover:bg-green-50 dark:hover:bg-green-900/10',
  },
  info: {
    icon: 'text-blue-600 dark:text-blue-400',
    bg: 'bg-blue-100 dark:bg-blue-900/20',
    border: 'border-blue-200 dark:border-blue-800',
    badge: 'bg-blue-600',
    badgeText: 'text-white',
    text: 'text-blue-700 dark:text-blue-300',
    hover: 'hover:bg-blue-50 dark:hover:bg-blue-900/10',
  },
};

/**
 * Score-based severity mapping
 */
export const scoreColors = {
  excellent: {
    badge: 'bg-green-600',
    text: 'text-green-700 dark:text-green-300',
    icon: 'text-green-600',
    bg: 'bg-green-100 dark:bg-green-900/20',
  },
  good: {
    badge: 'bg-blue-600',
    text: 'text-blue-700 dark:text-blue-300',
    icon: 'text-blue-600',
    bg: 'bg-blue-100 dark:bg-blue-900/20',
  },
  fair: {
    badge: 'bg-yellow-600',
    text: 'text-yellow-700 dark:text-yellow-300',
    icon: 'text-yellow-600',
    bg: 'bg-yellow-100 dark:bg-yellow-900/20',
  },
  poor: {
    badge: 'bg-red-600',
    text: 'text-red-700 dark:text-red-300',
    icon: 'text-red-600',
    bg: 'bg-red-100 dark:bg-red-900/20',
  },
};

/**
 * Get severity level from issue type
 */
export function getSeverityLevel(type: string): SeverityLevel {
  switch (type) {
    case 'critical':
    case 'error':
      return 'critical';
    case 'warning':
    case 'caution':
      return 'warning';
    case 'success':
    case 'passed':
    case 'pass':
      return 'success';
    default:
      return 'info';
  }
}

/**
 * Get score level from score value
 */
export function getScoreLevel(score: number): ScoreLevel {
  if (score >= 90) return 'excellent';
  if (score >= 70) return 'good';
  if (score >= 50) return 'fair';
  return 'poor';
}

/**
 * Get severity colors by type
 */
export function getSeverityColors(type: string) {
  const severity = getSeverityLevel(type);
  return severityColors[severity];
}

/**
 * Get score colors by score value
 */
export function getScoreColors(score: number) {
  const level = getScoreLevel(score);
  return scoreColors[level];
}

/**
 * Get badge label and color for score
 */
export function getScoreBadge(score: number) {
  if (score >= 90) return { label: 'Excellent', color: 'bg-green-600' };
  if (score >= 70) return { label: 'Good', color: 'bg-blue-600' };
  if (score >= 50) return { label: 'Fair', color: 'bg-yellow-600' };
  return { label: 'Poor', color: 'bg-red-600' };
}
