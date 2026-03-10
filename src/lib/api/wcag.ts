/**
 * WCAG automated criteria API (uses api2 / VITE_API_BASE_URL_2)
 */

import { api2 } from "../api";

/** Single automated criterion from GET /api/wcag/automated-criteria/ */
export interface AutomatedCriterionResponse {
  key?: string;
  id?: string;
  label?: string;
  name?: string;
  level?: "A" | "AA" | "AAA";
  wcag_level?: "A" | "AA" | "AAA";
  description?: string;
  wcag_id?: string;
  [k: string]: unknown;
}

/** Normalized criterion for use in the website check form */
export interface AutomatedCriterion {
  key: string;
  label: string;
  level: "A" | "AA" | "AAA";
  description: string;
}

function normalizeLevel(value: string | undefined): "A" | "AA" | "AAA" {
  const s = (value ?? "A").toString().toUpperCase();
  if (s === "AA" || s === "AAA") return s;
  return "A";
}

function normalizeCriterion(
  raw: AutomatedCriterionResponse
): AutomatedCriterion {
  const key =
    (raw.key ?? raw.id ?? (raw.wcag_id && String(raw.wcag_id))) || "unknown";
  return {
    key: String(key),
    label: String(raw.label ?? raw.name ?? key),
    level: normalizeLevel((raw.level ?? raw.wcag_level) as string),
    description: String(raw.description ?? ""),
  };
}

/**
 * Fetch the list of automated WCAG criteria for website scans.
 * GET /api/wcag/automated-criteria/
 * Accepts either a direct array or paginated { results: [...] }.
 */
export const getAutomatedCriteria = async (): Promise<AutomatedCriterion[]> => {
  const response = await api2.get<
    AutomatedCriterionResponse[] | { results: AutomatedCriterionResponse[] }
  >("/api/wcag/automated-criteria/");
  const data = response.data;
  const list = Array.isArray(data)
    ? data
    : data && Array.isArray((data as { results?: unknown }).results)
    ? (data as { results: AutomatedCriterionResponse[] }).results
    : [];
  return list.map(normalizeCriterion);
};
