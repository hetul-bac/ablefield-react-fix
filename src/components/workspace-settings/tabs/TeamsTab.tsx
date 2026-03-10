import { Button } from "../../ui/button";
import { Input } from "../../ui/input";
import { Search, Plus } from "lucide-react";
import { TeamDetail } from "../types";

interface TeamsTabProps {
  teams: TeamDetail[];
  filteredTeams: TeamDetail[];
  teamSearchQuery: string;
  onSearchChange: (query: string) => void;
  onCreateClick: () => void;
  onEdit: (team: TeamDetail) => void;
  onDelete: (team: TeamDetail) => void;
}

export function TeamsTab({
  teams,
  filteredTeams,
  teamSearchQuery,
  onSearchChange,
  onCreateClick,
  onEdit,
  onDelete,
}: TeamsTabProps) {
  // This is a simplified version - full implementation would include TeamTable component
  return (
    <div className='space-y-6'>
      <div className='flex flex-col sm:flex-row gap-4'>
        <div className='relative flex-1'>
          <Search className='absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground' />
          <Input
            placeholder='Search teams...'
            value={teamSearchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            className='pl-10'
          />
        </div>
        <Button
          onClick={onCreateClick}
          className='bg-brand-blue hover:bg-brand-blue/90 text-white'
        >
          <Plus className='w-4 h-4 mr-2' />
          New Team
        </Button>
      </div>
      <div className='text-sm text-muted-foreground'>
        Teams table implementation - to be completed with TeamTable component
      </div>
    </div>
  );
}

