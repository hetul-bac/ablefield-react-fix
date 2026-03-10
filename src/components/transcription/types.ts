/**
 * Transcription-related types and interfaces
 */

export interface TranscriptSentence {
  start?: number;
  end?: number;
  text: string;
}

export interface TranscriptState {
  videoFile: File | null;
  aiTranscript: string;
  originalTranscript: string | null;
  editingEnabled: boolean;
  aiTranscriptSentences: TranscriptSentence[];
  originalTranscriptSentences: TranscriptSentence[];
  mergeReady: boolean;
  captionedVideoKey: string | null;
  captionedVideoUrl: string | null;
  accuracyPercent: number | null;
  isGenerating: boolean;
  isUpdating: boolean;
  isDownloading: boolean;
  apiError: string | null;
}

export type TranscriptViewMode = "new" | "history";
