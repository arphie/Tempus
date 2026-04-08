'use client';

import { useState } from 'react';
import { Project, Task } from '@/components/workspace/types';
import { format, parseISO } from 'date-fns';

interface ProjectDrawerProps {
  project: Project;
  tasks: Task[];
  onClose: () => void;
  onUpdateTask: (id: string, updates: Partial<Task>) => void;
  onDeleteTask: (id: string) => void;
  onAddTask: (task: Omit<Task, 'id' | 'createdAt'>) => void;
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

const STATUS_LABELS: Record<Task['status'], string> = {
  todo: 'Todo',
  in_progress: 'In Progress',
  done: 'Done',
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

export default function ProjectDrawer({
  project,
  tasks,
  onClose,
  onUpdateTask,
  onDeleteTask,
  onAddTask,
  onTaskClick,
}: ProjectDrawerProps) {
  const [newTaskTitle, setNewTaskTitle] = useState('');

  const total = tasks.length;
  const done = tasks.filter((t) => t.status === 'done').length;
  const progress = total === 0 ? 0 : Math.round((done / total) * 100);

  function handleAddTask(e: React.FormEvent) {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;
    onAddTask({
      projectId: project.id,
      title: newTaskTitle.trim(),
      status: 'todo',
      priority: 'medium',
      timeTracked: 0,
    });
    setNewTaskTitle('');
  }

  function toggleTask(task: Task) {
    onUpdateTask(task.id, {
      status: task.status === 'done' ? 'todo' : 'done',
    });
  }

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div
        className="p-5 shrink-0"
        style={{
          background: `var(--color-${project.color})`,
          color: `var(--color-${project.color}-content)`,
        }}
      >
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1 min-w-0">
            <h2 className="text-xl font-bold leading-tight">{project.name}</h2>
            {project.description && (
              <p className="text-sm mt-1 opacity-80">{project.description}</p>
            )}
            {project.dueDate && (
              <p className="text-xs mt-1.5 opacity-70">
                Due {formatDate(project.dueDate)}
              </p>
            )}
          </div>
          <button
            className="btn btn-sm btn-ghost opacity-80 hover:opacity-100"
            style={{ color: `var(--color-${project.color}-content)` }}
            onClick={onClose}
          >
            ✕
          </button>
        </div>

        <div className="mt-3 space-y-1">
          <div className="flex justify-between text-xs opacity-70">
            <span>{done}/{total} tasks complete</span>
            <span>{progress}%</span>
          </div>
          <div className="w-full bg-black/20 rounded-full h-1.5">
            <div
              className="h-1.5 rounded-full transition-all"
              style={{
                width: `${progress}%`,
                background: `var(--color-${project.color}-content)`,
                opacity: 0.8,
              }}
            />
          </div>
        </div>
      </div>

      {/* Task List */}
      <div className="flex-1 overflow-y-auto">
        {tasks.length === 0 ? (
          <div className="text-center py-12 text-base-content/40">
            <p className="text-3xl mb-2">📋</p>
            <p className="text-sm">No tasks yet. Add one below!</p>
          </div>
        ) : (
          <div className="divide-y divide-base-200">
            {tasks.map((task) => (
              <div
                key={task.id}
                className={`flex items-start gap-3 p-3 hover:bg-base-200/50 transition-colors cursor-pointer ${
                  task.status === 'done' ? 'opacity-60' : ''
                }`}
                onClick={() => onTaskClick?.(task)}
              >
                <input
                  type="checkbox"
                  className="checkbox checkbox-sm mt-0.5 shrink-0"
                  checked={task.status === 'done'}
                  onChange={() => toggleTask(task)}
                  onClick={(e) => e.stopPropagation()}
                />
                <div className="flex-1 min-w-0">
                  <p
                    className={`text-sm font-medium leading-snug ${
                      task.status === 'done' ? 'line-through text-base-content/50' : ''
                    }`}
                  >
                    {task.title}
                  </p>
                  <div className="flex flex-wrap items-center gap-1.5 mt-1">
                    <span className={`badge badge-xs ${PRIORITY_BADGE[task.priority]}`}>
                      {task.priority}
                    </span>
                    <span className={`badge badge-xs ${STATUS_BADGE[task.status]}`}>
                      {STATUS_LABELS[task.status]}
                    </span>
                    {task.dueDate && (
                      <span className="text-xs text-base-content/40">
                        Due {formatDate(task.dueDate)}
                      </span>
                    )}
                  </div>
                </div>
                <button
                  className="btn btn-ghost btn-xs text-error shrink-0"
                  onClick={(e) => { e.stopPropagation(); onDeleteTask(task.id); }}
                  title="Delete task"
                >
                  ✕
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Footer: Quick Add */}
      <div className="border-t border-base-200 p-3 shrink-0">
        <form onSubmit={handleAddTask} className="flex gap-2">
          <input
            type="text"
            className="input input-bordered input-sm flex-1"
            placeholder="Quick add task..."
            value={newTaskTitle}
            onChange={(e) => setNewTaskTitle(e.target.value)}
          />
          <button
            type="submit"
            className="btn btn-primary btn-sm"
            disabled={!newTaskTitle.trim()}
          >
            Add
          </button>
        </form>
      </div>
    </div>
  );
}
