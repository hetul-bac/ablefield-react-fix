import { Card } from "../../ui/card";
import { Input } from "../../ui/input";
import { Button } from "../../ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../ui/select";
import { Search, X } from "lucide-react";

interface ConnectorFiltersProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  statusFilter: string;
  onStatusFilterChange: (value: string) => void;
  categoryFilter: string;
  onCategoryFilterChange: (value: string) => void;
  regulationFilter: string;
  onRegulationFilterChange: (value: string) => void;
  sortBy: string;
  onSortByChange: (value: string) => void;
  onClearFilters: () => void;
  hasActiveFilters: boolean;
}

export function ConnectorFilters({
  searchQuery,
  onSearchChange,
  statusFilter,
  onStatusFilterChange,
  categoryFilter,
  onCategoryFilterChange,
  regulationFilter,
  onRegulationFilterChange,
  sortBy,
  onSortByChange,
  onClearFilters,
  hasActiveFilters,
}: ConnectorFiltersProps) {
  return (
    <Card className='p-4 border-gray-200 dark:border-[oklch(0.269_0_0)] bg-white dark:bg-[oklch(0.205_0_0)] mb-8'>
      <div className='flex flex-col lg:flex-row gap-4'>
        {/* Search */}
        <div className='flex-1'>
          <div className='relative flex items-center'>
            <Search className='absolute left-3 h-4 w-4 text-gray-400 pointer-events-none' />
            <Input
              type='text'
              placeholder='Search connectors by name or description...'
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              className='pl-10 w-full'
            />
          </div>
        </div>

        {/* Status Filter */}
        <Select value={statusFilter} onValueChange={onStatusFilterChange}>
          <SelectTrigger className='w-full lg:w-[180px]'>
            <SelectValue placeholder='Status' />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value='all'>All Status</SelectItem>
            <SelectItem value='connected'>Connected</SelectItem>
            <SelectItem value='not-connected'>Not Connected</SelectItem>
          </SelectContent>
        </Select>

        {/* Category Filter */}
        <Select value={categoryFilter} onValueChange={onCategoryFilterChange}>
          <SelectTrigger className='w-full lg:w-[200px]'>
            <SelectValue placeholder='Category' />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value='all'>All Categories</SelectItem>
            <SelectItem value='cloud'>Cloud</SelectItem>
            <SelectItem value='identity'>Identity & Access</SelectItem>
            <SelectItem value='erp'>ERP</SelectItem>
            <SelectItem value='healthcare'>Healthcare</SelectItem>
            <SelectItem value='financial'>Financial</SelectItem>
            <SelectItem value='automation'>Automation</SelectItem>
            <SelectItem value='accessibility'>Accessibility</SelectItem>
            <SelectItem value='analytics'>Analytics</SelectItem>
            <SelectItem value='ai'>AI</SelectItem>
            <SelectItem value='project-management'>
              Project Management
            </SelectItem>
            <SelectItem value='documents'>Documents</SelectItem>
            <SelectItem value='communication'>Communication</SelectItem>
          </SelectContent>
        </Select>

        {/* Regulation Filter */}
        <Select
          value={regulationFilter}
          onValueChange={onRegulationFilterChange}
        >
          <SelectTrigger className='w-full lg:w-[180px]'>
            <SelectValue placeholder='Regulation' />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value='all'>All Regulations</SelectItem>
            <SelectItem value='HIPAA'>HIPAA</SelectItem>
            <SelectItem value='SOX'>SOX</SelectItem>
            <SelectItem value='DCAA'>DCAA</SelectItem>
            <SelectItem value='WCAG'>WCAG</SelectItem>
            <SelectItem value='General'>General</SelectItem>
          </SelectContent>
        </Select>

        {/* Sort */}
        <Select value={sortBy} onValueChange={onSortByChange}>
          <SelectTrigger className='w-full lg:w-[180px]'>
            <SelectValue placeholder='Sort by' />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value='name'>Name (A-Z)</SelectItem>
            <SelectItem value='popular'>Most Popular</SelectItem>
            <SelectItem value='recent'>Recently Added</SelectItem>
          </SelectContent>
        </Select>

        {/* Clear Filters */}
        {hasActiveFilters && (
          <Button
            variant='outline'
            onClick={onClearFilters}
            className='border-gray-300 dark:border-border'
          >
            <X className='h-4 w-4 mr-2' />
            Clear Filters
          </Button>
        )}
      </div>
    </Card>
  );
}
