'use client';

import { Task, Project } from '@/components/workspace/types';
import { format, parseISO } from 'date-fns';

interface TaskKanbanProps {
  tasks: Task[];
  projects: Project[];
  onUpdateTask: (id: string, updates: Partial<Task>) => void;
  onDeleteTask: (id: string) => void;
  onTaskClick?: (task: Task) => void;
}

const PRIORITY_BADGE: Record<Task['priority'], string> = {
  low: 'badge-info',
  medium: 'badge-warning',
  high: 'badge-error',
};

const COLUMNS: Array<{ status: Task['status']; label: string; badgeClass: string }> = [
  { status: 'todo', label: 'Todo', badgeClass: 'badge-ghost' },
  { status: 'in_progress', label: 'In Progress', badgeClass: 'badge-primary' },
  { status: 'done', label: 'Done', badgeClass: 'badge-success' },
];

const MOVE_TARGETS: Record<Task['status'], Array<{ status: Task['status']; label: string }>> = {
  todo: [
    { status: 'in_progress', label: '→ In Progress' },
    { status: 'done', label: '→ Done' },
  ],
  in_progress: [
    { status: 'todo', label: '← Todo' },
    { status: 'done', label: '→ Done' },
  ],
  done: [
    { status: 'todo', label: '← Todo' },
    { status: 'in_progress', label: '← In Progress' },
  ],
};

function formatDate(dateStr: string): string {
  try {
    return format(parseISO(dateStr), 'MMM d');
  } catch {
    try {
      return format(new Date(dateStr), 'MMM d');
    } catch {
      return dateStr;
    }
  }
}

export default function TaskKanban({ tasks, projects, onUpdateTask, onDeleteTask, onTaskClick }: TaskKanbanProps) {
  function getProjectName(projectId: string) {
    return projects.find((p) => p.id === projectId)?.name ?? 'Unknown';
  }

  function getProjectColor(projectId: string) {
    return projects.find((p) => p.id === projectId)?.color ?? 'primary';
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      {COLUMNS.map((col) => {
        const colTasks = tasks.filter((t) => t.status === col.status);
        return (
          <div key={col.status}>
            <div className="flex items-center gap-2 mb-3">
              <span className={`badge ${col.badgeClass} font-semibold`}>{col.label}</span>
              <span className="text-xs text-base-content/40">{colTasks.length}</span>
            </div>
            <div className="min-h-32 bg-base-200/50 rounded-xl p-2 space-y-2">
              {colTasks.length === 0 && (
                <div className="text-center text-base-content/30 text-xs py-6">No tasks</div>
              )}
              {colTasks.map((task) => {
                const projectColor = getProjectColor(task.projectId);
                return (
                  <div
                    key={task.id}
                    className="card bg-base-100 shadow-sm cursor-pointer hover:shadow-md transition-shadow"
                    onClick={() => onTaskClick?.(task)}
                  >
                    <div className="card-body p-3">
                      <div className="flex items-start justify-between gap-1">
                        <p
                          className={`text-sm font-medium leading-snug flex-1 ${
                            task.status === 'done' ? 'line-through text-base-content/40' : ''
                          }`}
                        >
                          {task.title}
                        </p>
                        <button
                          className="btn btn-ghost btn-xs text-error shrink-0 -mt-0.5 -mr-0.5"
                          onClick={(e) => { e.stopPropagation(); onDeleteTask(task.id); }}
                          title="Delete"
                        >
                          ✕
                        </button>
                      </div>

                      <div className="flex items-center gap-1.5 flex-wrap mt-0.5">
                        <span
                          className="text-xs font-medium"
                          style={{ color: `var(--color-${projectColor})` }}
                        >
                          {getProjectName(task.projectId)}
                        </span>
                        <span className={`badge badge-xs ${PRIORITY_BADGE[task.priority]}`}>
                          {task.priority}
                        </span>
                        {task.dueDate && (
                          <span className="text-xs text-base-content/40">
                            {formatDate(task.dueDate)}
                          </span>
                        )}
                      </div>

                      <div className="flex gap-1 mt-1.5 flex-wrap">
                        {MOVE_TARGETS[task.status].map((target) => (
                          <button
                            key={target.status}
                            className="btn btn-xs btn-ghost text-xs"
                            onClick={(e) => { e.stopPropagation(); onUpdateTask(task.id, { status: target.status }); }}
                          >
                            {target.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}
