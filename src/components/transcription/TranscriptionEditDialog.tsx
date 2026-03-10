import { useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "../ui/dialog";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { Checkbox } from "../ui/checkbox";
import { Loader2 } from "lucide-react";
import {
  getTranscriptionEdit,
  type TranscriptionEditResponse,
} from "../../lib/api/transcript";
import { useAppSelector } from "../../store/hooks";
import { useMergeTranscript } from "../../hooks/useTranscriptions";
import {
  showSuccessToast,
  showErrorToast,
} from "../../lib/toast-notifications";
import { formatTimestamp } from "./utils";

type EditSentence = { start?: number; end?: number; text: string };

interface TranscriptionEditDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  transcriptionId: number | null;
  organizationId: string;
  userId: string;
  onSaved?: () => void;
}

export function TranscriptionEditDialog({
  open,
  onOpenChange,
  transcriptionId,
  organizationId,
  userId,
  onSaved,
}: TranscriptionEditDialogProps) {
  const { userInfo } = useAppSelector((state) => state.user);
  const userEmail = userInfo?.microsoft_email;
  const mergeTranscriptMutation = useMergeTranscript();

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [editData, setEditData] = useState<TranscriptionEditResponse | null>(
    null
  );
  const [aiSentences, setAiSentences] = useState<EditSentence[]>([]);
  const [originalSentences, setOriginalSentences] = useState<EditSentence[]>(
    []
  );
  const [videoS3Key, setVideoS3Key] = useState<string | null>(null);
  const [captionedVideoUrl, setCaptionedVideoUrl] = useState<string | null>(
    null
  );
  const [accuracyPercent, setAccuracyPercent] = useState<number | null>(null);
  const [editingEnabled, setEditingEnabled] = useState(false);

  useEffect(() => {
    if (!open || transcriptionId == null) {
      setEditData(null);
      setAiSentences([]);
      setOriginalSentences([]);
      setVideoS3Key(null);
      setCaptionedVideoUrl(null);
      setAccuracyPercent(null);
      setEditingEnabled(false);
      setError(null);
      return;
    }

    let cancelled = false;
    setLoading(true);
    setError(null);

    getTranscriptionEdit(transcriptionId, organizationId, userId, userEmail)
      .then((data) => {
        if (cancelled) return;
        setEditData(data);
        const aiList =
          data.ai_transcript?.sentences?.map((s) => ({
            start: s.start,
            end: s.end,
            text: s.text,
          })) ?? [];
        setAiSentences(aiList);
        const origList =
          data.original_transcript?.sentences?.map((s) => ({
            start: s.start,
            end: s.end,
            text: s.text,
          })) ?? [];
        setOriginalSentences(origList);
        const s3Key =
          (data.video_s3_key as string | undefined) ??
          (data.captioned_video_key as string | undefined) ??
          null;
        setVideoS3Key(s3Key);
        const url =
          (data.captioned_video_url as string | undefined) ??
          (data.captioned_video_signed_url as string | undefined) ??
          null;
        setCaptionedVideoUrl(url);
        const acc = data.transcript_comparison?.accuracy_percent;
        setAccuracyPercent(
          acc != null && typeof acc === "number" && !Number.isNaN(acc)
            ? acc
            : null
        );
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setError(
          err instanceof Error
            ? err.message
            : "Failed to load transcription for editing."
        );
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [open, transcriptionId, organizationId, userId, userEmail]);

  const handleAiSentenceChange = (index: number, text: string) => {
    setAiSentences((prev) => {
      const next = [...prev];
      next[index] = { ...next[index], text };
      return next;
    });
  };

  const handleSave = async () => {
    if (!videoS3Key || aiSentences.length === 0) {
      showErrorToast("Missing video key or sentences. Cannot save.");
      return;
    }
    try {
      await mergeTranscriptMutation.mutateAsync({
        videoS3Key,
        sentences: aiSentences,
        organizationId,
        userId,
      });
      showSuccessToast("Transcription updated successfully.");
      onOpenChange(false);
      onSaved?.();
    } catch (err: unknown) {
      showErrorToast(
        err instanceof Error ? err.message : "Failed to save transcription."
      );
    }
  };

  const handleDownloadVideo = () => {
    if (captionedVideoUrl) {
      window.location.href = captionedVideoUrl;
      showSuccessToast("Opening video");
    }
  };

  const title = editData?.video_name
    ? `Edit: ${String(editData.video_name)}`
    : "Edit Transcription";

  const hasOriginal = originalSentences.length > 0;
  const hasAi = aiSentences.length > 0;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className='w-[95vw] max-w-[64rem] sm:!max-w-[64rem] max-h-[90vh] overflow-hidden flex flex-col'>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
        </DialogHeader>

        <div className='flex-1 overflow-y-auto space-y-4 py-2'>
          {loading && (
            <div className='flex items-center justify-center py-12'>
              <Loader2 className='h-8 w-8 animate-spin text-brand-blue' />
            </div>
          )}
          {error && (
            <p className='text-sm text-red-600 dark:text-red-400'>{error}</p>
          )}

          {!loading && !error && (hasOriginal || hasAi) && (
            <>
              {accuracyPercent != null && (
                <div className='flex items-center justify-between rounded-md border bg-muted/50 px-4 py-2'>
                  <span className='text-sm font-semibold text-brand-blue'>
                    Accuracy: {accuracyPercent.toFixed(2)}%
                  </span>
                </div>
              )}

              <div
                className={`grid gap-6 ${hasOriginal ? "md:grid-cols-2" : ""}`}
              >
                {hasOriginal && (
                  <div className='space-y-2'>
                    <Label>Original transcript (from subtitles)</Label>
                    <div className='space-y-2 rounded-md border bg-muted/30 p-3 max-h-[50vh] overflow-y-auto'>
                      {originalSentences.map((s, idx) => (
                        <div
                          key={`orig-${idx}`}
                          className='flex items-start gap-3 text-sm'
                        >
                          <span className='w-28 shrink-0 font-mono text-xs text-muted-foreground'>
                            {formatTimestamp(s.start)} –{" "}
                            {formatTimestamp(s.end)}
                          </span>
                          <span>{s.text}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className='space-y-3'>
                  <div className='flex items-center gap-2'>
                    <Checkbox
                      id='edit-dialog-toggle-editing'
                      checked={editingEnabled}
                      onCheckedChange={(checked) =>
                        setEditingEnabled(checked === true)
                      }
                    />
                    <Label
                      htmlFor='edit-dialog-toggle-editing'
                      className='text-sm font-medium'
                    >
                      Enable Editing
                    </Label>
                  </div>

                  <div className='space-y-2 rounded-md border bg-muted/30 p-3'>
                    <div className='flex items-center justify-between'>
                      <div className='text-sm font-medium text-muted-foreground'>
                        AI transcript with timestamps
                      </div>
                      {hasAi && (
                        <div className='text-xs text-muted-foreground'>
                          {aiSentences.length} sentences
                        </div>
                      )}
                    </div>
                    {hasAi ? (
                      <div className='max-h-[50vh] overflow-y-auto space-y-2'>
                        {aiSentences.map((s, idx) => (
                          <div
                            key={`ai-${idx}`}
                            className='flex items-start gap-3 text-sm'
                          >
                            <span className='w-28 shrink-0 font-mono text-xs text-muted-foreground pt-2'>
                              {formatTimestamp(s.start)} –{" "}
                              {formatTimestamp(s.end)}
                            </span>
                            {editingEnabled ? (
                              <Input
                                value={s.text}
                                onChange={(e) =>
                                  handleAiSentenceChange(idx, e.target.value)
                                }
                                className='flex-1'
                              />
                            ) : (
                              <span>{s.text}</span>
                            )}
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className='text-sm text-muted-foreground'>
                        AI transcript not available.
                      </p>
                    )}
                  </div>

                  {captionedVideoUrl && (
                    <div className='flex justify-end'>
                      <Button
                        variant='outline'
                        onClick={handleDownloadVideo}
                        disabled={mergeTranscriptMutation.isPending}
                      >
                        Download Video
                      </Button>
                    </div>
                  )}
                </div>
              </div>
            </>
          )}

          {!loading && !error && !hasOriginal && !hasAi && editData != null && (
            <p className='text-sm text-muted-foreground'>
              No transcript data to edit for this transcription.
            </p>
          )}
        </div>

        <DialogFooter>
          <Button variant='outline' onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button
            onClick={handleSave}
            disabled={
              loading ||
              !videoS3Key ||
              !hasAi ||
              mergeTranscriptMutation.isPending
            }
            className='bg-brand-blue text-white hover:bg-brand-blue/90'
          >
            {mergeTranscriptMutation.isPending && (
              <Loader2 className='mr-2 h-4 w-4 animate-spin' />
            )}
            {mergeTranscriptMutation.isPending
              ? "Saving..."
              : "Merge AI Transcript"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
