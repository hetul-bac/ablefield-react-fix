import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { Checkbox } from "../ui/checkbox";
import { Loader2 } from "lucide-react";
import {
  showSuccessToast,
  showErrorToast,
} from "../../lib/toast-notifications";
import {
  useGenerateTranscript,
  useMergeTranscript,
} from "../../hooks/useTranscriptions";
import { flattenSentences, formatTimestamp } from "./utils";
import type { TranscriptState, TranscriptSentence } from "./types";
import type { TranscribeAsyncResponse } from "../../lib/api/transcript";

interface TranscribeNewVideoProps {
  organizationId: string;
  userId: string;
  state: TranscriptState;
  onStateChange: (updates: Partial<TranscriptState>) => void;
  onTranscriptionSuccess?: () => void;
}

export function TranscribeNewVideo({
  organizationId,
  userId,
  state,
  onStateChange,
  onTranscriptionSuccess,
}: TranscribeNewVideoProps) {
  const generateTranscriptMutation = useGenerateTranscript();
  const mergeTranscriptMutation = useMergeTranscript();

  const updateAiTranscriptFromSentences = (sentences: TranscriptSentence[]) => {
    onStateChange({
      aiTranscript: sentences.map((s) => s.text).join("\n"),
    });
  };

  const handleAiSentenceChange = (index: number, text: string) => {
    const next = [...state.aiTranscriptSentences];
    if (index < next.length) {
      next[index] = { ...next[index], text };
    }
    updateAiTranscriptFromSentences(next);
    onStateChange({
      aiTranscriptSentences: next,
      mergeReady: true,
    });
  };

  const isAsyncTranscribeResponse = (
    data: unknown
  ): data is TranscribeAsyncResponse =>
    data != null &&
    typeof data === "object" &&
    "status" in data &&
    (data as TranscribeAsyncResponse).status === "PROCESSING" &&
    (data as TranscribeAsyncResponse).success === true;

  const handleGenerateTranscript = async () => {
    if (!state.videoFile) {
      onStateChange({ apiError: "Please upload a video file first." });
      return;
    }

    onStateChange({ isGenerating: true, apiError: null });

    try {
      const data = await generateTranscriptMutation.mutateAsync({
        videoFile: state.videoFile,
        organizationId,
        userId,
      });

      if (isAsyncTranscribeResponse(data)) {
        const message = "Transcribing your video";
        const description =
          "We're transcribing your video now. Larger or longer videos may take additional time to process. You'll be notified once the transcription is complete.";
        showSuccessToast(message, { description });
        onStateChange({ isGenerating: false });
        onTranscriptionSuccess?.();
        return;
      }

      const aiText = flattenSentences(data?.ai_transcript?.sentences);
      const originalText = data?.original_transcript?.sentences
        ? flattenSentences(data.original_transcript.sentences)
        : null;

      onStateChange({
        aiTranscript: aiText,
        originalTranscript: originalText,
        aiTranscriptSentences: data?.ai_transcript?.sentences || [],
        originalTranscriptSentences: data?.original_transcript?.sentences || [],
        captionedVideoKey: data?.captioned_video_key || null,
        captionedVideoUrl:
          data?.captioned_video_url || data?.captioned_video_signed_url || null,
        accuracyPercent: data?.transcript_comparison?.accuracy_percent ?? null,
        editingEnabled: false,
        mergeReady: true,
      });
      showSuccessToast("Transcript generated");
      onTranscriptionSuccess?.();
    } catch (error: any) {
      const message = error?.message || "Unable to generate transcript";
      onStateChange({ apiError: message });
      showErrorToast(message);
    } finally {
      onStateChange({ isGenerating: false });
    }
  };

  const handleMergeTranscript = async () => {
    if (!state.captionedVideoKey) {
      onStateChange({
        apiError: "Missing video reference for update. Please generate again.",
      });
      return;
    }

    const lines = state.aiTranscript
      .split(/\r?\n/)
      .map((t) => t.trim())
      .filter(Boolean);

    const updatedSentences =
      state.aiTranscriptSentences.length > 0
        ? state.aiTranscriptSentences.map((sentence, index) => ({
            ...sentence,
            text: lines[index] ?? sentence.text,
          }))
        : lines.map((text) => ({ text }));

    onStateChange({ isUpdating: true, apiError: null });

    try {
      const updateResponse = await mergeTranscriptMutation.mutateAsync({
        videoS3Key: state.captionedVideoKey,
        sentences: updatedSentences,
        organizationId,
        userId,
      });

      if (isAsyncTranscribeResponse(updateResponse)) {
        const message = "Transcribing your video";
        const description =
          "We're transcribing your video now. Larger or longer videos may take additional time to process. You'll be notified once the transcription is complete.";
        showSuccessToast(message, { description });
        onStateChange({ isUpdating: false });
        onTranscriptionSuccess?.();
        return;
      }

      onStateChange({
        aiTranscriptSentences: updatedSentences,
        captionedVideoKey:
          updateResponse?.captioned_video_key || state.captionedVideoKey,
        captionedVideoUrl:
          updateResponse?.captioned_video_url ||
          updateResponse?.captioned_video_signed_url ||
          state.captionedVideoUrl,
        accuracyPercent:
          updateResponse?.transcript_comparison?.accuracy_percent ??
          state.accuracyPercent,
        editingEnabled: false,
        mergeReady: false,
      });
      showSuccessToast("AI Transcript Merged Successfully");
      onTranscriptionSuccess?.();
    } catch (error: any) {
      const message = error?.message || "Unable to update transcript";
      onStateChange({ apiError: message });
      showErrorToast(message);
    } finally {
      onStateChange({ isUpdating: false });
    }
  };

  const handleDownloadTranscript = async () => {
    if (!state.captionedVideoUrl && state.aiTranscriptSentences.length === 0) {
      onStateChange({ apiError: "No transcript available to download." });
      showErrorToast("No transcript available to download.");
      return;
    }

    onStateChange({ isDownloading: true, apiError: null });

    try {
      if (state.captionedVideoUrl) {
        window.location.href = state.captionedVideoUrl;
        showSuccessToast("Opening transcript");
        return;
      }
    } catch (error: any) {
      const message = error?.message || "Unable to open transcript";
      onStateChange({ apiError: message });
      showErrorToast(message);
    } finally {
      onStateChange({ isDownloading: false });
    }
  };

  return (
    <div className='relative space-y-6 rounded-lg border bg-white p-4 shadow-sm'>
      <div className='space-y-2'>
        <div className='space-y-2'>
          <Label htmlFor='transcript-video'>Upload video</Label>
          <Input
            id='transcript-video'
            type='file'
            accept='video/*'
            onChange={(event) =>
              onStateChange({
                videoFile: event.target.files?.[0] || null,
              })
            }
            aria-label='Upload video'
          />
          {state.videoFile && (
            <p className='text-xs text-muted-foreground'>
              Selected: {state.videoFile.name}
            </p>
          )}
        </div>
        <Button
          className='bg-brand-blue hover:bg-brand-blue/90 text-white '
          onClick={handleGenerateTranscript}
          disabled={!state.videoFile || state.isGenerating}
          aria-label='Generate transcript'
        >
          {state.isGenerating && (
            <Loader2 className='mr-2 h-4 w-4 animate-spin' />
          )}
          {state.isGenerating ? "Generating..." : "Generate Transcript"}
        </Button>
      </div>

      {state.apiError && (
        <p className='text-sm text-red-600'>{state.apiError}</p>
      )}

      {state.accuracyPercent !== null && (
        <div className='flex items-center justify-between rounded-md border bg-muted/50 px-4 py-2'>
          <span className='text-sm font-semibold text-brand-blue'>
            Accuracy: {state.accuracyPercent.toFixed(2)}%
          </span>
        </div>
      )}

      <div
        className={`grid gap-6 ${
          state.originalTranscript ? "md:grid-cols-2" : ""
        }`}
      >
        {state.originalTranscript && (
          <div className='space-y-2'>
            <Label>Original transcript (from subtitles)</Label>
            <div className='space-y-2 rounded-md border bg-muted/30 p-3'>
              {state.originalTranscriptSentences.length > 0 ? (
                state.originalTranscriptSentences.map((sentence, idx) => (
                  <div
                    key={`orig-${idx}`}
                    className='flex items-start gap-3 text-sm'
                  >
                    <span className='w-28 shrink-0 font-mono text-xs text-muted-foreground'>
                      {formatTimestamp(sentence.start)} –{" "}
                      {formatTimestamp(sentence.end)}
                    </span>
                    <span>{sentence.text}</span>
                  </div>
                ))
              ) : (
                <p className='text-sm text-muted-foreground'>
                  Original transcript not available.
                </p>
              )}
            </div>
          </div>
        )}

        <div className='space-y-3'>
          <div className='flex items-center gap-2'>
            <Checkbox
              id='toggle-editing'
              checked={state.editingEnabled}
              onCheckedChange={(checked) =>
                onStateChange({ editingEnabled: checked === true })
              }
            />
            <Label htmlFor='toggle-editing' className='text-sm font-medium'>
              Enable Editing
            </Label>
          </div>

          <div className='space-y-2 rounded-md border bg-muted/30 p-3'>
            <div className='flex items-center justify-between'>
              <div className='text-sm font-medium text-muted-foreground'>
                AI transcript with timestamps
              </div>
              {state.aiTranscriptSentences.length > 0 && (
                <div className='text-xs text-muted-foreground'>
                  {state.aiTranscriptSentences.length} sentences
                </div>
              )}
            </div>
            {state.aiTranscriptSentences.length > 0 ? (
              state.aiTranscriptSentences.map((sentence, idx) => (
                <div
                  key={`ai-${idx}`}
                  className='flex items-start gap-3 text-sm'
                >
                  <span className='w-28 shrink-0 font-mono text-xs text-muted-foreground'>
                    {formatTimestamp(sentence.start)} –{" "}
                    {formatTimestamp(sentence.end)}
                  </span>
                  {state.editingEnabled ? (
                    <Input
                      value={sentence.text}
                      onChange={(e) =>
                        handleAiSentenceChange(idx, e.target.value)
                      }
                      className='flex-1'
                    />
                  ) : (
                    <span>{sentence.text}</span>
                  )}
                </div>
              ))
            ) : (
              <p className='text-sm text-muted-foreground'>
                AI transcript not available.
              </p>
            )}
          </div>

          {state.aiTranscript && (
            <div className='flex flex-wrap justify-end gap-2'>
              <Button
                variant='outline'
                onClick={handleDownloadTranscript}
                disabled={
                  state.isGenerating ||
                  state.isUpdating ||
                  state.isDownloading ||
                  !state.captionedVideoUrl
                }
                aria-label='Download video'
              >
                {state.isDownloading ? "Downloading..." : "Download Video"}
              </Button>
              <Button
                variant='secondary'
                onClick={handleMergeTranscript}
                disabled={
                  state.isGenerating ||
                  state.isUpdating ||
                  !state.captionedVideoKey ||
                  (!state.aiTranscript &&
                    state.aiTranscriptSentences.length === 0) ||
                  !state.mergeReady
                }
                className='bg-brand-blue text-white hover:bg-brand-blue/90'
                aria-label='Merge AI transcript'
              >
                {state.isUpdating && (
                  <Loader2 className='mr-2 h-4 w-4 animate-spin' />
                )}
                {state.isUpdating ? "Merging..." : "Merge AI Transcript"}
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
