'use client';

import React, { useState, useEffect, useCallback } from 'react';
import {
    Task, TaskComment, TaskActivity,
    updateTask, deleteTask,
    getTaskComments, addTaskComment,
    getTaskActivity,
} from '@/lib/data/task';
import { formatDistanceToNow, format } from 'date-fns';
import toast from 'react-hot-toast';

const STATUS_OPTIONS: { value: Task['status']; label: string }[] = [
    { value: 'todo',        label: 'Todo'        },
    { value: 'in_progress', label: 'In Progress' },
    { value: 'in_review',   label: 'In Review'   },
    { value: 'done',        label: 'Done'        },
];

const PRIORITY_OPTIONS: { value: Task['priority']; label: string }[] = [
    { value: 'low',    label: 'Low'    },
    { value: 'medium', label: 'Medium' },
    { value: 'high',   label: 'High'   },
    { value: 'urgent', label: 'Urgent' },
];

const PRIORITY_BADGE: Record<Task['priority'], string> = {
    low:    'badge-info',
    medium: 'badge-warning',
    high:   'badge-error',
    urgent: 'badge-error animate-pulse',
};

interface Props {
    task: Task | null;
    collaborators: any[];
    onClose: () => void;
    onUpdated: (task: Task) => void;
    onDeleted: (taskId: string) => void;
}

