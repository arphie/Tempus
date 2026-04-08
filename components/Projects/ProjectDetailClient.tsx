'use client';

import React, { useState, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import toast, { Toaster } from 'react-hot-toast';
import { Project, updateProject, deleteProject, addCollaborator } from '@/lib/data/project';
import { Task, createTask } from '@/lib/data/task';
import CompanyMenu from '@/components/Companies/CompanyMenu';
import KanbanBoard from './KanbanBoard';
import TaskDrawer from './TaskDrawer';
import ProjectTaskList from './ProjectTaskList';
import { addDays, isWithinInterval, parseISO, startOfDay } from 'date-fns';

interface FilterState {
    priority: 'all' | Task['priority'];
    status: 'all' | Task['status'];
}

interface Props {
    project: Project;
    initialTasks: Task[];
    companyMembers: any[];
    companyId: string;
}

const ProjectDetailClient: React.FC<Props> = ({ project, initialTasks, companyMembers, companyId }) => {
    const router = useRouter();
    const [activeTab, setActiveTab] = useState<'tasks' | 'collaborators' | 'settings'>('tasks');
    const [tasks, setTasks] = useState<Task[]>(initialTasks);
    const [selectedTask, setSelectedTask] = useState<Task | null>(null);
    const [taskView, setTaskView] = useState<'list' | 'board'>('list');
    const [filter, setFilter] = useState<FilterState>({ priority: 'all', status: 'all' });
    const [addingTask, setAddingTask] = useState(false);
    const [newTaskTitle, setNewTaskTitle] = useState('');
    const [addingSaving, setAddingSaving] = useState(false);

    // Collaborators
    const [collaborators, setCollaborators] = useState<any[]>(
        Array.isArray(project.proj_collaborator) ? project.proj_collaborator : []
    );
    const [collabSearch, setCollabSearch] = useState('');

    // Settings
    const [projName, setProjName] = useState(project.proj_name);
    const [projDesc, setProjDesc] = useState(project.proj_desc);
    const [saving, setSaving] = useState(false);
    const confirmModalRef = useRef<HTMLDialogElement>(null);

    const owner = project.proj_owner as any;

    // ── Stats ──
    const done = tasks.filter(t => t.status === 'done').length;
    const pending = tasks.filter(t => t.status !== 'done').length;
    const progress = tasks.length === 0 ? 0 : Math.round((done / tasks.length) * 100);
    const inReview = tasks.filter(t => t.status === 'in_review').length;
    const todayStart = startOfDay(new Date());
    const upcoming = tasks.filter(t => {
        if (!t.deadline || t.status === 'done') return false;
        try {
            return isWithinInterval(parseISO(t.deadline), { start: todayStart, end: addDays(todayStart, 7) });
        } catch { return false; }
    }).length;

    // ── Filter ──
    const filteredTasks = tasks.filter(t => {
        if (filter.priority !== 'all' && t.priority !== filter.priority) return false;
        if (filter.status !== 'all' && t.status !== filter.status) return false;
        return true;
    });
    const isFilterActive = filter.priority !== 'all' || filter.status !== 'all';

    // ── Available members for collab ──
    const availableMembers = companyMembers.filter(m => {
        const alreadyAdded = collaborators.some(c => c.id === m.id || c.id === m.userid);
        const isOwner = m.id === owner?.id || m.userid === owner?.id;
        const matchesSearch = collabSearch
            ? `${m.fname} ${m.lname} ${m.email}`.toLowerCase().includes(collabSearch.toLowerCase())
            : true;
        return !alreadyAdded && !isOwner && matchesSearch;
    });

    // ── Task handlers ──
    const handleTaskCreated = (task: Task) => setTasks(prev => [...prev, task]);

    const handleTaskUpdated = (updated: Task) => {
        setTasks(prev => prev.map(t => t.id === updated.id ? updated : t));
        setSelectedTask(updated);
    };

    const handleTaskDeleted = (id: string) => {
        setTasks(prev => prev.filter(t => t.id !== id));
        setSelectedTask(null);
    };

    const handleQuickAddTask = async () => {
        if (!newTaskTitle.trim()) return;
        setAddingSaving(true);
        try {
            const created = await createTask({ project_id: project.id, task_name: newTaskTitle.trim(), status: 'todo' });
            handleTaskCreated(created);
            setNewTaskTitle('');
            setAddingTask(false);
        } catch {
            toast.error('Failed to create task.');
        } finally {
            setAddingSaving(false);
        }
    };

    // ── Collab handlers ──
    const handleAddCollaborator = async (member: any) => {
        const userId = member.userid || member.id;
        const currentIds = collaborators.map((c: any) => c.id).filter(Boolean);
        const newIds = [...new Set([...currentIds, userId])];
        try {
            await addCollaborator(project.id, newIds);
            setCollaborators(prev => [...prev, { id: userId, fname: member.fname, lname: member.lname, email: member.email }]);
            setCollabSearch('');
            toast.success(`${member.fname} added as collaborator`);
        } catch {
            toast.error('Failed to add collaborator');
        }
    };

    const handleRemoveCollaborator = async (collabId: string) => {
        const newIds = collaborators.map((c: any) => c.id).filter((id: string) => id !== collabId);
        try {
            await addCollaborator(project.id, newIds);
            setCollaborators(prev => prev.filter((c: any) => c.id !== collabId));
            toast.success('Collaborator removed');
        } catch {
            toast.error('Failed to remove collaborator');
        }
    };

    // ── Settings handlers ──
    const handleSaveSettings = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);
        try {
            await updateProject(project.id, { proj_name: projName, proj_desc: projDesc });
            toast.success('Project updated');
        } catch {
            toast.error('Failed to update project');
        } finally {
            setSaving(false);
        }
    };

    const handleDeleteProject = async () => {
        try {
            await deleteProject(project.id);
            toast.success('Project deleted');
            router.push(`/company/${companyId}/projects`);
        } catch {
            toast.error('Failed to delete project');
        }
    };

    return (
        <div className="min-h-screen bg-base-200">
            <div className="max-w-7xl mx-auto p-4 md:p-6 space-y-5">
                <CompanyMenu />
                <Toaster position="top-right" />

                {/* Breadcrumb */}
                <div className="breadcrumbs text-sm">
                    <ul>
                        <li><Link href={`/company/${companyId}`}>Company</Link></li>
                        <li><Link href={`/company/${companyId}/projects`}>Projects</Link></li>
                        <li className="font-medium">{project.proj_name}</li>
                    </ul>
                </div>

                {/* Project header */}
                <div className="card bg-base-100 shadow-sm">
                    <div className="card-body p-5">
                        <div className="flex flex-col sm:flex-row sm:items-start gap-4">
                            <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2 flex-wrap mb-1">
                                    <h1 className="text-2xl font-bold">{project.proj_name}</h1>
                                    <span className="badge badge-outline badge-sm">Company Project</span>
                                </div>
                                {project.proj_desc && (
                                    <p className="text-sm text-base-content/70">{project.proj_desc}</p>
                                )}
                                <p className="text-xs text-base-content/50 mt-2">
                                    Created by{' '}
                                    <span className="font-medium text-base-content/70">{owner?.fname} {owner?.lname}</span>
                                </p>
                            </div>
                            {collaborators.length > 0 && (
                                <div className="avatar-group -space-x-3 shrink-0">
                                    {collaborators.slice(0, 5).map((c: any) => (
                                        <div key={c.id} className="avatar placeholder" title={`${c.fname} ${c.lname}`}>
                                            <div className="bg-neutral text-neutral-content rounded-full w-8 h-8">
                                                <span className="text-xs">{c.fname?.charAt(0)}{c.lname?.charAt(0)}</span>
                                            </div>
                                        </div>
                                    ))}
                                    {collaborators.length > 5 && (
                                        <div className="avatar placeholder">
                                            <div className="bg-base-300 text-base-content rounded-full w-8 h-8">
                                                <span className="text-xs">+{collaborators.length - 5}</span>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Tabs */}
                <div>
                    <div role="tablist" className="tabs tabs-lifted">
                        {(['tasks', 'collaborators', 'settings'] as const).map(tab => (
                            <button
                                key={tab}
                                role="tab"
                                className={`tab capitalize ${activeTab === tab ? 'tab-active' : ''}`}
                                onClick={() => setActiveTab(tab)}
                            >
                                {tab}
                                {tab === 'tasks' && (
                                    <span className="ml-1.5 badge badge-xs">{tasks.length}</span>
                                )}
                            </button>
                        ))}
                    </div>

                    <div className="bg-base-100 rounded-b-box rounded-tr-box shadow-sm p-5 space-y-5">

                        {/* ── Tasks Tab ── */}
                        {activeTab === 'tasks' && (
                            <>
                                {/* Stats bar */}
                                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                                    <div className="card bg-base-200 shadow-none">
                                        <div className="card-body p-3">
                                            <p className="text-xs font-semibold uppercase tracking-wide text-base-content/50">Tasks</p>
                                            <p className="text-xl font-bold text-success mt-0.5">{done} done</p>
                                            <p className="text-xs text-base-content/40">{pending} pending</p>
                                        </div>
                                    </div>
                                    <div className="card bg-base-200 shadow-none">
                                        <div className="card-body p-3">
                                            <p className="text-xs font-semibold uppercase tracking-wide text-base-content/50">Progress</p>
                                            <p className="text-xl font-bold text-primary mt-0.5">{progress}%</p>
                                            <progress className="progress progress-primary w-full h-1 mt-1" value={progress} max={100} />
                                        </div>
                                    </div>
                                    <div className="card bg-base-200 shadow-none">
                                        <div className="card-body p-3">
                                            <p className="text-xs font-semibold uppercase tracking-wide text-base-content/50">Deadlines</p>
                                            <p className={`text-xl font-bold mt-0.5 ${upcoming > 0 ? 'text-warning' : 'text-base-content/30'}`}>
                                                {upcoming}
                                            </p>
                                            <p className="text-xs text-base-content/40">due this week</p>
                                        </div>
                                    </div>
                                    <div className="card bg-base-200 shadow-none">
                                        <div className="card-body p-3">
                                            <p className="text-xs font-semibold uppercase tracking-wide text-base-content/50">In Review</p>
                                            <p className={`text-xl font-bold mt-0.5 ${inReview > 0 ? 'text-info' : 'text-base-content/30'}`}>
                                                {inReview}
                                            </p>
                                            <p className="text-xs text-base-content/40">awaiting review</p>
                                        </div>
                                    </div>
                                </div>

                                {/* Quick actions */}
                                <div className="flex items-center gap-2 flex-wrap">
                                    {!addingTask ? (
                                        <button className="btn btn-primary btn-sm" onClick={() => setAddingTask(true)}>
                                            + New Task
                                        </button>
                                    ) : (
                                        <div className="flex items-center gap-2 flex-1 max-w-sm">
                                            <input
                                                autoFocus
                                                className="input input-bordered input-sm flex-1"
                                                placeholder="Task title..."
                                                value={newTaskTitle}
                                                onChange={e => setNewTaskTitle(e.target.value)}
                                                onKeyDown={e => {
                                                    if (e.key === 'Enter') handleQuickAddTask();
                                                    if (e.key === 'Escape') { setAddingTask(false); setNewTaskTitle(''); }
                                                }}
                                            />
                                            <button
                                                className="btn btn-primary btn-sm"
                                                disabled={addingSaving || !newTaskTitle.trim()}
                                                onClick={handleQuickAddTask}
                                            >
                                                {addingSaving ? <span className="loading loading-spinner loading-xs" /> : 'Add'}
                                            </button>
                                            <button
                                                className="btn btn-ghost btn-sm"
                                                onClick={() => { setAddingTask(false); setNewTaskTitle(''); }}
                                            >✕</button>
                                        </div>
                                    )}

                                    {/* Filter dropdown */}
                                    <div className="dropdown dropdown-end">
                                        <div
                                            tabIndex={0}
                                            role="button"
                                            className={`btn btn-sm gap-1 ${isFilterActive ? 'btn-primary' : 'btn-ghost'}`}
                                        >
                                            🔽 Filter {isFilterActive && <span className="badge badge-xs">ON</span>}
                                        </div>
                                        <div tabIndex={0} className="dropdown-content card card-compact bg-base-100 shadow-lg z-[100] w-56 mt-2 p-3 space-y-3">
                                            <div>
                                                <p className="text-xs font-semibold text-base-content/60 mb-1.5">Priority</p>
                                                <div className="flex flex-wrap gap-1">
                                                    {(['all', 'low', 'medium', 'high', 'urgent'] as const).map(v => (
                                                        <button
                                                            key={v}
                                                            className={`btn btn-xs capitalize ${filter.priority === v ? 'btn-primary' : 'btn-ghost'}`}
                                                            onClick={() => setFilter(f => ({ ...f, priority: v }))}
                                                        >{v}</button>
                                                    ))}
                                                </div>
                                            </div>
                                            <div>
                                                <p className="text-xs font-semibold text-base-content/60 mb-1.5">Status</p>
                                                <div className="flex flex-wrap gap-1">
                                                    {(['all', 'todo', 'in_progress', 'in_review', 'done'] as const).map(v => (
                                                        <button
                                                            key={v}
                                                            className={`btn btn-xs ${filter.status === v ? 'btn-primary' : 'btn-ghost'}`}
                                                            onClick={() => setFilter(f => ({ ...f, status: v }))}
                                                        >{v.replace(/_/g, ' ')}</button>
                                                    ))}
                                                </div>
                                            </div>
                                            {isFilterActive && (
                                                <button
                                                    className="btn btn-xs btn-ghost text-error w-full"
                                                    onClick={() => setFilter({ priority: 'all', status: 'all' })}
                                                >Clear filters</button>
                                            )}
                                        </div>
                                    </div>

                                    {/* View toggle */}
                                    <div className="join ml-auto">
                                        <button
                                            className={`btn btn-xs join-item ${taskView === 'list' ? 'btn-neutral' : 'btn-ghost'}`}
                                            onClick={() => setTaskView('list')}
                                        >☰ List</button>
                                        <button
                                            className={`btn btn-xs join-item ${taskView === 'board' ? 'btn-neutral' : 'btn-ghost'}`}
                                            onClick={() => setTaskView('board')}
                                        >⊞ Board</button>
                                    </div>
                                </div>

                                {/* Task content */}
                                {taskView === 'list' ? (
                                    <ProjectTaskList
                                        tasks={filteredTasks}
                                        onUpdate={handleTaskUpdated}
                                        onDelete={handleTaskDeleted}
                                        onTaskClick={setSelectedTask}
                                    />
                                ) : (
                                    <KanbanBoard
                                        projectId={project.id}
                                        initialTasks={tasks}
                                        collaborators={[...(owner ? [owner] : []), ...collaborators]}
                                        onTaskClick={setSelectedTask}
                                        onTaskCreated={handleTaskCreated}
                                    />
                                )}
                            </>
                        )}

                        {/* ── Collaborators Tab ── */}
                        {activeTab === 'collaborators' && (
                            <div className="max-w-2xl space-y-4">
                                <h3 className="font-semibold text-lg">Team Members</h3>

                                {/* Owner row */}
                                <div className="flex items-center gap-3 p-3 bg-base-200 rounded-xl">
                                    <div className="avatar placeholder">
                                        <div className="bg-primary text-primary-content rounded-full w-10 h-10">
                                            <span className="text-sm">{owner?.fname?.charAt(0)}{owner?.lname?.charAt(0)}</span>
                                        </div>
                                    </div>
                                    <div className="flex-1">
                                        <p className="font-medium text-sm">{owner?.fname} {owner?.lname}</p>
                                        <p className="text-xs text-base-content/50">{owner?.email}</p>
                                    </div>
                                    <span className="badge badge-primary badge-sm">Creator</span>
                                </div>

                                {/* Collaborator rows */}
                                {collaborators.map((c: any) => (
                                    <div key={c.id} className="flex items-center gap-3 p-3 border border-base-200 rounded-xl">
                                        <div className="avatar placeholder">
                                            <div className="bg-neutral text-neutral-content rounded-full w-10 h-10">
                                                <span className="text-sm">{c.fname?.charAt(0)}{c.lname?.charAt(0)}</span>
                                            </div>
                                        </div>
                                        <div className="flex-1">
                                            <p className="font-medium text-sm">{c.fname} {c.lname}</p>
                                            <p className="text-xs text-base-content/50">{c.email}</p>
                                        </div>
                                        <span className="badge badge-ghost badge-sm">Collaborator</span>
                                        <button
                                            className="btn btn-xs btn-ghost text-error"
                                            onClick={() => handleRemoveCollaborator(c.id)}
                                        >Remove</button>
                                    </div>
                                ))}

                                {/* Add collaborator */}
                                <div>
                                    <h4 className="font-medium text-sm mb-2">Add Collaborator</h4>
                                    <input
                                        type="text"
                                        className="input input-bordered input-sm w-full mb-2"
                                        placeholder="Search by name or email..."
                                        value={collabSearch}
                                        onChange={e => setCollabSearch(e.target.value)}
                                    />
                                    {collabSearch && (
                                        <div className="border border-base-200 rounded-xl overflow-hidden">
                                            {availableMembers.length === 0 ? (
                                                <p className="text-sm text-base-content/50 p-3 text-center">No matching members found</p>
                                            ) : (
                                                availableMembers.slice(0, 6).map(m => (
                                                    <button
                                                        key={m.id || m.userid}
                                                        className="flex items-center gap-3 w-full p-3 hover:bg-base-200 transition-colors text-left"
                                                        onClick={() => handleAddCollaborator(m)}
                                                    >
                                                        <div className="avatar placeholder">
                                                            <div className="bg-neutral text-neutral-content rounded-full w-8 h-8">
                                                                <span className="text-xs">{m.fname?.charAt(0)}{m.lname?.charAt(0)}</span>
                                                            </div>
                                                        </div>
                                                        <div>
                                                            <p className="text-sm font-medium">{m.fname} {m.lname}</p>
                                                            <p className="text-xs text-base-content/50">{m.email}</p>
                                                        </div>
                                                        <span className="ml-auto text-xs text-primary">+ Add</span>
                                                    </button>
                                                ))
                                            )}
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}

                        {/* ── Settings Tab ── */}
                        {activeTab === 'settings' && (
                            <div className="max-w-xl space-y-6">
                                <div>
                                    <h3 className="font-semibold text-lg mb-4">Project Details</h3>
                                    <form onSubmit={handleSaveSettings} className="space-y-4">
                                        <div className="form-control">
                                            <label className="label-text font-medium mb-1 block">Project Name</label>
                                            <input
                                                className="input input-bordered w-full"
                                                value={projName}
                                                onChange={e => setProjName(e.target.value)}
                                                required
                                            />
                                        </div>
                                        <div className="form-control">
                                            <label className="label-text font-medium mb-1 block">Description</label>
                                            <textarea
                                                className="textarea textarea-bordered w-full h-24"
                                                value={projDesc}
                                                onChange={e => setProjDesc(e.target.value)}
                                            />
                                        </div>
                                        <button type="submit" className="btn btn-primary btn-sm" disabled={saving}>
                                            {saving && <span className="loading loading-spinner loading-xs" />}
                                            Save Changes
                                        </button>
                                    </form>
                                </div>

                                <div className="divider" />

                                <div>
                                    <h3 className="font-semibold text-lg text-error mb-2">Danger Zone</h3>
                                    <p className="text-sm text-base-content/60 mb-3">
                                        Deleting this project will permanently remove all tasks, comments, and activity. This cannot be undone.
                                    </p>
                                    <button
                                        className="btn btn-error btn-outline btn-sm"
                                        onClick={() => confirmModalRef.current?.showModal()}
                                    >Delete Project</button>
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                {/* Task Drawer */}
                <TaskDrawer
                    task={selectedTask}
                    collaborators={[...(owner ? [owner] : []), ...collaborators]}
                    onClose={() => setSelectedTask(null)}
                    onUpdated={handleTaskUpdated}
                    onDeleted={handleTaskDeleted}
                />

                {/* Delete confirm modal */}
                <dialog ref={confirmModalRef} className="modal">
                    <div className="modal-box">
                        <h3 className="font-bold text-lg text-error">Delete Project</h3>
                        <p className="py-4 text-sm">
                            Are you sure you want to delete <strong>{project.proj_name}</strong>? All tasks and data will be permanently removed.
                        </p>
                        <div className="modal-action">
                            <form method="dialog">
                                <button className="btn btn-ghost btn-sm mr-2">Cancel</button>
                            </form>
                            <button className="btn btn-error btn-sm" onClick={handleDeleteProject}>
                                Yes, Delete
                            </button>
                        </div>
                    </div>
                    <form method="dialog" className="modal-backdrop"><button>close</button></form>
                </dialog>
            </div>
        </div>
    );
};

export default ProjectDetailClient;
