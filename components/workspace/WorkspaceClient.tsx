'use client';

import { useState, useEffect } from 'react';
import { Project as ApiProject } from '@/lib/data/project';
import { Task as ApiTask } from '@/lib/data/task';
import {
    applyMetaToProjects,
    fetchWorkspaceTasks,
    createWorkspaceProject,
    removeWorkspaceProject,
    createWorkspaceTask,
    updateWorkspaceTask,
    removeWorkspaceTask,
    mapApiTask,
} from '@/lib/data/workspace';
import { Project, Task, FilterState } from '@/components/workspace/types';
import StatsBar from '@/components/workspace/StatsBar';
import QuickActions from '@/components/workspace/QuickActions';
import ProjectCard from '@/components/workspace/ProjectCard';
import ProjectDrawer from '@/components/workspace/ProjectDrawer';
import TaskList from '@/components/workspace/TaskList';
import TaskKanban from '@/components/workspace/TaskKanban';
import NewTaskModal from '@/components/workspace/NewTaskModal';
import NewProjectModal from '@/components/workspace/NewProjectModal';
import MarkDoneModal from '@/components/workspace/MarkDoneModal';
import TaskDrawer from '@/components/Projects/TaskDrawer';
import toast from 'react-hot-toast';

const LS_THEME = 'ws_theme';

interface SlimCompany {
    id: string;
    name: string;
}

interface Props {
    initialApiProjects: ApiProject[];
    companies: SlimCompany[];
}

