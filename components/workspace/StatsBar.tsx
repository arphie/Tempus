'use client';

import { Task, Project } from '@/components/workspace/types';
import { isWithinInterval, addDays, parseISO, startOfDay } from 'date-fns';

interface StatsBarProps {
  tasks: Task[];
  projects: Project[];
}

export default function StatsBar({ tasks, projects }: StatsBarProps) {
  const done = tasks.filter((t) => t.status === 'done').length;
  const pending = tasks.filter((t) => t.status !== 'done').length;

  // avg progress across projects
  const avgProgress =
    projects.length === 0
      ? 0
      : Math.round(
          projects.reduce((acc, project) => {
            const projectTasks = tasks.filter((t) => t.projectId === project.id);
            if (projectTasks.length === 0) return acc;
            const projectDone = projectTasks.filter((t) => t.status === 'done').length;
            return acc + (projectDone / projectTasks.length) * 100;
          }, 0) / projects.length
        );

  // tasks due this week
  const now = startOfDay(new Date());
  const weekEnd = addDays(now, 7);
  const dueSoonCount = tasks.filter((t) => {
    if (!t.dueDate || t.status === 'done') return false;
    try {
      const d = parseISO(t.dueDate);
      return isWithinInterval(d, { start: now, end: weekEnd });
    } catch {
      return false;
    }
  }).length;

  // total time tracked
  const totalMinutes = tasks.reduce((acc, t) => acc + (t.timeTracked || 0), 0);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
      {/* Tasks */}
      <div className="card bg-base-100 shadow-sm">
        <div className="card-body p-4">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-base-content/50">Tasks</p>
              <p className="text-2xl font-bold text-success mt-1">{done} done</p>
              <p className="text-xs text-base-content/50 mt-0.5">{pending} pending</p>
            </div>
            <span className="text-2xl">✅</span>
          </div>
        </div>
      </div>

      {/* Progress */}
      <div className="card bg-base-100 shadow-sm">
        <div className="card-body p-4">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-base-content/50">Progress</p>
              <p className="text-2xl font-bold text-primary mt-1">{avgProgress}%</p>
              <p className="text-xs text-base-content/50 mt-0.5">avg. complete</p>
            </div>
            <span className="text-2xl">📊</span>
          </div>
        </div>
      </div>

      {/* Deadlines */}
      <div className="card bg-base-100 shadow-sm">
        <div className="card-body p-4">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-base-content/50">Deadlines</p>
              <p
                className="text-2xl font-bold mt-1"
                style={{ color: dueSoonCount > 0 ? 'var(--color-warning)' : undefined }}
              >
                <span className={dueSoonCount === 0 ? 'text-base-content/40' : ''}>{dueSoonCount}</span>
              </p>
              <p className="text-xs text-base-content/50 mt-0.5">due this week</p>
            </div>
            <span className="text-2xl">⏰</span>
          </div>
        </div>
      </div>

      {/* Time */}
      <div className="card bg-base-100 shadow-sm">
        <div className="card-body p-4">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-base-content/50">Time</p>
              <p className="text-2xl font-bold text-secondary mt-1">
                {hours}h {minutes}m
              </p>
              <p className="text-xs text-base-content/50 mt-0.5">total logged</p>
            </div>
            <span className="text-2xl">⏱️</span>
          </div>
        </div>
      </div>
    </div>
  );
}
