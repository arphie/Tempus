import {
    Project as ApiProject,
    createProject as apiCreateProject,
    deleteProject as apiDeleteProject,
} from './project';
import {
    Task as ApiTask,
    createTask as apiCreateTask,
    updateTask as apiUpdateTask,
    deleteTask as apiDeleteTask,
    getTasks as apiGetTasks,
} from './task';
import type { Project as WsProject, Task as WsTask } from '@/components/workspace/types';

const CARD_COLORS = ['primary', 'secondary', 'accent', 'info', 'success', 'warning', 'error'];
const META_KEY = 'ws_project_meta';

interface ProjectMeta {
    color: string;
    status: WsProject['status'];
    dueDate?: string;
}

function readAllMeta(): Record<string, ProjectMeta> {
    try {
        const raw = localStorage.getItem(META_KEY);
        return raw ? JSON.parse(raw) : {};
    } catch {
        return {};
    }
}

function saveMeta(id: string, meta: ProjectMeta): void {
    try {
        const all = readAllMeta();
        all[id] = meta;
        localStorage.setItem(META_KEY, JSON.stringify(all));
    } catch {}
}

function deleteMeta(id: string): void {
    try {
        const all = readAllMeta();
        delete all[id];
        localStorage.setItem(META_KEY, JSON.stringify(all));
    } catch {}
}

export function mapApiProject(project: ApiProject, index: number, meta?: ProjectMeta | null): WsProject {
    return {
        id: project.id,
        name: project.proj_name,
        description: project.proj_desc ?? '',
        color: meta?.color ?? CARD_COLORS[index % CARD_COLORS.length],
        status: meta?.status ?? 'active',
        createdAt: project.created_at,
        dueDate: meta?.dueDate,
    };
}

export function mapApiTask(task: ApiTask): WsTask {
    const status: WsTask['status'] =
        task.status === 'in_review' ? 'in_progress' : task.status;
    const priority: WsTask['priority'] =
        task.priority === 'urgent' ? 'high' : task.priority;
    return {
        id: task.id,
        projectId: task.project_id,
        title: task.task_name,
        status,
        priority,
        dueDate: task.deadline ?? undefined,
        timeTracked: 0,
        createdAt: task.created_at,
    };
}

/** Call on client mount — reads localStorage meta and merges with API projects */
export function applyMetaToProjects(apiProjects: ApiProject[]): WsProject[] {
    const allMeta = readAllMeta();
    return apiProjects.map((p, i) => mapApiProject(p, i, allMeta[p.id] ?? null));
}

export async function fetchWorkspaceTasks(
    projectIds: string[]
): Promise<{ apiTasks: ApiTask[]; wsTasks: WsTask[] }> {
    if (projectIds.length === 0) return { apiTasks: [], wsTasks: [] };
    const results = await Promise.all(
        projectIds.map((id) => apiGetTasks(id).catch(() => [] as ApiTask[]))
    );
    const apiTasks = results.flat();
    return { apiTasks, wsTasks: apiTasks.map(mapApiTask) };
}

export async function createWorkspaceProject(
    data: Omit<WsProject, 'id' | 'createdAt'>,
    companyId: string | null
): Promise<WsProject> {
    const result = await apiCreateProject({
        companyId: companyId ?? null,
        name: data.name,
        description: data.description,
        owner: '',
    });
    const created: ApiProject = result.data;
    const meta: ProjectMeta = { color: data.color, status: data.status, dueDate: data.dueDate };
    saveMeta(created.id, meta);
    return {
        id: created.id,
        name: created.proj_name ?? data.name,
        description: created.proj_desc ?? data.description,
        color: data.color,
        status: data.status,
        createdAt: created.created_at ?? new Date().toISOString(),
        dueDate: data.dueDate,
    };
}

export async function removeWorkspaceProject(id: string): Promise<void> {
    await apiDeleteProject(id);
    deleteMeta(id);
}

export async function createWorkspaceTask(
    data: Omit<WsTask, 'id' | 'createdAt'>
): Promise<{ apiTask: ApiTask; wsTask: WsTask }> {
    const apiTask = await apiCreateTask({
        project_id: data.projectId,
        task_name: data.title,
        priority: data.priority,
        deadline: data.dueDate ?? null,
        status: data.status,
    });
    return { apiTask, wsTask: mapApiTask(apiTask) };
}

export async function updateWorkspaceTask(
    id: string,
    updates: Partial<WsTask>
): Promise<{ apiTask: ApiTask; wsTask: WsTask }> {
    const patch: Record<string, any> = {};
    if (updates.title !== undefined) patch.task_name = updates.title;
    if (updates.status !== undefined) patch.status = updates.status;
    if (updates.priority !== undefined) patch.priority = updates.priority;
    if ('dueDate' in updates) patch.deadline = updates.dueDate ?? null;
    const apiTask = await apiUpdateTask(id, patch);
    return { apiTask, wsTask: mapApiTask(apiTask) };
}

export async function removeWorkspaceTask(id: string): Promise<void> {
    await apiDeleteTask(id);
}
