'use client';

import React, { useState, useEffect } from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Task } from '@/lib/data/task';
import { formatDistanceToNow } from 'date-fns';

const PRIORITY_CONFIG = {
    low:    { label: 'Low',    cls: 'badge-info',    border: 'border-l-info' },
    medium: { label: 'Medium', cls: 'badge-warning',  border: 'border-l-warning' },
    high:   { label: 'High',   cls: 'badge-error',    border: 'border-l-error' },
    urgent: { label: 'Urgent', cls: 'badge-error animate-pulse', border: 'border-l-error' },
};

interface Props {
    task: Task;
    onClick: (task: Task) => void;
}

const TaskCard: React.FC<Props> = ({ task, onClick }) => {
    const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: task.id });
    const [now, setNow] = useState<Date | null>(null);

    useEffect(() => {
        setNow(new Date());
    }, []);

    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
        opacity: isDragging ? 0.4 : 1,
    };

    const priority = PRIORITY_CONFIG[task.priority] ?? PRIORITY_CONFIG.medium;
    const isOverdue = task.deadline && now && new Date(task.deadline) < now && task.status !== 'done';

    return (
        <div
            ref={setNodeRef}
            style={style}
            {...attributes}
            {...listeners}
            className={`card bg-base-100 shadow-sm border-l-4 ${priority.border} cursor-grab active:cursor-grabbing hover:shadow-md transition-shadow`}
            onClick={() => onClick(task)}
        >
            <div className="card-body p-3 gap-2">
                <p className="font-medium text-sm leading-snug line-clamp-2">{task.task_name}</p>

                <div className="flex items-center justify-between gap-2 mt-1">
                    <div className="flex items-center gap-1.5 flex-wrap">
                        <span className={`badge badge-xs ${priority.cls}`}>{priority.label}</span>
                        {isOverdue && (
                            <span className="badge badge-xs badge-error">Overdue</span>
                        )}
                    </div>

                    {task.assignee && (
                        <div className="avatar placeholder shrink-0" title={`${task.assignee.fname} ${task.assignee.lname}`}>
                            <div className="bg-neutral text-neutral-content rounded-full w-6 h-6">
                                <span className="text-xs">
                                    {task.assignee.fname.charAt(0)}{task.assignee.lname.charAt(0)}
                                </span>
                            </div>
                        </div>
                    )}
                </div>

                {task.deadline && (
                    <p className={`text-xs ${isOverdue ? 'text-error' : 'text-base-content/50'}`}>
                        Due {formatDistanceToNow(new Date(task.deadline), { addSuffix: true })}
                    </p>
                )}
            </div>
        </div>
    );
};

export default TaskCard;
