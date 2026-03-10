import React from 'react';
import { Search, X } from 'lucide-react';
import { Input } from '../ui/input';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Checkbox } from '../ui/checkbox';
import { cn } from '../ui/utils';
import type { FilterState } from './ResultsPage';

interface ResultsFilterPanelProps {
  filters: FilterState;
  onFilterChange: (filters: Partial<FilterState>) => void;
  totalIssues: number;
  filteredCount: number;
}

export function ResultsFilterPanel({
  filters,
  onFilterChange,
  totalIssues,
  filteredCount,
}: ResultsFilterPanelProps) {
  const severityOptions = [
    { value: 'critical', label: 'Critical', color: 'bg-red-500' },
    { value: 'high', label: 'High', color: 'bg-orange-500' },
    { value: 'medium', label: 'Medium', color: 'bg-yellow-500' },
    { value: 'low', label: 'Low', color: 'bg-blue-500' },
  ];

  const statusOptions = [
    { value: 'failed', label: 'Failed', icon: '✗' },
    { value: 'passed', label: 'Passed', icon: '✓' },
    { value: 'manual', label: 'Manual Review', icon: '⚠' },
  ];

  const wcagLevelOptions = [
    { value: 'A', label: 'Level A' },
    { value: 'AA', label: 'Level AA' },
    { value: 'AAA', label: 'Level AAA' },
  ];

  const toggleFilter = (category: keyof Omit<FilterState, 'searchQuery'>, value: string) => {
    const currentFilters = filters[category];
    const newFilters = currentFilters.includes(value)
      ? currentFilters.filter(v => v !== value)
      : [...currentFilters, value];
    
    onFilterChange({ [category]: newFilters });
  };

  const clearAllFilters = () => {
    onFilterChange({
      severity: [],
      status: [],
      wcagLevel: [],
      searchQuery: '',
    });
  };

  const hasActiveFilters = 
    filters.severity.length > 0 ||
    filters.status.length > 0 ||
    filters.wcagLevel.length > 0 ||
    filters.searchQuery.trim() !== '';

  return (
    <div className="space-y-6">
      {/* Filter Header */}
      <div className="bg-white p-4 rounded-lg border border-gray-200 sticky top-4">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-gray-900">Filters</h3>
          {hasActiveFilters && (
            <Button
              variant="ghost"
              size="sm"
              onClick={clearAllFilters}
              className="text-xs text-gray-600 hover:text-red-600"
            >
              <X className="h-3 w-3 mr-1" />
              Clear All
            </Button>
          )}
        </div>

        {/* Results Count */}
        <div className="mb-4 p-3 bg-brand-teal/10 rounded-md">
          <p className="text-sm text-gray-700">
            Showing <span className="text-brand-blue">{filteredCount}</span> of{' '}
            <span className="text-gray-900">{totalIssues}</span> issues
          </p>
        </div>

        {/* Search */}
        <div className="mb-6">
          <label className="text-sm text-gray-700 mb-2 block">Search Issues</label>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <Input
              type="text"
              placeholder="Search by code, title..."
              value={filters.searchQuery}
              onChange={(e) => onFilterChange({ searchQuery: e.target.value })}
              className="pl-10 text-sm"
            />
          </div>
        </div>

        {/* Severity Filter */}
        <div className="mb-6">
          <label className="text-sm text-gray-700 mb-3 block">Severity</label>
          <div className="space-y-2">
            {severityOptions.map(option => (
              <div
                key={option.value}
                className="flex items-center gap-3 p-2 rounded hover:bg-gray-50 cursor-pointer"
                onClick={() => toggleFilter('severity', option.value)}
              >
                <Checkbox
                  checked={filters.severity.includes(option.value)}
                  onCheckedChange={() => toggleFilter('severity', option.value)}
                />
                <div className="flex items-center gap-2 flex-1">
                  <span className={cn("w-2 h-2 rounded-full", option.color)}></span>
                  <span className="text-sm text-gray-700">{option.label}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Status Filter */}
        <div className="mb-6">
          <label className="text-sm text-gray-700 mb-3 block">Status</label>
          <div className="space-y-2">
            {statusOptions.map(option => (
              <div
                key={option.value}
                className="flex items-center gap-3 p-2 rounded hover:bg-gray-50 cursor-pointer"
                onClick={() => toggleFilter('status', option.value)}
              >
                <Checkbox
                  checked={filters.status.includes(option.value)}
                  onCheckedChange={() => toggleFilter('status', option.value)}
                />
                <div className="flex items-center gap-2 flex-1">
                  <span className="text-sm">{option.icon}</span>
                  <span className="text-sm text-gray-700">{option.label}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* WCAG Level Filter */}
        <div>
          <label className="text-sm text-gray-700 mb-3 block">WCAG Level</label>
          <div className="space-y-2">
            {wcagLevelOptions.map(option => (
              <div
                key={option.value}
                className="flex items-center gap-3 p-2 rounded hover:bg-gray-50 cursor-pointer"
                onClick={() => toggleFilter('wcagLevel', option.value)}
              >
                <Checkbox
                  checked={filters.wcagLevel.includes(option.value)}
                  onCheckedChange={() => toggleFilter('wcagLevel', option.value)}
                />
                <Badge
                  variant="outline"
                  className={cn(
                    "text-xs",
                    option.value === 'A' && "bg-green-50 text-green-700 border-green-200",
                    option.value === 'AA' && "bg-blue-50 text-blue-700 border-blue-200",
                    option.value === 'AAA' && "bg-purple-50 text-purple-700 border-purple-200"
                  )}
                >
                  {option.label}
                </Badge>
              </div>
            ))}
          </div>
        </div>

        {/* Active Filters Summary */}
        {hasActiveFilters && (
          <div className="mt-6 pt-6 border-t border-gray-200">
            <p className="text-xs text-gray-600 mb-2">Active Filters:</p>
            <div className="flex flex-wrap gap-1.5">
              {filters.severity.map(s => (
                <Badge
                  key={s}
                  variant="secondary"
                  className="text-xs cursor-pointer hover:bg-red-100"
                  onClick={() => toggleFilter('severity', s)}
                >
                  {s} <X className="h-3 w-3 ml-1" />
                </Badge>
              ))}
              {filters.status.map(s => (
                <Badge
                  key={s}
                  variant="secondary"
                  className="text-xs cursor-pointer hover:bg-red-100"
                  onClick={() => toggleFilter('status', s)}
                >
                  {s} <X className="h-3 w-3 ml-1" />
                </Badge>
              ))}
              {filters.wcagLevel.map(l => (
                <Badge
                  key={l}
                  variant="secondary"
                  className="text-xs cursor-pointer hover:bg-red-100"
                  onClick={() => toggleFilter('wcagLevel', l)}
                >
                  Level {l} <X className="h-3 w-3 ml-1" />
                </Badge>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
