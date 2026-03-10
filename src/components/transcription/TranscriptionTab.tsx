import { useState, useEffect } from "react";
import { Video as VideoIcon, History as HistoryIcon } from "lucide-react";
import { TranscribeNewVideo } from "./TranscribeNewVideo";
import { TranscriptionHistory } from "./TranscriptionHistory";
import {
  useTranscriptions,
  useDeleteTranscription,
} from "../../hooks/useTranscriptions";
import { DeleteConfirmationModal } from "../ui/DeleteConfirmationModal";
import {
  showSuccessToast,
  showErrorToast,
} from "../../lib/toast-notifications";
import type { TranscriptState, TranscriptViewMode } from "./types";

interface TranscriptionTabProps {
  organizationId: string;
  userId: string;
}

const initialTranscriptState: TranscriptState = {
  videoFile: null,
  aiTranscript: "",
  originalTranscript: null,
  editingEnabled: false,
  aiTranscriptSentences: [],
  originalTranscriptSentences: [],
  mergeReady: false,
  captionedVideoKey: null,
  captionedVideoUrl: null,
  accuracyPercent: null,
  isGenerating: false,
  isUpdating: false,
  isDownloading: false,
  apiError: null,
};

export function TranscriptionTab({
  organizationId,
  userId,
}: TranscriptionTabProps) {
  const [transcriptViewMode, setTranscriptViewMode] =
    useState<TranscriptViewMode>("new");
  const [transcriptState, setTranscriptState] = useState<TranscriptState>(
    initialTranscriptState
  );
  const [deleteTranscriptionConfirmOpen, setDeleteTranscriptionConfirmOpen] =
    useState(false);
  const [transcriptionIdToDelete, setTranscriptionIdToDelete] = useState<
    number | null
  >(null);

  const {
    data: transcriptionsData,
    isLoading: isLoadingTranscriptions,
    isFetching: isFetchingTranscriptions,
    error: transcriptionsError,
    refetch: refetchTranscriptions,
  } = useTranscriptions(
    organizationId,
    userId,
    transcriptViewMode === "history"
  );
  const transcriptions = transcriptionsData?.transcription_records || [];

  useEffect(() => {
    if (transcriptViewMode === "history") {
      refetchTranscriptions();
    }
  }, [transcriptViewMode, refetchTranscriptions]);

  const deleteTranscriptionMutation = useDeleteTranscription();

  const handleStateChange = (updates: Partial<TranscriptState>) => {
    setTranscriptState((prev) => ({ ...prev, ...updates }));
  };

  const handleTranscriptionSuccess = () => {
    setTranscriptState(initialTranscriptState);
    setTranscriptViewMode("history");
    refetchTranscriptions();
  };

  const handleDeleteTranscriptionClick = (transcriptionId: number) => {
    setTranscriptionIdToDelete(transcriptionId);
    setDeleteTranscriptionConfirmOpen(true);
  };

  const handleDeleteTranscriptionCancel = () => {
    setDeleteTranscriptionConfirmOpen(false);
    setTranscriptionIdToDelete(null);
  };

  const handleDeleteTranscription = async () => {
    if (!transcriptionIdToDelete) return;

    try {
      setDeleteTranscriptionConfirmOpen(false);
      const response = await deleteTranscriptionMutation.mutateAsync({
        organizationId,
        userId,
        transcriptionId: transcriptionIdToDelete,
      });
      if (response.success) {
        showSuccessToast("Transcription deleted successfully");
      } else {
        showErrorToast(response.message || "Failed to delete transcription");
      }
    } catch (error: any) {
      console.error("Error deleting transcription:", error);
      showErrorToast(error.message || "Failed to delete transcription");
    } finally {
      setTranscriptionIdToDelete(null);
    }
  };

  return (
    <>
      <div className='space-y-4'>
        {/* View Mode Toggle - Styled exactly like Manual Records/Transcript tabs */}
        <div className='inline-flex items-center rounded-full border border-gray-200 dark:border-gray-700 bg-gray-100 dark:bg-gray-900 p-1 gap-1'>
          <button
            onClick={() => setTranscriptViewMode("new")}
            className={`
              flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-all
              ${
                transcriptViewMode === "new"
                  ? "bg-white dark:bg-gray-800 text-black dark:text-white shadow-sm"
                  : "text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white"
              }
            `}
          >
            <VideoIcon className='w-4 h-4' />
            <span>Transcribe New Video</span>
          </button>
          <button
            onClick={() => setTranscriptViewMode("history")}
            className={`
              flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-all
              ${
                transcriptViewMode === "history"
                  ? "bg-white dark:bg-gray-800 text-black dark:text-white shadow-sm"
                  : "text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white"
              }
            `}
          >
            <HistoryIcon className='w-4 h-4' />
            <span>History</span>
          </button>
        </div>

        {/* Transcribe New Video Section */}
        {transcriptViewMode === "new" && (
          <TranscribeNewVideo
            organizationId={organizationId}
            userId={userId}
            state={transcriptState}
            onStateChange={handleStateChange}
            onTranscriptionSuccess={handleTranscriptionSuccess}
          />
        )}

        {/* Transcription History Section */}
        {transcriptViewMode === "history" && (
          <TranscriptionHistory
            transcriptions={transcriptions}
            isLoading={isLoadingTranscriptions}
            isFetching={isFetchingTranscriptions}
            error={transcriptionsError}
            onDeleteClick={handleDeleteTranscriptionClick}
            onSwitchToNew={() => setTranscriptViewMode("new")}
            isDeleting={deleteTranscriptionMutation.isPending}
            deletingId={transcriptionIdToDelete}
            organizationId={organizationId}
            userId={userId}
          />
        )}
      </div>

      {/* Delete Transcription Confirmation Modal */}
      <DeleteConfirmationModal
        open={deleteTranscriptionConfirmOpen}
        onCancel={handleDeleteTranscriptionCancel}
        onConfirm={handleDeleteTranscription}
        isDeleting={deleteTranscriptionMutation.isPending}
        title='Delete Transcription'
        description='This action cannot be undone and will permanently remove the transcription and all associated data.'
        zIndex={100}
      />
    </>
  );
}