export default function WorkspaceClient({ initialApiProjects, companies }: Props) {
    const [mounted, setMounted] = useState(false);
    const [projects, setProjects] = useState<Project[]>([]);
    const [tasks, setTasks] = useState<Task[]>([]);
    const [apiTasks, setApiTasks] = useState<ApiTask[]>([]);
    const [tasksLoading, setTasksLoading] = useState(false);
    const [theme, setTheme] = useState<'light' | 'dark'>('light');
    const [taskView, setTaskView] = useState<'list' | 'kanban'>('list');
    const [filter, setFilter] = useState<FilterState>({ priority: 'all', status: 'all' });
    const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
    const [drawerOpen, setDrawerOpen] = useState(false);
    const [selectedApiTask, setSelectedApiTask] = useState<ApiTask | null>(null);
    const [newTaskOpen, setNewTaskOpen] = useState(false);
    const [newProjectOpen, setNewProjectOpen] = useState(false);
    const [markDoneOpen, setMarkDoneOpen] = useState(false);

    useEffect(() => {
        const wsProjects = applyMetaToProjects(initialApiProjects);
        setProjects(wsProjects);

        const storedTheme = localStorage.getItem(LS_THEME);
        setTheme(storedTheme === 'dark' ? 'dark' : 'light');

        setMounted(true);

        if (wsProjects.length > 0) {
            setTasksLoading(true);
            fetchWorkspaceTasks(wsProjects.map((p) => p.id))
                .then(({ apiTasks: fetched, wsTasks }) => {
                    setApiTasks(fetched);
                    setTasks(wsTasks);
                })
                .catch(() => toast.error('Failed to load tasks.'))
                .finally(() => setTasksLoading(false));
        }
    }, []); // eslint-disable-line react-hooks/exhaustive-deps

    useEffect(() => {
        document.documentElement.setAttribute('data-theme', theme);
        if (mounted) {
            try { localStorage.setItem(LS_THEME, theme); } catch {}
        }
    }, [theme, mounted]);

    // Task drawer handlers
    function handleTaskClick(wsTask: Task) {
        const apiTask = apiTasks.find((t) => t.id === wsTask.id) ?? null;
        setSelectedApiTask(apiTask);
    }

    function handleTaskUpdated(updated: ApiTask) {
        setApiTasks((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
        setTasks((prev) => prev.map((t) => (t.id === updated.id ? mapApiTask(updated) : t)));
    }

    function handleTaskDeleted(taskId: string) {
        setApiTasks((prev) => prev.filter((t) => t.id !== taskId));
        setTasks((prev) => prev.filter((t) => t.id !== taskId));
        setSelectedApiTask(null);
    }

    async function addProject(data: Omit<Project, 'id' | 'createdAt'> & { companyId: string | null }) {
        const toastId = toast.loading('Creating project...');
        try {
            const { companyId, ...projectData } = data;
            const created = await createWorkspaceProject(projectData, companyId);
            setProjects((prev) => [created, ...prev]);
            toast.success('Project created.', { id: toastId });
        } catch (err: any) {
            toast.error(err.message || 'Failed to create project.', { id: toastId });
        }
    }

    async function deleteProject(id: string) {
        const toastId = toast.loading('Deleting project...');
        try {
            await removeWorkspaceProject(id);
            setProjects((prev) => prev.filter((p) => p.id !== id));
            setApiTasks((prev) => prev.filter((t) => t.project_id !== id));
            setTasks((prev) => prev.filter((t) => t.projectId !== id));
            if (selectedProjectId === id) {
                setDrawerOpen(false);
                setSelectedProjectId(null);
            }
            toast.success('Project deleted.', { id: toastId });
        } catch (err: any) {
            toast.error(err.message || 'Failed to delete project.', { id: toastId });
        }
    }

    async function addTask(data: Omit<Task, 'id' | 'createdAt'>) {
        const toastId = toast.loading('Adding task...');
        try {
            const { wsTask, apiTask } = await createWorkspaceTask(data);
            setApiTasks((prev) => [apiTask, ...prev]);
            setTasks((prev) => [wsTask, ...prev]);
            toast.success('Task added.', { id: toastId });
        } catch (err: any) {
            toast.error(err.message || 'Failed to add task.', { id: toastId });
        }
    }

    async function updateTask(id: string, updates: Partial<Task>) {
        setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, ...updates } : t)));
        try {
            const { wsTask, apiTask } = await updateWorkspaceTask(id, updates);
            setApiTasks((prev) => prev.map((t) => (t.id === id ? apiTask : t)));
            setTasks((prev) => prev.map((t) => (t.id === id ? wsTask : t)));
        } catch {
            toast.error('Failed to update task.');
        }
    }

    async function deleteTask(id: string) {
        setApiTasks((prev) => prev.filter((t) => t.id !== id));
        setTasks((prev) => prev.filter((t) => t.id !== id));
        try {
            await removeWorkspaceTask(id);
        } catch {
            toast.error('Failed to delete task.');
        }
    }

    function handleMarkDone(id: string) {
        updateTask(id, { status: 'done' });
    }

    function openDrawer(projectId: string) {
        setSelectedProjectId(projectId);
        setDrawerOpen(true);
    }

    function closeDrawer() {
        setDrawerOpen(false);
        setSelectedProjectId(null);
    }

    const filteredTasks = tasks.filter((t) => {
        if (filter.priority !== 'all' && t.priority !== filter.priority) return false;
        if (filter.status !== 'all' && t.status !== filter.status) return false;
        return true;
    });

    const selectedProject = projects.find((p) => p.id === selectedProjectId) ?? null;
    const drawerTasks = selectedProject
        ? tasks.filter((t) => t.projectId === selectedProject.id)
        : [];

    if (!mounted) {
        return (
            <div className="min-h-screen bg-base-200 flex items-center justify-center">
                <span className="loading loading-spinner loading-lg text-primary" />
            </div>
        );
    }

    return (
        <>
            <div className="drawer drawer-end">
                <input
                    id="project-drawer"
                    type="checkbox"
                    className="drawer-toggle"
                    checked={drawerOpen}
                    onChange={() => { if (drawerOpen) closeDrawer(); }}
                    readOnly
                />

                {/* Main content */}
                <div className="drawer-content">
                    <div className="min-h-screen bg-base-200">
                        <div className="max-w-7xl mx-auto p-4 md:p-6 space-y-6">

                            {/* Header */}
                            <div className="flex items-center justify-between flex-wrap gap-3">
                                <div>
                                    <h1 className="text-2xl font-bold">My Workspace</h1>
                                    <p className="text-sm text-base-content/50 mt-0.5">
                                        {projects.length} project{projects.length !== 1 ? 's' : ''} &middot;{' '}
                                        {tasks.length} task{tasks.length !== 1 ? 's' : ''}
                                    </p>
                                </div>
                                <label className="flex items-center gap-2 cursor-pointer select-none">
                                    <span className="text-base">☀️</span>
                                    <input
                                        type="checkbox"
                                        className="toggle toggle-sm"
                                        checked={theme === 'dark'}
                                        onChange={(e) => setTheme(e.target.checked ? 'dark' : 'light')}
                                    />
                                    <span className="text-base">🌙</span>
                                </label>
                            </div>

                            {/* Stats */}
                            <StatsBar tasks={tasks} projects={projects} />

                            {/* Quick Actions */}
                            <QuickActions
                                onNewTask={() => setNewTaskOpen(true)}
                                onNewProject={() => setNewProjectOpen(true)}
                                onMarkDone={() => setMarkDoneOpen(true)}
                                filter={filter}
                                onFilterChange={setFilter}
                            />

                            {/* Projects */}
                            <section>
                                <h2 className="text-base font-semibold mb-3">
                                    Projects{' '}
                                    <span className="text-base-content/40 font-normal text-sm">
                                        ({projects.length})
                                    </span>
                                </h2>
                                {projects.length === 0 ? (
                                    <div className="card bg-base-100 shadow-sm">
                                        <div className="card-body text-center py-10 text-base-content/40">
                                            <p className="text-3xl mb-2">🗂️</p>
                                            <p className="text-sm">No projects yet. Create your first one!</p>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                                        {projects.map((project) => (
                                            <ProjectCard
                                                key={project.id}
                                                project={project}
                                                tasks={tasks.filter((t) => t.projectId === project.id)}
                                                onClick={() => openDrawer(project.id)}
                                                onDelete={deleteProject}
                                            />
                                        ))}
                                    </div>
                                )}
                            </section>

                            {/* Tasks */}
                            <section>
                                <div className="flex items-center justify-between mb-3 flex-wrap gap-2">
                                    <h2 className="text-base font-semibold">
                                        Tasks{' '}
                                        <span className="text-base-content/40 font-normal text-sm">
                                            ({filteredTasks.length})
                                        </span>
                                    </h2>
                                    <div className="join">
                                        <button
                                            className={`btn btn-xs join-item ${taskView === 'list' ? 'btn-neutral' : 'btn-ghost'}`}
                                            onClick={() => setTaskView('list')}
                                        >
                                            ☰ List
                                        </button>
                                        <button
                                            className={`btn btn-xs join-item ${taskView === 'kanban' ? 'btn-neutral' : 'btn-ghost'}`}
                                            onClick={() => setTaskView('kanban')}
                                        >
                                            ⊞ Board
                                        </button>
                                    </div>
                                </div>

                                {tasksLoading ? (
                                    <div className="flex justify-center py-8">
                                        <span className="loading loading-spinner loading-md text-primary" />
                                    </div>
                                ) : taskView === 'list' ? (
                                    <TaskList
                                        tasks={filteredTasks}
                                        projects={projects}
                                        onUpdateTask={updateTask}
                                        onDeleteTask={deleteTask}
                                        onTaskClick={handleTaskClick}
                                    />
                                ) : (
                                    <TaskKanban
                                        tasks={filteredTasks}
                                        projects={projects}
                                        onUpdateTask={updateTask}
                                        onDeleteTask={deleteTask}
                                        onTaskClick={handleTaskClick}
                                    />
                                )}
                            </section>
                        </div>
                    </div>

                    {/* Modals */}
                    <NewTaskModal
                        isOpen={newTaskOpen}
                        onClose={() => setNewTaskOpen(false)}
                        projects={projects}
                        onAdd={addTask}
                    />
                    <NewProjectModal
                        isOpen={newProjectOpen}
                        onClose={() => setNewProjectOpen(false)}
                        companies={companies}
                        onAdd={addProject}
                    />
                    <MarkDoneModal
                        isOpen={markDoneOpen}
                        onClose={() => setMarkDoneOpen(false)}
                        tasks={tasks}
                        projects={projects}
                        onMarkDone={handleMarkDone}
                    />
                </div>

                {/* Project drawer side */}
                <div className="drawer-side z-50">
                    <label
                        htmlFor="project-drawer"
                        aria-label="close sidebar"
                        className="drawer-overlay"
                        onClick={closeDrawer}
                    />
                    <div className="w-full max-w-md bg-base-100 min-h-full shadow-2xl flex flex-col">
                        {selectedProject && (
                            <ProjectDrawer
                                project={selectedProject}
                                tasks={drawerTasks}
                                onClose={closeDrawer}
                                onUpdateTask={updateTask}
                                onDeleteTask={deleteTask}
                                onAddTask={addTask}
                                onTaskClick={handleTaskClick}
                            />
                        )}
                    </div>
                </div>
            </div>

            {/* Task detail drawer — rendered outside the project drawer so z-index stacks correctly */}
            <TaskDrawer
                task={selectedApiTask}
                collaborators={[]}
                onClose={() => setSelectedApiTask(null)}
                onUpdated={handleTaskUpdated}
                onDeleted={handleTaskDeleted}
            />
        </>
    );
}
