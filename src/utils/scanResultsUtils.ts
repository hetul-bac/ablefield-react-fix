/**
 * Utility functions for handling scan results and violation details
 */

import {
  WCAGDetails,
  ViolationDetail,
  ViolationDetailFull,
  ViolationDetailSimple,
  PageDetail,
} from "../lib/api/scans";

/**
 * Check if a detail entry is a string (Format 3)
 */
export function isStringDetail(detail: ViolationDetail): detail is string {
  return typeof detail === "string";
}

/**
 * Check if a detail entry is a full violation detail (Format 1)
 * Used by: alt_text, contrast, keyboard_navigation, resize-text-overlap, resize-text-truncated, etc.
 * Impact is optional (some checks like website resize-text do not include it).
 */
export function isFullViolationDetail(
  detail: ViolationDetail
): detail is ViolationDetailFull {
  return (
    typeof detail === "object" &&
    detail !== null &&
    "rule" in detail &&
    "target" in detail
  );
}

/**
 * Check if a detail entry is a simple violation detail (Format 2)
 * Used by: pause_stop_hide, form_labels, and non-HTML issues with violation_id
 */
export function isSimpleViolationDetail(
  detail: ViolationDetail
): detail is ViolationDetailSimple {
  return (
    typeof detail === "object" &&
    detail !== null &&
    "failureSummary" in detail &&
    !("rule" in detail)
  );
}

/**
 * Get violation_id from any detail that has it (Full, Simple with violation_id, or object with violation_id).
 * Used to show the Generate Fix button and to call generate-fix API for both HTML and non-HTML issues.
 */
export function getViolationId(detail: ViolationDetail): string | undefined {
  if (typeof detail !== "object" || detail === null) return undefined;
  const d = detail as Record<string, unknown>;
  const id = d.violation_id;
  return typeof id === "string" && id ? id : undefined;
}

/**
 * Check if a detail entry is any object format (Format 1 or 2)
 */
export function isViolationDetailObject(
  detail: ViolationDetail
): detail is ViolationDetailFull | ViolationDetailSimple {
  return typeof detail === "object" && detail !== null;
}

/**
 * Get a human-readable summary of violation details
 */
export function getViolationSummary(detail: ViolationDetail): string {
  // Format 3: String
  if (typeof detail === "string") {
    return detail;
  }

  // Format 1 or 2: Object with failureSummary
  if ("failureSummary" in detail) {
    return detail.failureSummary;
  }

  return "No details available";
}

/**
 * Count total violations across all page details
 */
export function getTotalViolationCount(details: WCAGDetails): number {
  if (!details.page_details || details.page_details.length === 0) {
    return 0;
  }

  return details.page_details.reduce(
    (sum, page) => sum + (page.violations || 0),
    0
  );
}

/**
 * Get all unique violation rules from page details (only for Format 1)
 */
export function getUniqueViolationRules(details: WCAGDetails): string[] {
  if (!details.page_details || details.page_details.length === 0) {
    return [];
  }

  const rules = new Set<string>();

  details.page_details.forEach((page) => {
    if (Array.isArray(page.details)) {
      page.details.forEach((detail) => {
        if (isFullViolationDetail(detail)) {
          rules.add(detail.rule);
        }
      });
    }
  });

  return Array.from(rules);
}

/**
 * Format impact level with appropriate styling classes
 */
export function getImpactBadgeClass(impact?: string): string {
  if (!impact) return "bg-gray-100 text-gray-800";

  switch (impact.toLowerCase()) {
    case "critical":
      return "bg-red-600 text-white";
    case "serious":
      return "bg-red-500 text-white";
    case "moderate":
      return "bg-orange-500 text-white";
    case "minor":
      return "bg-yellow-500 text-gray-900";
    default:
      return "bg-gray-100 text-gray-800";
  }
}

/**
 * Get a short excerpt from HTML for display
 */
export function getHtmlExcerpt(html: string, maxLength: number = 100): string {
  if (html.length <= maxLength) {
    return html;
  }
  return html.substring(0, maxLength) + "...";
}

/**
 * Check if details object has any violations
 */
export function hasViolations(details: WCAGDetails): boolean {
  return details.pages_with_violations > 0;
}

/**
 * Get severity level based on rating
 */
export function getSeverityFromRating(rating: number): {
  label: string;
  color: string;
} {
  if (rating <= 2) {
    return { label: "Critical", color: "text-red-600" };
  } else if (rating === 3) {
    return { label: "Moderate", color: "text-orange-600" };
  } else if (rating >= 4) {
    return { label: "Minor", color: "text-yellow-600" };
  }
  return { label: "Unknown", color: "text-gray-600" };
}

/**
 * Format selector for display
 */
export function formatSelector(selector: string): string {
  // Remove overly long selectors and format nicely
  if (selector.length > 80) {
    const parts = selector.split(" > ");
    if (parts.length > 3) {
      return `${parts[0]} > ... > ${parts[parts.length - 1]}`;
    }
  }
  return selector;
}

/**
 * Group page details by impact level (only works for Format 1 violations with impact field)
 */
export function groupDetailsByImpact(
  pageDetails: PageDetail[]
): Record<string, PageDetail[]> {
  const grouped: Record<string, PageDetail[]> = {
    critical: [],
    serious: [],
    moderate: [],
    minor: [],
    other: [],
  };

  pageDetails.forEach((page) => {
    if (!Array.isArray(page.details)) return;

    page.details.forEach((detail) => {
      // Only Format 1 (Full) violations have impact field (optional for some checks)
      if (isFullViolationDetail(detail) && detail.impact) {
        const impact = detail.impact.toLowerCase();
        if (impact in grouped) {
          // Check if page already exists in this impact group
          if (!grouped[impact].find((p) => p.page_url === page.page_url)) {
            grouped[impact].push(page);
          }
        } else {
          if (!grouped.other.find((p) => p.page_url === page.page_url)) {
            grouped.other.push(page);
          }
        }
      }
    });
  });

  return grouped;
}

/**
 * Check if the details object is using the new aggregated structure
 */
export function isAggregatedStructure(details: WCAGDetails): boolean {
  return details.aggregated === true;
}

/**
 * Get the HTML from any violation detail format
 */
export function getHtmlFromDetail(detail: ViolationDetail): string | null {
  if (typeof detail === "string") {
    return null; // Format 3: No HTML
  }
  return detail.html || null; // Format 1 or 2: Has HTML
}
