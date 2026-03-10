# Transcription Component Structure

This directory contains the refactored Transcription functionality, broken down into maintainable, reusable components.

## Directory Structure

```
transcription/
├── README.md                    # This file
├── types.ts                     # TypeScript types and interfaces
├── utils.ts                     # Utility functions (formatTimestamp, flattenSentences)
├── TranscriptionTab.tsx         # Main tab component (orchestrator)
├── TranscribeNewVideo.tsx       # New video transcription section
├── TranscriptionHistory.tsx    # History section wrapper
└── TranscriptionHistoryTable.tsx # History table component
```

## Component Overview

### TranscriptionTab.tsx
- Main orchestrator component for the transcription tab
- Manages view mode state (new/history)
- Handles delete confirmation modal
- Coordinates between TranscribeNewVideo and TranscriptionHistory components

### TranscribeNewVideo.tsx
- Handles video upload and transcript generation
- Manages transcript editing state
- Handles transcript merging
- Displays original and AI transcripts side-by-side

### TranscriptionHistory.tsx
- Wrapper component for the history view
- Handles loading, error, and empty states
- Provides header with action buttons

### TranscriptionHistoryTable.tsx
- Displays transcription history in a table format
- Handles view, download, and delete actions
- Reusable table component

## Usage

```tsx
import { TranscriptionTab } from "./transcription/TranscriptionTab";

<TranscriptionTab
  organizationId={organizationId}
  userId={userId}
/>
```

## State Management

- Uses React Query hooks (`useTranscriptions`, `useDeleteTranscription`, etc.)
- Local state managed through props and callbacks
- No global state required

## Benefits

- **Separation of Concerns**: Each component has a single responsibility
- **Reusability**: Components can be used independently
- **Maintainability**: Easier to test and modify individual components
- **Type Safety**: Shared types in `types.ts`
- **Consistency**: Follows the same pattern as workspace-settings

