'use client';

import FilterDropdown from '@/components/workspace/FilterDropdown';
import { FilterState } from '@/components/workspace/types';

interface QuickActionsProps {
  onNewTask: () => void;
  onNewProject: () => void;
  onMarkDone: () => void;
  filter: FilterState;
  onFilterChange: (f: FilterState) => void;
}

export default function QuickActions({
  onNewTask,
  onNewProject,
  onMarkDone,
  filter,
  onFilterChange,
}: QuickActionsProps) {
  return (
    <div className="flex gap-2 flex-wrap items-center">
      <button className="btn btn-primary btn-sm" onClick={onNewTask}>
        + New Task
      </button>
      <button className="btn btn-secondary btn-sm" onClick={onNewProject}>
        + New Project
      </button>
      <button className="btn btn-success btn-sm" onClick={onMarkDone}>
        ✓ Mark Done
      </button>
      <FilterDropdown filter={filter} onChange={onFilterChange} />
    </div>
  );
}
