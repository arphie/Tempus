'use client';

import React from 'react';
import { Task, updateTask as apiUpdateTask, deleteTask as apiDeleteTask } from '@/lib/data/task';
import { format, parseISO } from 'date-fns';
import toast from 'react-hot-toast';

interface Props {
    tasks: Task[];
    onUpdate: (updated: Task) => void;
    onDelete: (id: string) => void;
    onTaskClick: (task: Task) => void;
}

const PRIORITY_BADGE: Record<Task['priority'], string> = {
    low: 'badge-info',
    medium: 'badge-warning',
    high: 'badge-error',
    urgent: 'badge-error',
};

const STATUS_BADGE: Record<Task['status'], string> = {
    todo: 'badge-ghost',
    in_progress: 'badge-primary',
    in_review: 'badge-warning',
    done: 'badge-success',
};

const STATUS_LABELS: Record<Task['status'], string> = {
    todo: 'Todo',
    in_progress: 'In Progress',
    in_review: 'In Review',
    done: 'Done',
};

export default function ProjectTaskList({ tasks, onUpdate, onDelete, onTaskClick }: Props) {
    const handleStatusChange = async (task: Task, newStatus: Task['status']) => {
        try {
            const updated = await apiUpdateTask(task.id, { status: newStatus });
            onUpdate(updated);
        } catch {
            toast.error('Failed to update task.');
        }
    };

    const handleToggleDone = (task: Task) =>
        handleStatusChange(task, task.status === 'done' ? 'todo' : 'done');

    const handleDelete = async (task: Task) => {
        try {
            await apiDeleteTask(task.id);
            onDelete(task.id);
        } catch {
            toast.error('Failed to delete task.');
        }
    };

    if (tasks.length === 0) {
        return (
            <div className="card bg-base-100 shadow-sm">
                <div className="card-body text-center py-12 text-base-content/40">
                    <p className="text-3xl mb-2">📋</p>
                    <p className="text-sm">No tasks match your filters.</p>
                </div>
            </div>
        );
    }

    return (
        <div className="card bg-base-100 shadow-sm overflow-hidden">
            <div className="divide-y divide-base-200">
                {tasks.map(task => {
                    let deadlineStr = '';
                    try { if (task.deadline) deadlineStr = format(parseISO(task.deadline), 'MMM d'); } catch {}

                    return (
                        <div key={task.id} className="flex items-center gap-3 p-3 hover:bg-base-200/40 transition-colors">
                            <input
                                type="checkbox"
                                className="checkbox checkbox-sm shrink-0"
                                checked={task.status === 'done'}
                                onChange={() => handleToggleDone(task)}
                            />
                            <div className="flex-1 min-w-0 cursor-pointer" onClick={() => onTaskClick(task)}>
                                <p className={`text-sm font-medium leading-snug ${task.status === 'done' ? 'line-through text-base-content/40' : ''}`}>
                                    {task.task_name}
                                </p>
                                <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                                    {task.assignee && (
                                        <span className="text-xs text-base-content/50">
                                            {task.assignee.fname} {task.assignee.lname}
                                        </span>
                                    )}
                                    {deadlineStr && (
                                        <span className="text-xs text-base-content/40">· Due {deadlineStr}</span>
                                    )}
                                </div>
                            </div>
                            <div className="flex items-center gap-1.5 shrink-0">
                                <span className={`badge badge-xs ${PRIORITY_BADGE[task.priority]}`}>{task.priority}</span>
                                <span className={`badge badge-xs ${STATUS_BADGE[task.status]} hidden sm:inline-flex`}>
                                    {STATUS_LABELS[task.status]}
                                </span>
                                <select
                                    className="select select-xs select-ghost max-w-[110px]"
                                    value={task.status}
                                    onChange={e => handleStatusChange(task, e.target.value as Task['status'])}
                                    onClick={e => e.stopPropagation()}
                                >
                                    {(Object.keys(STATUS_LABELS) as Task['status'][]).map(v => (
                                        <option key={v} value={v}>{STATUS_LABELS[v]}</option>
                                    ))}
                                </select>
                                <button
                                    className="btn btn-xs btn-ghost text-error"
                                    onClick={() => handleDelete(task)}
                                >✕</button>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
