'use client';

import { useRef, useEffect, useState } from 'react';
import { Project, Task } from '@/components/workspace/types';

interface NewTaskModalProps {
  isOpen: boolean;
  onClose: () => void;
  projects: Project[];
  onAdd: (task: Omit<Task, 'id' | 'createdAt'>) => void;
}

export default function NewTaskModal({ isOpen, onClose, projects, onAdd }: NewTaskModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [title, setTitle] = useState('');
  const [projectId, setProjectId] = useState('');
  const [priority, setPriority] = useState<Task['priority']>('medium');
  const [dueDate, setDueDate] = useState('');

  useEffect(() => {
    if (isOpen) {
      dialogRef.current?.showModal();
    } else {
      dialogRef.current?.close();
    }
  }, [isOpen]);

  // Set default project when projects load or modal opens
  useEffect(() => {
    if (isOpen && projects.length > 0 && !projectId) {
      setProjectId(projects[0].id);
    }
  }, [isOpen, projects, projectId]);

  function resetForm() {
    setTitle('');
    setProjectId(projects[0]?.id ?? '');
    setPriority('medium');
    setDueDate('');
  }

  function handleClose() {
    resetForm();
    onClose();
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim() || !projectId) return;
    onAdd({
      projectId,
      title: title.trim(),
      status: 'todo',
      priority,
      dueDate: dueDate || undefined,
      timeTracked: 0,
    });
    resetForm();
    onClose();
  }

  return (
    <dialog ref={dialogRef} className="modal" onClose={handleClose}>
      <div className="modal-box">
        <h3 className="font-bold text-lg mb-4">New Task</h3>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="form-control">
            <label className="label">
              <span className="label-text font-medium">Title</span>
            </label>
            <input
              type="text"
              className="input input-bordered w-full"
              placeholder="Task title..."
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </div>

          <div className="form-control">
            <label className="label">
              <span className="label-text font-medium">Project</span>
            </label>
            <select
              className="select select-bordered w-full"
              value={projectId}
              onChange={(e) => setProjectId(e.target.value)}
              required
            >
              {projects.length === 0 && (
                <option value="" disabled>
                  No projects yet
                </option>
              )}
              {projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>

          <div className="form-control">
            <label className="label">
              <span className="label-text font-medium">Priority</span>
            </label>
            <select
              className="select select-bordered w-full"
              value={priority}
              onChange={(e) => setPriority(e.target.value as Task['priority'])}
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
          </div>

          <div className="form-control">
            <label className="label">
              <span className="label-text font-medium">
                Due Date <span className="text-base-content/40">(optional)</span>
              </span>
            </label>
            <input
              type="date"
              className="input input-bordered w-full"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
            />
          </div>

          <div className="modal-action mt-2">
            <button type="button" className="btn btn-ghost" onClick={handleClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={!title.trim() || !projectId}>
              Add Task
            </button>
          </div>
        </form>
      </div>
      <form method="dialog" className="modal-backdrop" onSubmit={handleClose}>
        <button type="submit">close</button>
      </form>
    </dialog>
  );
}
