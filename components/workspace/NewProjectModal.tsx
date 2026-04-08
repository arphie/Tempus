'use client';

import { useRef, useEffect, useState } from 'react';
import { Project } from '@/components/workspace/types';

interface SlimCompany {
  id: string;
  name: string;
}

interface NewProjectModalProps {
  isOpen: boolean;
  onClose: () => void;
  companies: SlimCompany[];
  onAdd: (project: Omit<Project, 'id' | 'createdAt'> & { companyId: string | null }) => void;
}

const COLOR_OPTIONS: Array<{ value: string; label: string }> = [
  { value: 'primary', label: 'Primary' },
  { value: 'secondary', label: 'Secondary' },
  { value: 'accent', label: 'Accent' },
  { value: 'info', label: 'Info' },
  { value: 'success', label: 'Success' },
  { value: 'warning', label: 'Warning' },
  { value: 'error', label: 'Error' },
];

export default function NewProjectModal({ isOpen, onClose, companies, onAdd }: NewProjectModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [color, setColor] = useState('primary');
  const [status, setStatus] = useState<Project['status']>('active');
  const [dueDate, setDueDate] = useState('');
  const [companyId, setCompanyId] = useState('');

  useEffect(() => {
    if (isOpen) {
      dialogRef.current?.showModal();
    } else {
      dialogRef.current?.close();
    }
  }, [isOpen]); // eslint-disable-line react-hooks/exhaustive-deps

  function resetForm() {
    setName('');
    setDescription('');
    setColor('primary');
    setStatus('active');
    setDueDate('');
    setCompanyId('');
  }

  function handleClose() {
    resetForm();
    onClose();
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    onAdd({
      name: name.trim(),
      description: description.trim(),
      color,
      status,
      dueDate: dueDate || undefined,
      companyId: companyId || null,
    });
    resetForm();
    onClose();
  }

  return (
    <dialog ref={dialogRef} className="modal" onClose={handleClose}>
      <div className="modal-box">
        <h3 className="font-bold text-lg mb-4">New Project</h3>
        <form onSubmit={handleSubmit} className="space-y-4">

          <div className="form-control">
            <label className="label">
              <span className="label-text font-medium">Workspace</span>
            </label>
            <select
              className="select select-bordered w-full"
              value={companyId}
              onChange={(e) => setCompanyId(e.target.value)}
            >
              <option value="">My Workspace (Personal)</option>
              {companies.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>

          <div className="form-control">
            <label className="label">
              <span className="label-text font-medium">Name</span>
            </label>
            <input
              type="text"
              className="input input-bordered w-full"
              placeholder="Project name..."
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          <div className="form-control">
            <label className="label">
              <span className="label-text font-medium">Description</span>
            </label>
            <textarea
              className="textarea textarea-bordered w-full"
              placeholder="What is this project about?"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          <div className="form-control">
            <label className="label">
              <span className="label-text font-medium">Color</span>
            </label>
            <div className="flex flex-wrap gap-2">
              {COLOR_OPTIONS.map((c) => (
                <button
                  key={c.value}
                  type="button"
                  title={c.label}
                  className={`w-8 h-8 rounded-full transition-all ${
                    color === c.value ? 'ring-2 ring-offset-2 ring-base-content scale-110' : ''
                  }`}
                  style={{
                    background: `var(--color-${c.value})`,
                    color: `var(--color-${c.value}-content)`,
                  }}
                  onClick={() => setColor(c.value)}
                />
              ))}
            </div>
          </div>

          <div className="form-control">
            <label className="label">
              <span className="label-text font-medium">Status</span>
            </label>
            <select
              className="select select-bordered w-full"
              value={status}
              onChange={(e) => setStatus(e.target.value as Project['status'])}
            >
              <option value="active">Active</option>
              <option value="paused">Paused</option>
              <option value="completed">Completed</option>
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
            <button
              type="submit"
              className="btn btn-primary"
              disabled={!name.trim()}
            >
              Create Project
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
