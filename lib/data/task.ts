import api from '../api';
import { handleAuthBS as handleAuth } from './company';

export interface Task {
    id: string;
    project_id: string;
    task_name: string;
    task_desc: string;
    created_by: { id: string; fname: string; lname: string; email: string };
    assignee: { id: string; fname: string; lname: string; email: string } | null;
    status: 'todo' | 'in_progress' | 'in_review' | 'done';
    priority: 'low' | 'medium' | 'high' | 'urgent';
    deadline: string | null;
    created_at: string;
    updated_at: string;
}

export interface TaskComment {
    id: string;
    task_id: string;
    content: string;
    created_at: string;
    user: { id: string; fname: string; lname: string; email: string };
}

export interface TaskActivity {
    id: string;
    task_id: string;
    action: string;
    metadata: { field?: string; old_value?: any; new_value?: any };
    created_at: string;
    user: { id: string; fname: string; lname: string; email: string };
}

export async function getTasks(projectId: string): Promise<Task[]> {
    await handleAuth();
    const response = await api.get('/task', { params: { projectid: projectId } });
    return response.data.data ?? [];
}

export async function createTask(data: {
    project_id: string;
    task_name: string;
    task_desc?: string;
    assignee?: string | null;
    priority?: Task['priority'];
    deadline?: string | null;
    status?: Task['status'];
}): Promise<Task> {
    await handleAuth();
    const response = await api.post('/task', data);
    return response.data.data;
}

export async function updateTask(taskId: string, data: Partial<{
    task_name: string;
    task_desc: string;
    status: Task['status'];
    priority: Task['priority'];
    assignee: string | null;
    deadline: string | null;
}>): Promise<Task> {
    await handleAuth();
    const response = await api.patch(`/task/${taskId}`, data);
    return response.data.data;
}

export async function deleteTask(taskId: string): Promise<void> {
    await handleAuth();
    await api.delete(`/task/${taskId}`);
}

export async function getTaskComments(taskId: string): Promise<TaskComment[]> {
    await handleAuth();
    const response = await api.get(`/task/${taskId}/comments`);
    return response.data.data ?? [];
}

export async function addTaskComment(taskId: string, content: string): Promise<TaskComment> {
    await handleAuth();
    const response = await api.post(`/task/${taskId}/comments`, { content });
    return response.data.data;
}

export async function getTaskActivity(taskId: string): Promise<TaskActivity[]> {
    await handleAuth();
    const response = await api.get(`/task/${taskId}/activity`);
    return response.data.data ?? [];
}
