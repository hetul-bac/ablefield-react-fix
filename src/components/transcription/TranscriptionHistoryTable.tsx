import { Button } from "../ui/button";
import { Badge } from "../ui/badge";
import { Eye, Download, Trash2, Pencil } from "lucide-react";
import { showSuccessToast, showErrorToast } from "../../lib/toast-notifications";
import type { Transcription, TranscriptionStatus } from "../../lib/api/transcript";

function StatusBadge({ status }: { status?: TranscriptionStatus }) {
  const s = status ?? "pending";
  const label =
    s === "pending"
      ? "Pending"
      : s === "transcribed"
        ? "Transcribed"
        : s === "edited"
          ? "Edited"
          : s;
  const className =
    s === "pending"
      ? "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400 border-0 text-xs"
      : s === "transcribed"
        ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400 border-0 text-xs"
        : s === "edited"
          ? "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400 border-0 text-xs"
          : "bg-gray-100 text-gray-700 dark:bg-gray-900/30 dark:text-gray-400 border-0 text-xs";
  return <Badge className={className}>{label}</Badge>;
}

interface TranscriptionHistoryTableProps {
  transcriptions: Transcription[];
  onDeleteClick: (transcriptionId: number) => void;
  onEditClick?: (transcriptionId: number) => void;
  isDeleting: boolean;
  deletingId: number | null;
}

export function TranscriptionHistoryTable({
  transcriptions,
  onDeleteClick,
  onEditClick,
  isDeleting,
  deletingId,
}: TranscriptionHistoryTableProps) {
  const handleViewTranscription = (transcription: Transcription) => {
    if (!transcription.ai_transcript?.sentences?.length) return;
    const transcriptionText = transcription.ai_transcript.sentences
      .map((s) => s.text)
      .join(" ");
    const dialog = document.createElement("div");
    dialog.className =
      "fixed inset-0 bg-black/50 flex items-center justify-center z-50";
    dialog.innerHTML = `
      <div class="bg-white dark:bg-gray-800 rounded-lg p-6 max-w-3xl w-full mx-4 max-h-[80vh] overflow-auto">
        <div class="flex items-center justify-between mb-4">
          <h3 class="text-lg font-semibold">AI Transcription</h3>
          <button onclick="this.closest('.fixed').remove()" class="text-gray-400 hover:text-gray-600">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
            </svg>
          </button>
        </div>
        <div class="text-sm text-gray-700 dark:text-gray-300 whitespace-pre-wrap">
          ${transcriptionText}
        </div>
      </div>
    `;
    document.body.appendChild(dialog);
    dialog.querySelector("button")?.addEventListener("click", () => {
      document.body.removeChild(dialog);
    });
  };

  const videoUrl = (t: Transcription) => t.video_url ?? t.ai_video_url;

  const handleDownloadVideo = async (transcription: Transcription) => {
    const url = videoUrl(transcription);
    if (!url) return;

    try {
      const response = await fetch(url, {
        method: "GET",
        credentials: "include",
        mode: "cors",
      });

      if (!response.ok) {
        throw new Error("Fetch failed, using direct link");
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `transcription_${transcription.id}_video.mp4`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      showSuccessToast("Video download started");
    } catch (error: any) {
      try {
        const a = document.createElement("a");
        a.href = url;
        a.download = `transcription_${transcription.id}_video.mp4`;
        a.target = "_blank";
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        showSuccessToast("Video download started");
      } catch (fallbackError: any) {
        console.error("Error downloading video:", fallbackError);
        showErrorToast(
          "Failed to download video. Please try opening the video link directly."
        );
      }
    }
  };

  return (
    <div className='overflow-x-auto'>
      <table className='w-full'>
        <thead>
          <tr className='border-b border-gray-200 dark:border-border'>
            <th className='text-left py-3 px-4 text-sm font-semibold text-gray-600 dark:text-gray-400'>
              Video Name
            </th>
            <th className='text-left py-3 px-4 text-sm font-semibold text-gray-600 dark:text-gray-400'>
              Status
            </th>
            <th className='text-left py-3 px-4 text-sm font-semibold text-gray-600 dark:text-gray-400'>
              Created At
            </th>
            <th className='text-left py-3 px-4 text-sm font-semibold text-gray-600 dark:text-gray-400'>
              Actions
            </th>
          </tr>
        </thead>
        <tbody>
          {transcriptions.map((transcription) => (
            <tr
              key={transcription.id}
              className='border-b border-gray-200 dark:border-border hover:bg-gray-50 dark:hover:bg-gray-900'
            >
              <td className='py-3 px-4'>
                <div className='font-medium text-sm'>
                  {transcription.video_name || `Video ${transcription.id}`}
                </div>
                {(transcription.video_url ?? transcription.original_video_url) && (
                  <div className='text-xs text-muted-foreground mt-1 truncate max-w-md'>
                    {transcription.video_url ?? transcription.original_video_url}
                  </div>
                )}
              </td>
              <td className='py-3 px-4'>
                <StatusBadge status={transcription.status} />
              </td>
              <td className='py-3 px-4 text-sm text-muted-foreground'>
                {transcription.created_at
                  ? new Date(transcription.created_at).toLocaleString("en-US", {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    })
                  : "-"}
              </td>
              <td className='py-3 px-4'>
                <div className='flex items-center gap-2'>
                  {transcription.ai_transcript?.sentences?.length ? (
                    <Button
                      variant='outline'
                      size='sm'
                      onClick={() => handleViewTranscription(transcription)}
                      title='View Transcription'
                    >
                      <Eye className='h-4 w-4' />
                    </Button>
                  ) : null}
                  {onEditClick && (transcription.status === "transcribed" || transcription.status === "edited") && (
                    <Button
                      variant='outline'
                      size='sm'
                      onClick={() => onEditClick(transcription.id)}
                      title='Edit Transcription'
                    >
                      <Pencil className='h-4 w-4' />
                    </Button>
                  )}
                  {videoUrl(transcription) && (
                    <Button
                      variant='outline'
                      size='sm'
                      onClick={() => handleDownloadVideo(transcription)}
                      title='Download Video'
                    >
                      <Download className='h-4 w-4' />
                    </Button>
                  )}
                  <Button
                    variant='outline'
                    size='sm'
                    onClick={() => onDeleteClick(transcription.id)}
                    disabled={isDeleting && deletingId === transcription.id}
                    className='text-red-600 hover:text-red-700 hover:bg-red-50'
                    title='Delete Transcription'
                  >
                    <Trash2 className='h-4 w-4' />
                  </Button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

