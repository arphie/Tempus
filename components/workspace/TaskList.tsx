'use client';

import { Task, Project } from '@/components/workspace/types';
import { format, parseISO } from 'date-fns';

interface TaskListProps {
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

const STATUS_BADGE: Record<Task['status'], string> = {
  todo: 'badge-ghost',
  in_progress: 'badge-primary',
  done: 'badge-success',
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

function formatTime(minutes: number): string {
  if (minutes === 0) return '';
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h === 0) return `${m}m`;
  if (m === 0) return `${h}h`;
  return `${h}h ${m}m`;
}

export default function TaskList({ tasks, projects, onUpdateTask, onDeleteTask, onTaskClick }: TaskListProps) {
  function getProjectName(projectId: string) {
    return projects.find((p) => p.id === projectId)?.name ?? 'Unknown';
  }

  function getProjectColor(projectId: string) {
    return projects.find((p) => p.id === projectId)?.color ?? 'primary';
  }

  if (tasks.length === 0) {
    return (
      <div className="card bg-base-100 shadow-sm">
        <div className="card-body text-center py-12 text-base-content/40">
          <p className="text-3xl mb-2">📭</p>
          <p className="text-sm">No tasks found. Try adjusting your filters or add a new task.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="card bg-base-100 shadow-sm">
      <div className="divide-y divide-base-200">
        {tasks.map((task) => {
          const projectColor = getProjectColor(task.projectId);
          const timeFormatted = formatTime(task.timeTracked);

          return (
            <div
              key={task.id}
              className="flex items-center gap-3 p-3 hover:bg-base-200/30 transition-colors cursor-pointer"
              onClick={() => onTaskClick?.(task)}
            >
              <input
                type="checkbox"
                className="checkbox checkbox-sm shrink-0"
                checked={task.status === 'done'}
                onChange={() =>
                  onUpdateTask(task.id, {
                    status: task.status === 'done' ? 'todo' : 'done',
                  })
                }
                onClick={(e) => e.stopPropagation()}
              />

              <div className="flex-1 min-w-0">
                <p
                  className={`text-sm font-medium leading-snug truncate ${
                    task.status === 'done' ? 'line-through text-base-content/40' : ''
                  }`}
                >
                  {task.title}
                </p>
                <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                  <span
                    className="text-xs font-medium"
                    style={{ color: `var(--color-${projectColor})` }}
                  >
                    {getProjectName(task.projectId)}
                  </span>
                  {task.dueDate && (
                    <span className="text-xs text-base-content/40">
                      Due {formatDate(task.dueDate)}
                    </span>
                  )}
                  {timeFormatted && (
                    <span className="text-xs text-base-content/40">⏱ {timeFormatted}</span>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <span className={`badge badge-sm ${PRIORITY_BADGE[task.priority]}`}>
                  {task.priority}
                </span>
                <select
                  className="select select-xs select-bordered"
                  value={task.status}
                  onChange={(e) =>
                    onUpdateTask(task.id, { status: e.target.value as Task['status'] })
                  }
                  onClick={(e) => e.stopPropagation()}
                >
                  <option value="todo">Todo</option>
                  <option value="in_progress">In Progress</option>
                  <option value="done">Done</option>
                </select>
                <button
                  className="btn btn-ghost btn-xs text-error"
                  onClick={(e) => { e.stopPropagation(); onDeleteTask(task.id); }}
                  title="Delete task"
                >
                  ✕
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
