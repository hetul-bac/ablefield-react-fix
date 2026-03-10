import { SavedRecordsTable, ManualTestRecord } from "./SavedRecordsTable";

interface ProjectOption {
  id: string;
  name: string;
}

interface SavedRecordsTabProps {
  records: ManualTestRecord[];
  isLoadingRecords: boolean;
  onDeleteRecord: (record: ManualTestRecord) => void;
  onEditRecord: (record: ManualTestRecord) => void;
  onRefreshRecords?: () => void;
  projectId?: string;
  projectFilter: string;
  onProjectFilterChange: (value: string) => void;
  projects: ProjectOption[];
  isLoadingProjects?: boolean;
}

export function SavedRecordsTab({
  records,
  isLoadingRecords,
  onDeleteRecord,
  onEditRecord,
  onRefreshRecords,
  projectId,
  projectFilter,
  onProjectFilterChange,
  projects,
  isLoadingProjects,
}: SavedRecordsTabProps) {
  return (
    <div className='space-y-8'>
      <SavedRecordsTable
        records={records}
        isLoadingRecords={isLoadingRecords}
        onDeleteRecord={onDeleteRecord}
        onEditRecord={onEditRecord}
        onRefreshRecords={onRefreshRecords}
        projectId={projectId}
        projectFilter={projectFilter}
        onProjectFilterChange={onProjectFilterChange}
        projects={projects}
        isLoadingProjects={isLoadingProjects}
      />
    </div>
  );
}
