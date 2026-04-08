'use client';

import { FilterState } from '@/components/workspace/types';

interface FilterDropdownProps {
  filter: FilterState;
  onChange: (f: FilterState) => void;
}

const PRIORITY_OPTIONS: Array<FilterState['priority']> = ['all', 'low', 'medium', 'high'];
const STATUS_OPTIONS: Array<FilterState['status']> = ['all', 'todo', 'in_progress', 'done'];

const STATUS_LABELS: Record<FilterState['status'], string> = {
  all: 'All',
  todo: 'Todo',
  in_progress: 'In Progress',
  done: 'Done',
};

const PRIORITY_LABELS: Record<FilterState['priority'], string> = {
  all: 'All',
  low: 'Low',
  medium: 'Medium',
  high: 'High',
};

export default function FilterDropdown({ filter, onChange }: FilterDropdownProps) {
  const isActive = filter.priority !== 'all' || filter.status !== 'all';

  return (
    <div className="dropdown dropdown-end">
      <button tabIndex={0} className="btn btn-sm gap-1.5">
        {isActive && (
          <span
            className="inline-block w-2 h-2 rounded-full"
            style={{ background: 'var(--color-primary)' }}
          />
        )}
        Filter
        <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>
      <div
        tabIndex={0}
        className="dropdown-content card bg-base-100 shadow-lg z-[100] w-56 p-3 mt-1"
      >
        <div className="space-y-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-base-content/50 mb-1.5">
              Priority
            </p>
            <div className="flex flex-wrap gap-1">
              {PRIORITY_OPTIONS.map((p) => (
                <button
                  key={p}
                  className={`btn btn-xs ${filter.priority === p ? 'btn-neutral' : 'btn-ghost'}`}
                  onClick={() => onChange({ ...filter, priority: p })}
                >
                  {PRIORITY_LABELS[p]}
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-base-content/50 mb-1.5">
              Status
            </p>
            <div className="flex flex-wrap gap-1">
              {STATUS_OPTIONS.map((s) => (
                <button
                  key={s}
                  className={`btn btn-xs ${filter.status === s ? 'btn-neutral' : 'btn-ghost'}`}
                  onClick={() => onChange({ ...filter, status: s })}
                >
                  {STATUS_LABELS[s]}
                </button>
              ))}
            </div>
          </div>

          {isActive && (
            <button
              className="btn btn-xs btn-ghost w-full text-error"
              onClick={() => onChange({ priority: 'all', status: 'all' })}
            >
              Clear filters
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
