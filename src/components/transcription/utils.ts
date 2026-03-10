/**
 * Transcription utility functions
 */

export const flattenSentences = (sentences?: { text: string }[]) =>
  sentences?.map((s) => s.text).join("\n") || "";

export const formatTimestamp = (value?: number | null) => {
  if (value === undefined || value === null || Number.isNaN(value)) {
    return "--:--:--";
  }
  const totalSeconds = Math.max(0, Math.floor(value));
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return [hours, minutes, seconds]
    .map((n) => String(n).padStart(2, "0"))
    .join(":");
};

