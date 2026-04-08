export interface Project {
  id: string;
  name: string;
  description: string;
  color: string; // 'primary' | 'secondary' | 'accent' | 'info' | 'success' | 'warning' | 'error'
  status: 'active' | 'paused' | 'completed';
  createdAt: string;
  dueDate?: string;
}

export interface Task {
  id: string;
  projectId: string;
  title: string;
  status: 'todo' | 'in_progress' | 'done';
  priority: 'low' | 'medium' | 'high';
  dueDate?: string;
  timeTracked: number; // minutes
  createdAt: string;
}

export interface FilterState {
  priority: 'all' | 'low' | 'medium' | 'high';
  status: 'all' | 'todo' | 'in_progress' | 'done';
}