const TaskDrawer: React.FC<Props> = ({ task, collaborators, onClose, onUpdated, onDeleted }) => {
    const [activeTab, setActiveTab] = useState<'details' | 'comments' | 'activity'>('details');
    const [form, setForm] = useState<Partial<Task>>({});
    const [saving, setSaving] = useState(false);

    const [comments, setComments] = useState<TaskComment[]>([]);
    const [activity, setActivity] = useState<TaskActivity[]>([]);
    const [commentText, setCommentText] = useState('');
    const [sendingComment, setSendingComment] = useState(false);
    const [loadingComments, setLoadingComments] = useState(false);
    const [loadingActivity, setLoadingActivity] = useState(false);

    const [confirmDelete, setConfirmDelete] = useState(false);

    useEffect(() => {
        if (!task) return;
        setForm({
            task_name: task.task_name,
            task_desc: task.task_desc,
            status: task.status,
            priority: task.priority,
            assignee: task.assignee,
            deadline: task.deadline,
        });
        setActiveTab('details');
        setConfirmDelete(false);
    }, [task]);

    const loadComments = useCallback(async () => {
        if (!task) return;
        setLoadingComments(true);
        try { setComments(await getTaskComments(task.id)); } catch {}
        finally { setLoadingComments(false); }
    }, [task]);

    const loadActivity = useCallback(async () => {
        if (!task) return;
        setLoadingActivity(true);
        try { setActivity(await getTaskActivity(task.id)); } catch {}
        finally { setLoadingActivity(false); }
    }, [task]);

    useEffect(() => {
        if (activeTab === 'comments') loadComments();
        if (activeTab === 'activity') loadActivity();
    }, [activeTab, loadComments, loadActivity]);

    const handleSave = async () => {
        if (!task) return;
        setSaving(true);
        try {
            const payload: any = { ...form };
            if (payload.assignee && typeof payload.assignee === 'object') {
                payload.assignee = payload.assignee.id;
            }
            const updated = await updateTask(task.id, payload);
            onUpdated(updated);
            toast.success('Task updated');
        } catch {
            toast.error('Failed to update task');
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async () => {
        if (!task) return;
        try {
            await deleteTask(task.id);
            onDeleted(task.id);
            toast.success('Task deleted');
            onClose();
        } catch {
            toast.error('Failed to delete task');
        }
    };

    const handleSendComment = async () => {
        if (!task || !commentText.trim()) return;
        setSendingComment(true);
        try {
            const c = await addTaskComment(task.id, commentText.trim());
            setComments(prev => [...prev, c]);
            setCommentText('');
        } catch {
            toast.error('Failed to post comment');
        } finally {
            setSendingComment(false);
        }
    };

    const isOpen = !!task;

    return (
        <>
            {/* Backdrop */}
            {isOpen && (
                <div
                    className="fixed inset-0 bg-black/30 z-40 transition-opacity"
                    onClick={onClose}
                />
            )}

            {/* Drawer */}
            <div className={`fixed top-0 right-0 h-full w-full max-w-lg bg-base-100 shadow-2xl z-50 flex flex-col transition-transform duration-300 ${isOpen ? 'translate-x-0' : 'translate-x-full'}`}>
                {task && (
                    <>
                        {/* Header */}
                        <div className="flex items-start justify-between p-4 border-b border-base-200">
                            <div className="flex-1 min-w-0 pr-2">
                                <span className={`badge badge-sm ${PRIORITY_BADGE[task.priority]} mb-1`}>{task.priority}</span>
                                <h2 className="font-bold text-lg leading-snug line-clamp-2">{task.task_name}</h2>
                            </div>
                            <button className="btn btn-sm btn-ghost btn-circle shrink-0" onClick={onClose}>✕</button>
                        </div>

                        {/* Tabs */}
                        <div className="tabs tabs-bordered px-4 pt-2">
                            {(['details', 'comments', 'activity'] as const).map(tab => (
                                <button
                                    key={tab}
                                    className={`tab tab-sm capitalize ${activeTab === tab ? 'tab-active' : ''}`}
                                    onClick={() => setActiveTab(tab)}
                                >
                                    {tab}
                                </button>
                            ))}
                        </div>

                        {/* Body */}
                        <div className="flex-1 overflow-y-auto p-4">

                            {/* ── Details Tab ── */}
                            {activeTab === 'details' && (
                                <div className="space-y-4">
                                    <div className="form-control">
                                        <label className="label-text font-medium mb-1 block">Task Name</label>
                                        <input
                                            className="input input-bordered w-full"
                                            value={form.task_name ?? ''}
                                            onChange={e => setForm(f => ({ ...f, task_name: e.target.value }))}
                                        />
                                    </div>

                                    <div className="form-control">
                                        <label className="label-text font-medium mb-1 block">Description</label>
                                        <textarea
                                            className="textarea textarea-bordered w-full h-24"
                                            value={form.task_desc ?? ''}
                                            onChange={e => setForm(f => ({ ...f, task_desc: e.target.value }))}
                                            placeholder="Add a description..."
                                        />
                                    </div>

                                    <div className="grid grid-cols-2 gap-3">
                                        <div className="form-control">
                                            <label className="label-text font-medium mb-1 block">Status</label>
                                            <select
                                                className="select select-bordered w-full"
                                                value={form.status ?? 'todo'}
                                                onChange={e => setForm(f => ({ ...f, status: e.target.value as Task['status'] }))}
                                            >
                                                {STATUS_OPTIONS.map(o => (
                                                    <option key={o.value} value={o.value}>{o.label}</option>
                                                ))}
                                            </select>
                                        </div>

                                        <div className="form-control">
                                            <label className="label-text font-medium mb-1 block">Priority</label>
                                            <select
                                                className="select select-bordered w-full"
                                                value={form.priority ?? 'medium'}
                                                onChange={e => setForm(f => ({ ...f, priority: e.target.value as Task['priority'] }))}
                                            >
                                                {PRIORITY_OPTIONS.map(o => (
                                                    <option key={o.value} value={o.value}>{o.label}</option>
                                                ))}
                                            </select>
                                        </div>
                                    </div>

                                    <div className="form-control">
                                        <label className="label-text font-medium mb-1 block">Assignee</label>
                                        <select
                                            className="select select-bordered w-full"
                                            value={(form.assignee as any)?.id ?? form.assignee ?? ''}
                                            onChange={e => setForm(f => ({ ...f, assignee: e.target.value || null }))}
                                        >
                                            <option value="">Unassigned</option>
                                            {collaborators.map((c: any) => (
                                                <option key={c.id} value={c.id}>
                                                    {c.fname} {c.lname}
                                                </option>
                                            ))}
                                        </select>
                                    </div>

                                    <div className="form-control">
                                        <label className="label-text font-medium mb-1 block">Deadline</label>
                                        <input
                                            type="date"
                                            className="input input-bordered w-full"
                                            value={form.deadline ? form.deadline.split('T')[0] : ''}
                                            onChange={e => setForm(f => ({ ...f, deadline: e.target.value || null }))}
                                        />
                                    </div>

                                    <div className="flex items-center gap-2 pt-2">
                                        <button className="btn btn-primary btn-sm" disabled={saving} onClick={handleSave}>
                                            {saving && <span className="loading loading-spinner loading-xs" />}
                                            Save Changes
                                        </button>
                                        {!confirmDelete ? (
                                            <button className="btn btn-ghost btn-sm text-error ml-auto" onClick={() => setConfirmDelete(true)}>
                                                Delete Task
                                            </button>
                                        ) : (
                                            <div className="ml-auto flex items-center gap-2">
                                                <span className="text-xs text-error">Sure?</span>
                                                <button className="btn btn-error btn-xs" onClick={handleDelete}>Yes, delete</button>
                                                <button className="btn btn-ghost btn-xs" onClick={() => setConfirmDelete(false)}>Cancel</button>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            )}

                            {/* ── Comments Tab ── */}
                            {activeTab === 'comments' && (
                                <div className="flex flex-col gap-3">
                                    {loadingComments ? (
                                        Array.from({ length: 3 }).map((_, i) => (
                                            <div key={i} className="skeleton h-16 w-full rounded-xl" />
                                        ))
                                    ) : comments.length === 0 ? (
                                        <p className="text-center text-base-content/40 py-8 text-sm">No comments yet. Be the first!</p>
                                    ) : (
                                        comments.map(c => (
                                            <div key={c.id} className="flex gap-3">
                                                <div className="avatar placeholder shrink-0">
                                                    <div className="bg-neutral text-neutral-content rounded-full w-8 h-8">
                                                        <span className="text-xs">{c.user.fname.charAt(0)}{c.user.lname.charAt(0)}</span>
                                                    </div>
                                                </div>
                                                <div className="flex-1">
                                                    <div className="flex items-baseline gap-2">
                                                        <span className="font-medium text-sm">{c.user.fname} {c.user.lname}</span>
                                                        <span className="text-xs text-base-content/40">
                                                            {formatDistanceToNow(new Date(c.created_at), { addSuffix: true })}
                                                        </span>
                                                    </div>
                                                    <p className="text-sm text-base-content/80 mt-0.5 bg-base-200 rounded-lg p-2">{c.content}</p>
                                                </div>
                                            </div>
                                        ))
                                    )}
                                </div>
                            )}

                            {/* ── Activity Tab ── */}
                            {activeTab === 'activity' && (
                                <div className="flex flex-col gap-2">
                                    {loadingActivity ? (
                                        Array.from({ length: 4 }).map((_, i) => (
                                            <div key={i} className="skeleton h-10 w-full rounded-xl" />
                                        ))
                                    ) : activity.length === 0 ? (
                                        <p className="text-center text-base-content/40 py-8 text-sm">No activity yet.</p>
                                    ) : (
                                        <ul className="timeline timeline-vertical timeline-compact">
                                            {activity.map((a, i) => (
                                                <li key={a.id}>
                                                    {i > 0 && <hr />}
                                                    <div className="timeline-start text-xs text-base-content/40 whitespace-nowrap">
                                                        {format(new Date(a.created_at), 'MMM d, h:mm a')}
                                                    </div>
                                                    <div className="timeline-middle">
                                                        <div className="avatar placeholder">
                                                            <div className="bg-base-300 text-base-content rounded-full w-5 h-5">
                                                                <span className="text-xs">{a.user.fname.charAt(0)}</span>
                                                            </div>
                                                        </div>
                                                    </div>
                                                    <div className="timeline-end timeline-box text-xs py-1.5 px-2.5">
                                                        <span className="font-medium">{a.user.fname}</span>{' '}
                                                        {a.action}
                                                    </div>
                                                    {i < activity.length - 1 && <hr />}
                                                </li>
                                            ))}
                                        </ul>
                                    )}
                                </div>
                            )}
                        </div>

                        {/* Comment input — only shown on comments tab */}
                        {activeTab === 'comments' && (
                            <div className="p-4 border-t border-base-200">
                                <div className="flex gap-2">
                                    <textarea
                                        className="textarea textarea-bordered flex-1 text-sm resize-none"
                                        rows={2}
                                        placeholder="Write a comment..."
                                        value={commentText}
                                        onChange={e => setCommentText(e.target.value)}
                                        onKeyDown={e => {
                                            if (e.key === 'Enter' && !e.shiftKey) {
                                                e.preventDefault();
                                                handleSendComment();
                                            }
                                        }}
                                    />
                                    <button
                                        className="btn btn-primary btn-sm self-end"
                                        disabled={sendingComment || !commentText.trim()}
                                        onClick={handleSendComment}
                                    >
                                        {sendingComment ? <span className="loading loading-spinner loading-xs" /> : 'Send'}
                                    </button>
                                </div>
                            </div>
                        )}
                    </>
                )}
            </div>
        </>
    );
};

export default TaskDrawer;
