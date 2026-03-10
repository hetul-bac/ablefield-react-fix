import { useState } from "react";
import { Card } from "../ui/card";
import { Button } from "../ui/button";
import {
  Loader2,
  AlertCircle,
  Video as VideoIcon,
  RefreshCw,
} from "lucide-react";
import { TranscriptionHistoryTable } from "./TranscriptionHistoryTable";
import { TranscriptionEditDialog } from "./TranscriptionEditDialog";
import { useQueryClient } from "@tanstack/react-query";
import type { Transcription } from "../../lib/api/transcript";

interface TranscriptionHistoryProps {
  transcriptions: Transcription[];
  isLoading: boolean;
  isFetching?: boolean;
  error: Error | null;
  onDeleteClick: (transcriptionId: number) => void;
  onSwitchToNew: () => void;
  isDeleting: boolean;
  deletingId: number | null;
  organizationId: string;
  userId: string;
}

export function TranscriptionHistory({
  transcriptions,
  isLoading,
  isFetching = false,
  error,
  onDeleteClick,
  onSwitchToNew,
  isDeleting,
  deletingId,
  organizationId,
  userId,
}: TranscriptionHistoryProps) {
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [transcriptionIdToEdit, setTranscriptionIdToEdit] = useState<
    number | null
  >(null);
  const queryClient = useQueryClient();

  const handleEditClick = (transcriptionId: number) => {
    setTranscriptionIdToEdit(transcriptionId);
    setEditDialogOpen(true);
  };

  const handleEditDialogOpenChange = (open: boolean) => {
    setEditDialogOpen(open);
    if (!open) setTranscriptionIdToEdit(null);
  };

  const handleEditDialogSaved = () => {
    queryClient.invalidateQueries({
      queryKey: ["transcriptions", organizationId, userId],
    });
  };

  const handleRefresh = () => {
    queryClient.invalidateQueries({
      queryKey: ["transcriptions", organizationId, userId],
    });
  };

  return (
    <Card className='p-6'>
      <div className='flex items-center justify-between mb-6'>
        <h2 className='text-2xl font-semibold'>Transcription History</h2>
        <div className='flex items-center gap-2'>
          <Button
            variant='outline'
            size='default'
            onClick={handleRefresh}
            disabled={isLoading || isFetching}
          >
            <RefreshCw
              className={`w-4 h-4 mr-2 ${
                isLoading || isFetching ? "animate-spin" : ""
              }`}
            />
            Refresh
          </Button>
          <Button
            onClick={onSwitchToNew}
            className='bg-brand-blue hover:bg-brand-blue/90 text-white'
          >
            <VideoIcon className='w-4 h-4 mr-2' />
            Transcribe New Video
          </Button>
        </div>
      </div>

      {isLoading ? (
        <div className='flex items-center justify-center py-12'>
          <div className='text-center'>
            <Loader2 className='h-8 w-8 animate-spin mx-auto mb-4 text-brand-blue' />
            <p className='text-muted-foreground'>Loading transcriptions...</p>
          </div>
        </div>
      ) : error ? (
        <div className='flex items-center justify-center py-12'>
          <div className='text-center'>
            <AlertCircle className='h-12 w-12 mx-auto mb-4 text-red-400' />
            <p className='text-lg font-medium text-muted-foreground'>
              Error loading transcriptions
            </p>
            <p className='text-sm text-muted-foreground mt-2'>
              {error instanceof Error
                ? error.message
                : "Failed to load transcriptions"}
            </p>
          </div>
        </div>
      ) : transcriptions.length === 0 ? (
        <div className='flex items-center justify-center py-12'>
          <div className='text-center'>
            <VideoIcon className='h-12 w-12 mx-auto mb-4 text-gray-400' />
            <p className='text-lg font-medium text-muted-foreground'>
              No transcriptions found
            </p>
            <p className='text-sm text-muted-foreground mt-2'>
              Start by transcribing your first video
            </p>
            <Button
              onClick={onSwitchToNew}
              className='mt-4 bg-brand-blue hover:bg-brand-blue/90 text-white'
            >
              <VideoIcon className='w-4 h-4 mr-2' />
              Transcribe Video
            </Button>
          </div>
        </div>
      ) : (
        <>
          <TranscriptionHistoryTable
            transcriptions={transcriptions}
            onDeleteClick={onDeleteClick}
            onEditClick={handleEditClick}
            isDeleting={isDeleting}
            deletingId={deletingId}
          />
          <TranscriptionEditDialog
            open={editDialogOpen}
            onOpenChange={handleEditDialogOpenChange}
            transcriptionId={transcriptionIdToEdit}
            organizationId={organizationId}
            userId={userId}
            onSaved={handleEditDialogSaved}
          />
        </>
      )}
    </Card>
  );
}
