'use client';

import { Project, Task } from '@/components/workspace/types';
import { format, parseISO } from 'date-fns';

interface ProjectCardProps {
  project: Project;
  tasks: Task[];
  onClick: () => void;
  onDelete: (id: string) => void;
}

const STATUS_BADGE: Record<Project['status'], string> = {
  active: 'badge-success',
  paused: 'badge-warning',
  completed: 'badge-neutral',
};

const STATUS_LABELS: Record<Project['status'], string> = {
  active: 'Active',
  paused: 'Paused',
  completed: 'Completed',
};

function formatDate(dateStr: string): string {
  try {
    return format(parseISO(dateStr), 'MMM d, yyyy');
  } catch {
    try {
      return format(new Date(dateStr), 'MMM d, yyyy');
    } catch {
      return dateStr;
    }
  }
}

export default function ProjectCard({ project, tasks, onClick, onDelete }: ProjectCardProps) {
  const total = tasks.length;
  const done = tasks.filter((t) => t.status === 'done').length;
  const progress = total === 0 ? 0 : Math.round((done / total) * 100);

  return (
    <div
      className="card bg-base-100 shadow-sm cursor-pointer hover:shadow-md transition-shadow"
      style={{ borderTop: `4px solid var(--color-${project.color})` }}
      onClick={onClick}
    >
      <div className="card-body p-4">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-semibold text-base leading-tight">{project.name}</h3>
          <button
            className="btn btn-ghost btn-xs text-error shrink-0"
            onClick={(e) => {
              e.stopPropagation();
              onDelete(project.id);
            }}
            title="Delete project"
          >
            ✕
          </button>
        </div>

        <p className="text-sm text-base-content/60 line-clamp-2">{project.description}</p>

        <div className="space-y-1 mt-1">
          <div className="flex items-center justify-between text-xs text-base-content/50">
            <span>{done}/{total} tasks</span>
            <span>{progress}%</span>
          </div>
          <progress
            className="progress w-full h-1.5"
            value={progress}
            max={100}
            style={{ accentColor: `var(--color-${project.color})` }}
          />
        </div>

        <div className="flex items-center justify-between mt-1">
          <div className="flex items-center gap-2">
            <span className={`badge badge-sm ${STATUS_BADGE[project.status]}`}>
              {STATUS_LABELS[project.status]}
            </span>
          </div>
          {project.dueDate && (
            <span className="text-xs text-base-content/40">
              Due {formatDate(project.dueDate)}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
